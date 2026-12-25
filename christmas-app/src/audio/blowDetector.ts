/**
 * 麦克风轻吹检测：基于低中频湍流能量 + 持续时长双重判定，降低说话/拍手误触发。
 * 以下参数集中在真机联调时只需调整这一处。
 */
export const BLOW_CONFIG = {
  /** 分析窗口大小 */
  fftSize: 2048,
  /** 频谱平滑系数（0~1，越大越平滑） */
  smoothingTimeConstant: 0.5,
  /** 吹气湍流主要频段（Hz），真机可在 80~1500 范围内微调 */
  lowFreqHz: 80,
  highFreqHz: 1200,
  /** 归一化能量阈值（0~1），真机联调主参数 */
  energyThreshold: 0.21,
  /** 需要连续保持的最短毫秒数（防误触核心参数，建议 400~600ms） */
  sustainMs: 500,
  /** 轮询间隔毫秒 */
  pollIntervalMs: 48,
} as const

export type BlowFailureReason =
  | 'unsupported'
  | 'denied'
  | 'no-microphone'
  | 'in-use'
  | 'error'

/** 纯逻辑持续时长判定器，便于不依赖硬件做断言自检 */
export class BlowStreakTracker {
  private startedAt: number | null = null

  update(normalizedEnergy: number, nowMs: number): boolean {
    if (!Number.isFinite(normalizedEnergy) || normalizedEnergy < BLOW_CONFIG.energyThreshold) {
      this.startedAt = null
      return false
    }
    if (this.startedAt === null) {
      this.startedAt = nowMs
      return false
    }
    return nowMs - this.startedAt >= BLOW_CONFIG.sustainMs
  }

  reset(): void {
    this.startedAt = null
  }
}

export interface BlowDetectorHandlers {
  onBlow: () => void
  onError: (reason: BlowFailureReason) => void
  onListeningChange?: (listening: boolean) => void
  /** 0~1 的气流强度，用于树根微光的明暗与大小反馈 */
  onLevel?: (level: number) => void
}

function classifyError(error: unknown): BlowFailureReason {
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported'
  const name = (error as { name?: string } | null)?.name ?? ''
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') {
    return 'denied'
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return 'no-microphone'
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return 'in-use'
  }
  return 'error'
}

export class BlowDetector {
  private stream: MediaStream | null = null
  private context: AudioContext | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private analyser: AnalyserNode | null = null
  private timer: number | null = null
  private visibilityHandler: (() => void) | null = null
  private tracker = new BlowStreakTracker()
  private active = false
  private startToken = 0
  private onListeningChange?: (listening: boolean) => void
  private onLevel?: (level: number) => void

  get isListening(): boolean {
    return this.active
  }

  async start(handlers: BlowDetectorHandlers, options?: { warmupMs?: number }): Promise<void> {
    this.stop()
    this.onListeningChange = handlers.onListeningChange
    this.onLevel = handlers.onLevel
    const token = ++this.startToken

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      handlers.onError('unsupported')
      return
    }

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
    } catch (error) {
      if (token === this.startToken) handlers.onError(classifyError(error))
      return
    }

    // 若用户在权限弹窗期间已离开第二幕/完成点亮，立即释放刚拿到的流
    if (token !== this.startToken) {
      stream.getTracks().forEach((track) => track.stop())
      return
    }

    let localContext: AudioContext | null = null
    try {
      // 独立麦克风会话上下文：避免与音乐盒共享上下文导致移动端系统压低媒体音量
      const ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      localContext = ctx
      this.context = ctx
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {})
      }
      if (token !== this.startToken) {
        stream.getTracks().forEach((track) => track.stop())
        if (ctx.state !== 'closed') void ctx.close().catch(() => {})
        if (this.context === ctx) this.context = null
        return
      }

      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = BLOW_CONFIG.fftSize
      analyser.smoothingTimeConstant = BLOW_CONFIG.smoothingTimeConstant
      source.connect(analyser)

      this.stream = stream
      this.source = source
      this.analyser = analyser
      this.tracker.reset()
      this.active = true
      handlers.onListeningChange?.(true)

      this.visibilityHandler = () => {
        if (document.hidden) this.stop()
      }
      document.addEventListener('visibilitychange', this.visibilityHandler)

      const bins = new Uint8Array(analyser.frequencyBinCount)
      const nyquist = ctx.sampleRate / 2
      const startBin = Math.max(0, Math.floor((BLOW_CONFIG.lowFreqHz / nyquist) * bins.length))
      const endBin = Math.min(bins.length - 1, Math.ceil((BLOW_CONFIG.highFreqHz / nyquist) * bins.length))

      const startedAtMs = performance.now()
      const warmupMs = options?.warmupMs ?? 650
      this.timer = window.setInterval(() => {
        if (!this.active || !this.analyser) return
        const nowMs = performance.now()
        this.analyser.getByteFrequencyData(bins)
        let sum = 0
        for (let i = startBin; i <= endBin; i++) sum += bins[i]
        const avg = endBin >= startBin ? sum / (endBin - startBin + 1) / 255 : 0
        if (nowMs - startedAtMs < warmupMs) {
          this.tracker.reset()
          return
        }
        this.onLevel?.(Math.min(1, avg / 0.6))
        if (this.tracker.update(avg, nowMs)) {
          this.stop()
          handlers.onBlow()
        }
      }, BLOW_CONFIG.pollIntervalMs)
    } catch (error) {
      stream.getTracks().forEach((track) => track.stop())
      if (localContext && localContext.state !== 'closed') {
        void localContext.close().catch(() => {})
      }
      if (localContext && this.context === localContext) this.context = null
      if (token === this.startToken) handlers.onError(classifyError(error))
    }
  }

  stop(): void {
    this.startToken += 1
    if (this.timer !== null) {
      window.clearInterval(this.timer)
      this.timer = null
    }
    if (this.source) {
      try {
        this.source.disconnect()
      } catch {
        // 已断开
      }
      this.source = null
    }
    if (this.analyser) {
      try {
        this.analyser.disconnect()
      } catch {
        // 已断开
      }
      this.analyser = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler)
      this.visibilityHandler = null
    }
    if (this.context && this.context.state !== 'closed') {
      void this.context.close().catch(() => {})
    }
    this.context = null
    this.tracker.reset()
    const wasActive = this.active
    this.active = false
    if (wasActive) {
      this.onListeningChange?.(false)
      this.onLevel?.(0)
    }
  }
}
