import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'
import siteConfigJson from '@/data/siteConfig.json'
import type { ShowStage, SiteConfig } from '@/data/types'
import {
  isStorageAvailable,
  loadProgress,
  saveProgress,
} from '@/services/dataService'
import { audioManager } from '@/audio/audioManager'
import { BlowDetector } from '@/audio/blowDetector'
import type { BlowFailureReason } from '@/audio/blowDetector'
import { TAU, clamp01, easeInOutCubic, easeOutBack, easeOutCubic, lerp, progressRange } from '@/scene/stageMath'
import type { VisualParams } from '@/scene/WinterStage'
import type { SnowControl } from '@/scene/SnowCanvas'

export type BlowPhase = 'idle' | 'requesting' | 'listening' | 'timeout' | 'failed'

export interface WinterFlowResult {
  config: SiteConfig
  stage: ShowStage
  visual: VisualParams
  pullX: number
  blowPhase: BlowPhase
  blowCalibrating: boolean
  blowNote: string
  storageOk: boolean
  needsSoundGesture: boolean
  giftButtonRef: RefObject<HTMLButtonElement | null>
  snowControlRef: RefObject<SnowControl>
  reducedMotion: boolean
  dawn: boolean
  setDawn: (fn: (prev: boolean) => boolean) => void
  startUnwrap: () => void
  startLighting: () => void
  skipLighting: () => void
  replayLighting: () => void
  replayGift: () => void
  triggerDoubleStar: () => void
  startBlow: () => void
  cancelBlow: () => void
  switchMelody: (id: string) => void
  resumeSoundByGesture: () => void
  onGiftPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftClick: () => void
  applyWishDust: (index: number) => void
  resetWishDust: () => void
}

const INITIAL_GIFT_VISUAL: VisualParams = {
  stage: 'gift',
  dawn: false,
  reducedMotion: false,
  paused: false,
  camScale: 1,
  pullX: 0,
  ribbonOffP: 0,
  lidLiftP: 0,
  boxDropP: 0,
  riseP: 0,
  warmWashP: 0,
  warmContractP: 0,
  emberLevel: 0.12,
  t: 0,
  keyAngle: 0,
  turntableOffset: 0,
  turntableAngle: 0,
  wishDustP: 1,
  newWishIndex: -1,
  giftShakeKey: 0,
  giftLidP: 0,
  doubleStarP: 0,
  baseDateLitP: 0,
  nickP: 0,
  mainBlessingP: 0,
  doubleTextP: 0,
  sweepManualP: -1,
  farLightFallback: 0,
}

function litBaseVisual(reducedMotion: boolean): VisualParams {
  return {
    ...INITIAL_GIFT_VISUAL,
    stage: 'explore',
    riseP: 1,
    reducedMotion,
    t: reducedMotion ? 1.05 : 6,
    nickP: 1,
    mainBlessingP: 1,
  }
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useWinterFlow(drawerOpen: boolean): WinterFlowResult {
  const config = siteConfigJson as SiteConfig
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion)
  const [storageOk] = useState(isStorageAvailable)
  const [initialProgress] = useState(loadProgress)
  const [stage, setStage] = useState<ShowStage>(() => (initialProgress.lit ? 'explore' : 'gift'))
  const [visual, setVisual] = useState<VisualParams>(() =>
    initialProgress.lit
      ? litBaseVisual(readReducedMotion())
      : { ...INITIAL_GIFT_VISUAL, reducedMotion: readReducedMotion() },
  )
  const [pullX, setPullX] = useState(0)
  const [blowPhase, setBlowPhase] = useState<BlowPhase>('idle')
  const [blowCalibrating, setBlowCalibrating] = useState(false)
  const [blowNote, setBlowNote] = useState('')
  const [needsSoundGesture, setNeedsSoundGesture] = useState(() => initialProgress.lit && loadProgress().lit)
  const [dawn, setDawnState] = useState(false)

  const giftButtonRef = useRef<HTMLButtonElement | null>(null)
  const snowControlRef = useRef<SnowControl>({
    speedFactor: 1,
    partFactor: 0,
    paused: false,
    reducedMotion,
  })

  const stageRef = useRef<ShowStage>(stage)
  stageRef.current = stage
  const drawerOpenRef = useRef(drawerOpen)
  drawerOpenRef.current = drawerOpen
  const reducedMotionRef = useRef(reducedMotion)
  reducedMotionRef.current = reducedMotion
  const dawnRef = useRef(dawn)
  dawnRef.current = dawn

  const rafRef = useRef<number | null>(null)
  const keyRafRef = useRef<number | null>(null)
  const springRafRef = useRef<number | null>(null)
  const timeoutsRef = useRef<Set<number>>(new Set())
  const blowDetectorRef = useRef<BlowDetector | null>(null)
  const voiceRef = useRef<HTMLAudioElement | null>(null)
  const pullStartXRef = useRef(0)
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const pullXRef = useRef(0)
  pullXRef.current = pullX
  const lightingDoneRef = useRef(false)

  const setDawn = useCallback((fn: (prev: boolean) => boolean) => {
    setDawnState((prev) => {
      const next = fn(prev)
      dawnRef.current = next
      setVisual((v) => ({ ...v, dawn: next }))
      return next
    })
  }, [])

  const clearRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const clearSpringRaf = useCallback(() => {
    if (springRafRef.current !== null) {
      cancelAnimationFrame(springRafRef.current)
      springRafRef.current = null
    }
  }, [])

  const clearTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id))
    timeoutsRef.current.clear()
  }, [])

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current.delete(id)
      fn()
    }, ms)
    timeoutsRef.current.add(id)
    return id
  }, [])

  const stopVoice = useCallback(() => {
    if (voiceRef.current) {
      voiceRef.current.pause()
      voiceRef.current.src = ''
      voiceRef.current = null
    }
    audioManager.setMusicDuck(1)
  }, [])

  const stopBlow = useCallback((resetPhase = false) => {
    if (blowDetectorRef.current) {
      blowDetectorRef.current.stop()
      blowDetectorRef.current = null
    }
    clearTimeouts()
    setBlowCalibrating(false)
    setVisual((v) => ({ ...v, emberLevel: 0.12 }))
    if (resetPhase) {
      setBlowPhase('idle')
      setBlowNote('')
    }
  }, [clearTimeouts])

  const resetShowVisuals = useCallback(() => {
    clearRaf()
    lightingDoneRef.current = false
    audioManager.resetShowMix()
  }, [clearRaf])

  /* ---------------- Media query & lifecycle ---------------- */
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      reducedMotionRef.current = mq.matches
      setReducedMotion(mq.matches)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.title = config.title
  }, [config.title])

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        if (blowDetectorRef.current) {
          stopBlow(true)
          setBlowNote('麦克风已在后台关闭，回来后可重新开启。')
        }
        voiceRef.current?.pause()
      } else if (voiceRef.current) {
        void voiceRef.current.play().catch(() => {})
      }
    }
    const onPageHide = () => stopBlow()
    window.addEventListener('pagehide', onPageHide)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      document.removeEventListener('visibilitychange', onVisibility)
      clearRaf()
      clearSpringRaf()
      if (keyRafRef.current !== null) cancelAnimationFrame(keyRafRef.current)
      clearTimeouts()
      blowDetectorRef.current?.stop()
      if (voiceRef.current) {
        voiceRef.current.pause()
        voiceRef.current = null
      }
    }
  }, [clearRaf, clearSpringRaf, clearTimeouts, stopBlow])

  /* ---------------- Double star hold after 3s quiet ---------------- */
  const scheduleGiftHint = useCallback(() => {
    schedule(() => {
      if (stageRef.current !== 'explore') return
      if (drawerOpenRef.current) {
        scheduleGiftHint()
        return
      }
      setVisual((v) => ({ ...v, giftShakeKey: v.giftShakeKey + 1 }))
    }, 3200)
  }, [schedule])



  /* ---------------- Unwrap (0–2.4s) ---------------- */
  const startUnwrap = useCallback(() => {
    if (stageRef.current !== 'gift') return
    clearSpringRaf()
    clearRaf()
    clearTimeouts()
    setPullX(0)
    stageRef.current = 'unwrapping'
    setStage('unwrapping')
    saveProgress({ lit: false, giftOpened: false })

    audioManager.unlockAmbience()
    setNeedsSoundGesture(false)

    const duration = reducedMotionRef.current ? 1.1 : 2.4
    let elapsed = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000))
      last = now
      elapsed = Math.min(duration, elapsed + dt)
        const rawU = (elapsed / duration) * 2.4
      const boxDropP = progressRange(rawU, 1.3, 2.4)
      const warmWashP =
        progressRange(rawU, 0.55, 1.2) * (1 - progressRange(rawU, 1.45, 2.4))
      setVisual((v) => ({
        ...v,
        stage: 'unwrapping',
        ribbonOffP: progressRange(rawU, 0, 0.6),
        lidLiftP: progressRange(rawU, 0.6, 1.3),
        boxDropP,
        riseP: progressRange(rawU, 1.3, 2.4),
        warmWashP,
        warmContractP: progressRange(rawU, 1.5, 2.4),
        camScale: 1 + 0.03 * easeInOutCubic(progressRange(rawU, 1.3, 2.2)) - 0.03 * progressRange(rawU, 2.2, 2.4),
        emberLevel: lerp(0.12, 0.34, progressRange(rawU, 1.3, 2.4)),
      }))

      if (elapsed >= duration) {
        stageRef.current = 'unlit'
        setStage('unlit')
        setVisual((v) => ({
          ...v,
          stage: 'unlit',
          ribbonOffP: 1,
          lidLiftP: 1,
          boxDropP: 1,
          riseP: 1,
          warmWashP: 0,
          warmContractP: 1,
          camScale: 1,
          emberLevel: 0.12,
        }))
        rafRef.current = null
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [clearRaf, clearSpringRaf, clearTimeouts])

  /* ---------------- Gift pull gesture ---------------- */
  const onGiftPointerDown = useCallback((e: ReactPointerEvent<HTMLButtonElement>) => {
    if (stageRef.current !== 'gift') return
    clearSpringRaf()
    draggingRef.current = true
    movedRef.current = false
    pullStartXRef.current = e.clientX
    pullXRef.current = 0
    setPullX(0)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Synthetic events in tests may not have an active pointer to capture.
    }
  }, [clearSpringRaf])

  const onGiftPointerMove = useCallback((e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current || stageRef.current !== 'gift') return
    const dx = e.clientX - pullStartXRef.current
    if (Math.abs(dx) > 6) movedRef.current = true
    pullXRef.current = dx
    setPullX(dx)
  }, [])

  const onGiftPointerUp = useCallback((e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // Ignore capture release on synthetic pointer sequences.
    }
    const currentPull = pullXRef.current
    const width = giftButtonRef.current?.clientWidth ?? 216
    const boxBodyWidth = width * (216 / 244)
    if (Math.abs(currentPull) >= boxBodyWidth * 0.25) {
      movedRef.current = true
      startUnwrap()
      return
    }
    // Soft spring back
    const from = currentPull
    const start = performance.now()
    const duration = reducedMotionRef.current ? 0.12 : 0.46
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000))
      const eased = 1 - easeOutBack(p)
      setPullX(from * eased)
      if (p < 1) {
        springRafRef.current = requestAnimationFrame(step)
      } else {
        setPullX(0)
        springRafRef.current = null
      }
    }
    springRafRef.current = requestAnimationFrame(step)
  }, [startUnwrap])

  const onGiftClick = useCallback(() => {
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    startUnwrap()
  }, [startUnwrap])

  /* ---------------- Lighting show ---------------- */
  const finishLighting = useCallback(() => {
    if (lightingDoneRef.current) return
    lightingDoneRef.current = true
    clearRaf()
    const rm = reducedMotionRef.current
    const finalT = rm ? 1.05 : 6
    stageRef.current = 'explore'
    setStage('explore')
    audioManager.setMusicDuck(1)
    audioManager.setWindDuck(1)
    setVisual((v) => ({
      ...v,
      stage: 'explore',
      t: finalT,
      camScale: rm ? 1 : 1.045,
      nickP: 1,
      mainBlessingP: 1,
      doubleTextP: 0,
      doubleStarP: 0,
      giftLidP: 0,
      baseDateLitP: 0,
      keyAngle: -TAU,
      turntableAngle: 0,
      turntableOffset: 0,
      giftShakeKey: 0,
    }))
    saveProgress({ lit: true, giftOpened: false })
    scheduleGiftHint()
  }, [clearRaf, scheduleGiftHint])

  const startLighting = useCallback(() => {
    if (stageRef.current !== 'unlit') return
    stopBlow(true)
    resetShowVisuals()
    lightingDoneRef.current = false
    stageRef.current = 'lighting'
    setStage('lighting')
    setBlowNote('')
    setNeedsSoundGesture(false)

    const rm = reducedMotionRef.current
    const duration = rm ? 1.05 : 6
    audioManager.unlock()
    audioManager.setMusicDuck(0)
    audioManager.setWindDuck(rm ? 1 : 0.3)
    audioManager.enableFromRitual()

    let elapsed = 0
    let last = performance.now()
    let prevT = 0
    let lastMixWrite = 0

    setVisual((v) => ({
      ...v,
      stage: 'lighting',
      t: 0,
      camScale: 1,
      emberLevel: 0.65,
      turntableAngle: 0,
      turntableOffset: 0,
    }))

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000))
      last = now
      elapsed = Math.min(duration, elapsed + dt)
      const t = elapsed

      if (rm) {
        if (prevT < 0.15 && t >= 0.15) audioManager.playStarChime()
        if (prevT < 0.3 && t >= 0.3) audioManager.setMusicDuck(0.65)
        if (prevT < 0.65 && t >= 0.65) audioManager.setMusicDuck(1)
      } else {
        if (prevT < 1.5 && t >= 1.5) audioManager.playStarChime()
        if (prevT < 2.5 && t >= 2.5) {
          audioManager.playKeyRatchet()
          audioManager.setMusicDuck(0.55)
        }
        if (now - lastMixWrite > 120) {
          lastMixWrite = now
          audioManager.setWindDuck(lerp(0.3, 1, progressRange(t, 2.2, 4.6)))
          if (t >= 3.6) {
            audioManager.setMusicDuck(lerp(0.55, 1, progressRange(t, 3.6, 5.0)))
          }
        }
      }
      prevT = t

      const camScale = 1 + 0.045 * easeInOutCubic(progressRange(t, 0, 4.5))
      const turnP = easeInOutCubic(progressRange(t, 2.5, 3.5))
      const swayP = Math.sin(progressRange(t, 2.5, 3.8) * Math.PI)
      const nickP = rm
        ? progressRange(t, 0.52, 0.88)
        : easeOutCubic(progressRange(t, 4.65, 5.25))
      const mainBlessingP = rm
        ? progressRange(t, 0.66, 1.0)
        : easeOutCubic(progressRange(t, 5.05, 5.7))

      setVisual((v) => ({
        ...v,
        stage: 'lighting',
        t,
        camScale,
        emberLevel: rm ? 0.2 : lerp(0.7, 0.3, progressRange(t, 0, 2)),
        keyAngle: rm ? 0 : -TAU * turnP,
        turntableAngle: rm ? 0 : swayP * 1.5,
        turntableOffset: rm ? 0 : swayP * 4,
        nickP,
        mainBlessingP,
      }))

      if (elapsed >= duration) {
        finishLighting()
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [finishLighting, resetShowVisuals, stopBlow])

  const skipLighting = useCallback(() => {
    if (stageRef.current !== 'lighting') return
    audioManager.unlock()
    audioManager.enableFromRitual()
    finishLighting()
  }, [finishLighting])

  const replayLighting = useCallback(() => {
    stopBlow(true)
    stopVoice()
    clearRaf()
    clearTimeouts()
    lightingDoneRef.current = false
    const base = litBaseVisual(reducedMotionRef.current)
    // Set unlit snapshot for one frame then start show so first lights visibly begin from dark tree
    setVisual({
      ...base,
      stage: 'unlit',
      t: 0,
      nickP: 0,
      mainBlessingP: 0,
      doubleTextP: 0,
      baseDateLitP: 0,
      giftLidP: 0,
      doubleStarP: 0,
      giftShakeKey: 0,
      keyAngle: 0,
      emberLevel: 0.12,
    })
    stageRef.current = 'unlit'
    setStage('unlit')
    schedule(() => startLighting(), 40)
  }, [clearRaf, clearTimeouts, schedule, startLighting, stopBlow, stopVoice])

  const replayGift = useCallback(() => {
    stopBlow(true)
    stopVoice()
    resetShowVisuals()
    clearTimeouts()
    setBlowPhase('idle')
    setPullX(0)
    setBlowNote('')
    saveProgress({ lit: false, giftOpened: false })
    setVisual({ ...INITIAL_GIFT_VISUAL, reducedMotion: reducedMotionRef.current, dawn: dawnRef.current })
    stageRef.current = 'gift'
    setStage('gift')
  }, [clearTimeouts, resetShowVisuals, stopBlow, stopVoice])

  /* ---------------- Double-star surprise & optional voice ---------------- */
  const triggerDoubleStar = useCallback(() => {
    if (stageRef.current !== 'explore' && stageRef.current !== 'doubleStar') return
    clearRaf()
    clearTimeouts()
    stopVoice()

    const duration = reducedMotionRef.current ? 1.0 : 2.6
    let elapsed = 0
    let last = performance.now()
    stageRef.current = 'doubleStar'
    setStage('doubleStar')

    setVisual((v) => ({
      ...v,
      stage: 'doubleStar',
      giftShakeKey: 0,
      giftLidP: 0,
      doubleStarP: 0,
      doubleTextP: 0,
      baseDateLitP: 0,
    }))

    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000))
      last = now
      elapsed = Math.min(duration, elapsed + dt)
      const p = elapsed / duration
      setVisual((v) => ({
        ...v,
        stage: 'doubleStar',
        giftLidP: reducedMotionRef.current ? clamp01(p * 4) : easeOutBack(progressRange(p, 0, 0.2)),
        doubleStarP: p,
        baseDateLitP: easeOutCubic(progressRange(p, 0.62, 0.95)),
        doubleTextP: easeInOutCubic(progressRange(p, 0.76, 1)),
      }))
      if (elapsed >= duration) {
        rafRef.current = null
        setVisual((v) => ({
          ...v,
          giftLidP: 1,
          doubleStarP: 1,
          baseDateLitP: 1,
          doubleTextP: 1,
        }))
        saveProgress({ lit: true, giftOpened: true })

        const url = config.voiceUrl?.trim()
        const prefs = audioManager.getPreferences()
        if (!url || !prefs.enabled) {
          audioManager.setMusicDuck(1)
          return
        }
        try {
          const audio = new Audio(url)
          audioRefSetup(audio)
        } catch {
          audioManager.setMusicDuck(1)
        }
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    const audioRefSetup = (audio: HTMLAudioElement) => {
      voiceRef.current = audio
      audio.preload = 'auto'
      const restore = () => {
        if (voiceRef.current === audio) voiceRef.current = null
        audioManager.setMusicDuck(1)
      }
      audio.addEventListener('playing', () => audioManager.setMusicDuck(0.24))
      audio.addEventListener('ended', restore, { once: true })
      audio.addEventListener('error', restore, { once: true })
      audioManager.unlock()
      void audio.play().catch(() => restore())
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [clearRaf, clearTimeouts, config.voiceUrl, stopVoice])

  /* ---------------- Blow detection ---------------- */
  const startBlow = useCallback(() => {
    if (stageRef.current !== 'unlit') return
    stopBlow(true)
    setBlowNote('')
    setBlowPhase('requesting')

    const detector = new BlowDetector()
    blowDetectorRef.current = detector
    let timeoutScheduled = false

    detector
      .start(
        {
          onBlow: () => {
            if (stageRef.current === 'unlit') startLighting()
          },
          onError: (reason: BlowFailureReason) => {
            if (blowDetectorRef.current !== detector) return
            clearTimeouts()
            detector.stop()
            blowDetectorRef.current = null
            setBlowPhase('failed')
            setBlowCalibrating(false)
            setBlowNote(
              reason === 'denied'
                ? '麦克风权限没有打开。轻点星星，也能点亮冬夜。'
                : reason === 'no-microphone'
                  ? '没有找到可用的麦克风。轻点星星，也能点亮冬夜。'
                  : '这台设备暂时不能用麦克风吹气。轻点星星，也能点亮冬夜。',
            )
          },
          onListeningChange: (listening) => {
            if (!listening) return
            setBlowPhase('listening')
            setBlowCalibrating(true)
            schedule(() => {
              setBlowCalibrating(false)
              setBlowNote('')
            }, 700)
            if (!timeoutScheduled) {
              timeoutScheduled = true
              schedule(() => {
                if (blowDetectorRef.current !== detector) return
                detector.stop()
                blowDetectorRef.current = null
                setBlowPhase('timeout')
                setBlowCalibrating(false)
                setBlowNote('这次没有等到风。可以歇口气再试一次，或者直接轻触点亮。')
              }, 8700)
            }
          },
          onLevel: (level) => {
            setVisual((v) => ({ ...v, emberLevel: level }))
          },
        },
        { warmupMs: 650 },
      )
      .catch(() => {
        setBlowPhase('failed')
        setBlowNote('这台设备暂时不能用麦克风吹气。轻点星星，也能点亮冬夜。')
      })
  }, [clearTimeouts, schedule, startLighting, stopBlow])

  const cancelBlow = useCallback(() => {
    stopBlow(true)
    setBlowNote('')
  }, [stopBlow])

  // Pause mic when a drawer opens
  useEffect(() => {
    if (drawerOpen && (blowPhase === 'requesting' || blowPhase === 'listening')) {
      stopBlow(true)
      setBlowNote('吹气已先暂停，关掉抽屉后可以继续。')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen])

  /* ---------------- Key turn on track switch ---------------- */
  const turnKeyVisual = useCallback(() => {
    if (keyRafRef.current !== null) cancelAnimationFrame(keyRafRef.current)
    let fromAngle = 0
    setVisual((v) => {
      fromAngle = v.keyAngle
      return v
    })
    const start = performance.now()
    const duration = reducedMotionRef.current ? 0.25 : 0.95
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000))
      const angle = fromAngle - TAU * easeInOutCubic(p)
      setVisual((v) => ({ ...v, keyAngle: angle }))
      if (p < 1) keyRafRef.current = requestAnimationFrame(step)
      else keyRafRef.current = null
    }
    keyRafRef.current = requestAnimationFrame(step)
  }, [])

  const switchMelody = useCallback((id: string) => {
    audioManager.unlock()
    audioManager.setMelody(id)
    audioManager.enableFromRitual()
    turnKeyVisual()
    setNeedsSoundGesture(false)
  }, [turnKeyVisual])

  const resumeSoundByGesture = useCallback(() => {
    audioManager.unlock()
    audioManager.enableFromRitual()
    setNeedsSoundGesture(false)
  }, [])

  const applyWishDust = useCallback((index: number) => {
    setVisual((v) => ({ ...v, newWishIndex: index, wishDustP: 0 }))
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 1400)
      setVisual((v) => ({ ...v, wishDustP: p }))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [])

  const resetWishDust = useCallback(() => {
    setVisual((v) => ({ ...v, wishDustP: 1, newWishIndex: -1 }))
  }, [])

  // Keep dawn flag in sync with visual when toggled externally
  useEffect(() => {
    snowControlRef.current.paused = drawerOpen
    snowControlRef.current.reducedMotion = reducedMotion
    const lit = stage === 'explore' || stage === 'doubleStar'
    snowControlRef.current.speedFactor = reducedMotion
      ? 0.35
      : lit
        ? 0.45
        : stage === 'lighting'
          ? lerp(1, 0.45, progressRange(visual.t, 4.5, 6))
          : 1
    snowControlRef.current.partFactor =
      stage === 'lighting' && !reducedMotion
        ? Math.sin(progressRange(visual.t, 0, 1.35) * Math.PI) * (visual.t < 0.5 ? 1 : 0.85)
        : 0
  }, [drawerOpen, reducedMotion, stage, visual.t])

  return {
    config,
    stage,
    visual: { ...visual, paused: drawerOpen, dawn },
    pullX,
    blowPhase,
    blowCalibrating,
    blowNote,
    storageOk,
    needsSoundGesture: needsSoundGesture && (stage === 'explore' || stage === 'doubleStar'),
    giftButtonRef,
    snowControlRef,
    reducedMotion,
    dawn,
    setDawn,
    startUnwrap,
    startLighting,
    skipLighting,
    replayLighting,
    replayGift,
    triggerDoubleStar,
    startBlow,
    cancelBlow,
    switchMelody,
    resumeSoundByGesture,
    onGiftPointerDown,
    onGiftPointerMove,
    onGiftPointerUp,
    onGiftClick,
    applyWishDust,
    resetWishDust,
  }
}
