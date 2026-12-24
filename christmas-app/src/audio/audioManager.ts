import {
  loadAudioPreferences,
  saveAudioPreferences,
} from '../services/dataService'
import type { AudioPreferences } from '../data/types'

export type AudioTrackKey = 'musicBoxVolume' | 'snowWindVolume' | 'fireplaceVolume'

type PreferencesListener = (prefs: AudioPreferences) => void

/** 将 UI 0–100 音量映射到存储契约 0–1，并做边界夹紧 */
export function clampVolume01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

// 原创 12 小节 3/4 拍冬日八音盒旋律：C 宫五声音阶（C D E G A）为主音，和声走向 Am-F-C-G 循环后收束于 C。
// 不引用任何影视配乐、圣诞颂歌或受版权保护的旋律。
const MELODY_BARS: readonly (readonly number[])[] = [
  [81, 0, 76],
  [81, 84, 81],
  [79, 76, 79],
  [74, 79, 0],
  [81, 84, 88],
  [86, 84, 81],
  [79, 76, 74],
  [79, 0, 74],
  [76, 81, 84],
  [86, 81, 79],
  [76, 74, 72],
  [74, 76, 72],
]

// 每小节三拍分解和弦（低音铺底，MIDI）
const CHORD_BARS: readonly (readonly number[])[] = [
  [57, 64, 69], // Am
  [53, 60, 65], // F
  [48, 55, 60], // C
  [55, 59, 62], // G
  [57, 64, 69], // Am
  [53, 60, 65], // F
  [48, 55, 60], // C
  [55, 59, 62], // G
  [57, 64, 69], // Am
  [53, 60, 65], // F
  [48, 55, 60], // C
  [48, 55, 64], // C 收束
]

const BEAT_SECONDS = 0.64
const LOOKAHEAD_MS = 90
const SCHEDULE_AHEAD_SECONDS = 0.35

class AudioManager {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private musicBoxGain: GainNode | null = null
  private windGain: GainNode | null = null
  private fireGain: GainNode | null = null

  private schedulerTimer: number | null = null
  private nextNoteTime = 0
  private melodyStep = 0 // 每小节 3 步，共 36 步
  private noiseBuffer: AudioBuffer | null = null

  private prefs: AudioPreferences = loadAudioPreferences()
  private listeners = new Set<PreferencesListener>()
  private visibilityBound = false

  constructor() {
    if (typeof document !== 'undefined') {
      this.visibilityBound = true
      document.addEventListener('visibilitychange', this.handleVisibilityChange)
    }
  }

  /** 必须在用户手势同步调用栈内执行，以解锁 iOS / 微信内置浏览器自动播放限制 */
  unlock(): AudioContext | null {
    const ctx = this.ensureContext()
    if (ctx && ctx.state === 'suspended' && !document.hidden) {
      void ctx.resume().catch(() => {})
    }
    return ctx
  }

  getAudioContext(): AudioContext | null {
    return this.unlock()
  }

  getPreferences(): AudioPreferences {
    return { ...this.prefs }
  }

  subscribe(listener: PreferencesListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  setEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, enabled }
    saveAudioPreferences(this.prefs)
    this.emit()
    if (enabled) this.unlock()
    this.applyMixLevels()
    if (enabled && !document.hidden) {
      this.startScheduler()
    } else {
      this.stopScheduler()
    }
  }

  /** 点亮音乐盒时开启八音盒与环境音（保留用户已调好的各轨音量） */
  enableFromRitual(): void {
    this.setEnabled(true)
  }

  /** UI 传入 0–100，内部转换为 0–1 并实时写入 christmas:audio */
  setTrackVolume(track: AudioTrackKey, uiValue: number): void {
    const normalized = clampVolume01(uiValue / 100)
    this.prefs = { ...this.prefs, [track]: normalized }
    saveAudioPreferences(this.prefs)
    this.emit()
    this.applyMixLevels()
  }

  dispose(): void {
    this.stopScheduler()
    if (this.visibilityBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange)
      this.visibilityBound = false
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }

  private handleVisibilityChange = () => {
    if (!this.ctx) return
    if (document.hidden) {
      this.stopScheduler()
      void this.ctx.suspend().catch(() => {})
    } else if (this.prefs.enabled) {
      void this.ctx.resume().catch(() => {})
      this.startScheduler()
    }
  }

  private emit() {
    const snapshot = this.getPreferences()
    this.listeners.forEach((listener) => listener(snapshot))
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (this.ctx && this.ctx.state !== 'closed') return this.ctx

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtor) return null

    const ctx = new AudioCtor()
    this.ctx = ctx

    // 主输出 -> 温和低通 -> 扬声器；另挂一个短延时模拟纸盒共鸣空间感
    const master = ctx.createGain()
    master.gain.value = 0
    const toneFilter = ctx.createBiquadFilter()
    toneFilter.type = 'lowpass'
    toneFilter.frequency.value = 5200
    toneFilter.Q.value = 0.4
    master.connect(toneFilter)
    toneFilter.connect(ctx.destination)

    const musicBus = ctx.createGain()
    musicBus.gain.value = 1
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.29
    const feedback = ctx.createGain()
    feedback.gain.value = 0.2
    const wet = ctx.createGain()
    wet.gain.value = 0.2
    musicBus.connect(master)
    musicBus.connect(delay)
    delay.connect(feedback)
    feedback.connect(delay)
    delay.connect(wet)
    wet.connect(master)

    const musicBoxGain = ctx.createGain()
    const windGain = ctx.createGain()
    const fireGain = ctx.createGain()
    musicBoxGain.connect(musicBus)
    windGain.connect(master)
    fireGain.connect(master)

    this.masterGain = master
    this.musicBoxGain = musicBoxGain
    this.windGain = windGain
    this.fireGain = fireGain
    this.noiseBuffer = this.createNoiseBuffer(ctx)

    this.startWindLayer(ctx)
    this.startFireplaceBed(ctx)
    this.applyMixLevels(true)
    return ctx
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.03 * white) / 1.03
      data[i] = last * 3.2
    }
    return buffer
  }

  private startWindLayer(ctx: AudioContext) {
    if (!this.windGain || !this.noiseBuffer) return
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    source.loop = true

    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.value = 520
    bandpass.Q.value = 0.6

    const windLevel = ctx.createGain()
    windLevel.gain.value = 0.55

    // 0.07Hz 超慢呼吸起伏，模拟远处雪风
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.07
    const lfoDepth = ctx.createGain()
    lfoDepth.gain.value = 0.28
    lfo.connect(lfoDepth)
    lfoDepth.connect(windLevel.gain)

    source.connect(bandpass)
    bandpass.connect(windLevel)
    windLevel.connect(this.windGain)
    source.start()
    lfo.start()
  }

  private startFireplaceBed(ctx: AudioContext) {
    if (!this.fireGain || !this.noiseBuffer) return
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    source.loop = true
    source.playbackRate.value = 0.7

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 240

    const bedGain = ctx.createGain()
    bedGain.gain.value = 0.35

    source.connect(lowpass)
    lowpass.connect(bedGain)
    bedGain.connect(this.fireGain)
    source.start()
  }

  private applyMixLevels(immediate = false) {
    const ctx = this.ctx
    if (!ctx || !this.masterGain || !this.musicBoxGain || !this.windGain || !this.fireGain) {
      return
    }
    const now = ctx.currentTime
    const timeConstant = immediate ? 0.001 : 0.25
    const enabled = this.prefs.enabled && !document.hidden

    this.masterGain.gain.setTargetAtTime(enabled ? 0.85 : 0, now, timeConstant)
    this.musicBoxGain.gain.setTargetAtTime(this.prefs.musicBoxVolume * 0.55, now, timeConstant)
    this.windGain.gain.setTargetAtTime(this.prefs.snowWindVolume * 0.2, now, timeConstant)
    this.fireGain.gain.setTargetAtTime(this.prefs.fireplaceVolume * 0.22, now, timeConstant)
  }

  private startScheduler() {
    const ctx = this.ensureContext()
    if (!ctx || this.schedulerTimer !== null) return
    if (ctx.state === 'suspended' && !document.hidden) {
      void ctx.resume().catch(() => {})
    }
    this.nextNoteTime = ctx.currentTime + 0.08
    this.melodyStep = 0
    this.applyMixLevels()
    this.scheduleAhead()
    this.schedulerTimer = window.setInterval(() => this.scheduleAhead(), LOOKAHEAD_MS)
  }

  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer)
      this.schedulerTimer = null
    }
  }

  private scheduleAhead() {
    const ctx = this.ctx
    if (!ctx || !this.prefs.enabled || document.hidden) return
    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_SECONDS) {
      this.scheduleStep(this.melodyStep, this.nextNoteTime)
      this.nextNoteTime += BEAT_SECONDS
      this.melodyStep = (this.melodyStep + 1) % (MELODY_BARS.length * 3)
    }
  }

  private scheduleStep(step: number, time: number) {
    const bar = Math.floor(step / 3)
    const beatInBar = step % 3
    const melodyMidi = MELODY_BARS[bar][beatInBar]
    if (melodyMidi > 0) {
      this.playTine(midiToFreq(melodyMidi), time, 0.22, 1.9)
      // 极轻八度泛音叠层，模拟金属梳齿余韵
      this.playTine(midiToFreq(melodyMidi + 12), time + 0.004, 0.045, 0.9)
    }
    const chordMidi = CHORD_BARS[bar][beatInBar]
    this.playTine(midiToFreq(chordMidi), time, 0.085, 1.6)

    // 壁炉稀疏轻爆裂声：低概率、短时、小音量
    if (this.prefs.fireplaceVolume > 0 && Math.random() < 0.42) {
      const crackleTime = time + Math.random() * BEAT_SECONDS * 0.9
      this.playCrackle(crackleTime, 0.18 + Math.random() * 0.35)
    }
  }

  /** 单根八音盒梳齿：正弦基音 + 短促衰减的泛音列 */
  private playTine(freq: number, time: number, peak: number, decay: number) {
    const ctx = this.ctx
    if (!ctx || !this.musicBoxGain) return

    const partials: Array<[number, number, number]> = [
      [1, peak, decay],
      [2.0, peak * 0.32, decay * 0.55],
      [3.01, peak * 0.14, decay * 0.3],
      [5.4, peak * 0.06, decay * 0.14],
    ]
    for (const [ratio, gainValue, tail] of partials) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq * ratio
      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, time)
      env.gain.linearRampToValueAtTime(gainValue, time + 0.005)
      env.gain.exponentialRampToValueAtTime(0.0001, time + tail)
      osc.connect(env)
      env.connect(this.musicBoxGain)
      osc.start(time)
      osc.stop(time + tail + 0.05)
    }
  }

  private playCrackle(time: number, intensity: number) {
    const ctx = this.ctx
    if (!ctx || !this.fireGain || !this.noiseBuffer) return
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1400 + Math.random() * 1800
    filter.Q.value = 1.2
    const env = ctx.createGain()
    const duration = 0.015 + Math.random() * 0.035
    env.gain.setValueAtTime(0.0001, time)
    env.gain.linearRampToValueAtTime(intensity * 0.45, time + 0.002)
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    source.connect(filter)
    filter.connect(env)
    env.connect(this.fireGain)
    source.start(time, Math.random() * 1.2, duration + 0.05)
  }
}

export const audioManager = new AudioManager()
