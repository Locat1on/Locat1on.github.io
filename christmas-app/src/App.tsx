import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Compass, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import { toast } from 'sonner'
import type { FortuneItem, HungWish } from '@/data/types'
import {
  MAX_TREE_WISHES,
  getFortunes,
  loadHungWishes,
  saveHungWishes,
} from '@/services/dataService'
import { audioManager } from '@/audio/audioManager'
import { WinterStage } from '@/scene/WinterStage'
import { SnowCanvas } from '@/scene/SnowCanvas'
import { computeLayout } from '@/scene/stageMath'
import type { HotspotId } from '@/scene/stageMath'
import { useWinterFlow } from '@/hooks/useWinterFlow'
import { WishTreeDrawer } from '@/components/drawers/WishTreeDrawer'
import { FortuneDrawer } from '@/components/drawers/FortuneDrawer'
import { MusicDrawer } from '@/components/drawers/MusicDrawer'
import { ExploreDrawer } from '@/components/drawers/ExploreDrawer'
import type { ExploreAction } from '@/components/drawers/ExploreDrawer'
import { SoundPopover } from '@/components/drawers/SoundDrawer'

type DrawerKind = 'wish' | 'fortune' | 'music' | 'explore' | null

const HINT_SEQUENCE: Array<{ id: HotspotId; text: string }> = [
  { id: 'star', text: '点树顶星星，可以把心愿挂上枝头' },
  { id: 'bell', text: '点金色铃铛，抽一张今晚的圣诞签' },
  { id: 'key', text: '点黄铜发条，打开曲匣换一首曲子' },
  { id: 'gift', text: '树下的小礼盒里，还藏着两颗星' },
]

function useViewportSize() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [])
  return size
}

export function App() {
  const { w, h } = useViewportSize()
  const layout = useMemo(() => computeLayout(w, h), [w, h])
  const [drawer, setDrawer] = useState<DrawerKind>(null)
  const [soundOpen, setSoundOpen] = useState(false)


  const flow = useWinterFlow(drawer !== null)
  const { stage } = flow

  const [prefs, setPrefs] = useState(() => audioManager.getPreferences())
  const [fortunes, setFortunes] = useState<FortuneItem[]>([])
  const [wishes, setWishes] = useState<HungWish[]>(loadHungWishes)
  const [hintTarget, setHintTarget] = useState<HotspotId | null>(null)
  const [hintText, setHintText] = useState('')

  const hintDoneRef = useRef(false)
  const hintCursorRef = useRef(0)
  const colorCursorRef = useRef(wishes.length)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const prevDrawerRef = useRef<DrawerKind>(null)

  useEffect(() => audioManager.subscribe(setPrefs), [])

  useEffect(() => {
    if (!flow.storageOk) {
      toast('本地存储不可用，心愿与进度只会保留在这次打开里')
    }
  }, [flow.storageOk])

  useEffect(() => {
    void getFortunes().then(setFortunes)
  }, [])

  // Restore focus to triggering object when a drawer closes
  useEffect(() => {
    const prev = prevDrawerRef.current
    prevDrawerRef.current = drawer
    if (prev !== null && drawer === null) {
      const target = lastTriggerRef.current
      window.setTimeout(() => {
        if (target && document.contains(target)) target.focus({ preventScroll: true })
      }, 80)
    }
  }, [drawer])

  // One-object-at-a-time idle hint; stops permanently once touched
  useEffect(() => {
    if (stage !== 'explore' || drawer !== null || soundOpen || hintDoneRef.current) return
    let clearTimer: number | undefined
    const interval = window.setInterval(() => {
      if (hintDoneRef.current || document.hidden) return
      const entry = HINT_SEQUENCE[hintCursorRef.current % HINT_SEQUENCE.length]
      hintCursorRef.current += 1
      setHintTarget(entry.id)
      setHintText(entry.text)
      clearTimer = window.setTimeout(() => {
        setHintTarget(null)
        setHintText('')
      }, 3600)
    }, 11000)
    return () => {
      window.clearInterval(interval)
      if (clearTimer !== undefined) window.clearTimeout(clearTimer)
      setHintTarget(null)
      setHintText('')
    }
  }, [stage, drawer, soundOpen])

  const openDrawer = useCallback((kind: Exclude<DrawerKind, null>) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null
    setSoundOpen(false)
    setDrawer(kind)
  }, [])

  const openSoundPopover = useCallback(() => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null
    setDrawer(null)
    setSoundOpen((prev) => !prev)
  }, [])

  const closeSoundPopover = useCallback(() => {
    setSoundOpen(false)
    const target = lastTriggerRef.current
    if (target && document.contains(target)) target.focus({ preventScroll: true })
  }, [])

  const dismissHints = useCallback(() => {
    hintDoneRef.current = true
    setHintTarget(null)
    setHintText('')
  }, [])

  const handleHotspot = useCallback(
    (id: HotspotId) => {
      dismissHints()
      if (id !== 'moon' && id !== 'doubleStar' && id !== 'gift') {
        audioManager.unlock()
      }
      switch (id) {
        case 'star':
          if (stage === 'unlit') flow.startLighting()
          else openDrawer('wish')
          break
        case 'bell':
          openDrawer('fortune')
          break
        case 'key':
          openDrawer('music')
          break
        case 'gift':
        case 'doubleStar':
          flow.triggerDoubleStar()
          break
        case 'moon':
          flow.setDawn((d) => !d)
          break
      }
    },
    [dismissHints, flow, openDrawer, stage],
  )

  const handleAddWish = useCallback(
    (text: string) => {
      if (wishes.length >= MAX_TREE_WISHES) return
      const item: HungWish = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `w-${Date.now()}-${Math.random()}`,
        text,
        colorIndex: colorCursorRef.current % 6,
        createdAt: Date.now(),
      }
      colorCursorRef.current += 1
      const next = [...wishes, item]
      const saved = saveHungWishes(next)
      setWishes(next)
      setDrawer(null)
      flow.applyWishDust(next.length - 1)
      if (!saved) {
        toast('浏览器存储已满或被禁用，这个心愿只在本次打开保留')
      }
    },
    [flow, wishes],
  )

  const handleRemoveWish = useCallback(
    (id: string) => {
      const next = wishes.filter((item) => item.id !== id)
      saveHungWishes(next)
      setWishes(next)
      flow.resetWishDust()
    },
    [flow, wishes],
  )

  const handleExploreAction = useCallback(
    (action: ExploreAction) => {
      dismissHints()
      switch (action) {
        case 'wish':
          openDrawer('wish')
          break
        case 'fortune':
          openDrawer('fortune')
          break
        case 'music':
          openDrawer('music')
          break
        case 'sound':
          setSoundOpen(true)
          break
        case 'toggleDawn':
          flow.setDawn((d) => !d)
          break
        case 'replayLight':
          flow.replayLighting()
          break
        case 'replayGift':
          flow.replayGift()
          break
      }
    },
    [dismissHints, flow, openDrawer],
  )

  const resumePending = flow.needsSoundGesture && prefs.enabled
  const soundLabel = resumePending ? '播放音乐' : prefs.enabled ? '静音' : '取消静音'
  const audible =
    !resumePending &&
    prefs.enabled &&
    (prefs.musicBoxVolume > 0 || prefs.snowWindVolume > 0 || prefs.fireplaceVolume > 0)
  const inExplore = stage === 'explore' || stage === 'doubleStar'

  const promptBottomStyle = layout.landscape
    ? {
        right: 'max(18px, env(safe-area-inset-right))',
        top: '50%',
        transform: 'translateY(-38%)',
        width: `min(28vw, 260px)`,
      }
    : {
        bottom: 'max(14px, calc(env(safe-area-inset-bottom) + 10px))',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(93vw, 430px)',
      }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#101D38] text-[#F3F7FA] select-none" style={{ height: '100dvh' }}>
      <SnowCanvas controlRef={flow.snowControlRef} />

      <WinterStage
        layout={layout}
        visual={flow.visual}
        config={flow.config}
        wishes={wishes}
        hotspotsEnabled={stage === 'unlit' || inExplore}
        hintTarget={hintTarget}
        giftButtonRef={flow.giftButtonRef}
        onGiftPointerDown={flow.onGiftPointerDown}
        onGiftPointerMove={flow.onGiftPointerMove}
        onGiftPointerUp={flow.onGiftPointerUp}
        onGiftClick={flow.onGiftClick}
        onHotspot={handleHotspot}
      />

      {/* Top-right sound icon (one-click mute) + expand control */}
      <div
        className="fixed z-40 flex items-center gap-1.5"
        style={{ top: 'max(10px, env(safe-area-inset-top))', right: 'max(10px, env(safe-area-inset-right))' }}
      >
        <button
          type="button"
          onClick={() => {
            if (flow.needsSoundGesture) return flow.resumeSoundByGesture()
            audioManager.unlock()
            audioManager.setEnabled(!prefs.enabled)
          }}
          aria-label={soundLabel}
          title={soundLabel}
          className="flex h-11 w-11 items-center justify-center text-[#ecf3ff]/80 hover:text-white focus-visible:ring-1"
        >
          {audible ? <Volume2 className="h-5 w-5" strokeWidth={1.5} /> : <VolumeX className="h-5 w-5" strokeWidth={1.5} />}
        </button>
        <button
          type="button"
          onClick={openSoundPopover}
          aria-label="展开音乐和氛围音量"
          aria-expanded={soundOpen}
          className="flex h-11 w-11 items-center justify-center text-[#ecf3ff]/80 hover:text-white focus-visible:ring-1"
        >
          <SlidersHorizontal className="h-4.5 w-4.5" strokeWidth={1.5} />
        </button>
      </div>

      <SoundPopover open={soundOpen} onClose={closeSoundPopover} preferences={prefs} />

      {/* Prompt / bottom action region */}
      <div style={promptBottomStyle} className="fixed z-40 flex flex-col items-center text-center">
        {stage === 'gift' ? (
          <p className="winter-caption pb-4 text-lg tracking-[0.06em]">
            拉开丝带，拆开礼物
          </p>
        ) : null}

        {stage === 'unlit' ? (
          <div className="winter-caption flex w-full flex-col items-center gap-2">
            <p
              role="status"
              aria-live="polite"
              className="px-1 font-hand text-lg leading-snug text-[#EEF4FB]"
            >
              {flow.blowPhase === 'requesting'
                ? '正在等你允许使用麦克风…'
                : flow.blowPhase === 'listening'
                  ? flow.blowCalibrating
                    ? '正在听一听周围的安静…'
                    : '朝麦克风轻吹一下'
                  : flow.blowPhase === 'failed'
                    ? '轻点星星，也能点亮冬夜'
                    : flow.blowPhase === 'timeout'
                      ? flow.blowNote || '这次没有等到风。'
                      : '吹一口气，唤醒这片冬夜'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {flow.blowPhase === 'idle' ? (
                <>
                  <button
                    type="button"
                    onClick={flow.startBlow}
                    className="winter-action"
                  >
                    用麦克风吹气
                  </button>
                  <button
                    type="button"
                    onClick={flow.startLighting}
                    className="winter-action"
                  >
                    轻触点亮
                  </button>
                </>
              ) : null}

              {flow.blowPhase === 'requesting' ? (
                <>
                  <button
                    type="button"
                    onClick={flow.cancelBlow}
                    className="winter-action"
                  >
                    取消吹气
                  </button>
                  <button
                    type="button"
                    onClick={flow.startLighting}
                    className="winter-action"
                  >
                    轻触点亮
                  </button>
                </>
              ) : null}

              {flow.blowPhase === 'listening' ? (
                <>
                  <button
                    type="button"
                    onClick={flow.cancelBlow}
                    className="winter-action"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={flow.startLighting}
                    className="winter-action"
                  >
                    轻触点亮
                  </button>
                </>
              ) : null}

              {flow.blowPhase === 'timeout' ? (
                <>
                  <button
                    type="button"
                    onClick={flow.startBlow}
                    className="winter-action"
                  >
                    再试一次
                  </button>
                  <button
                    type="button"
                    onClick={flow.startLighting}
                    className="winter-action"
                  >
                    轻触点亮
                  </button>
                </>
              ) : null}

              {flow.blowPhase === 'failed' ? (
                <button
                  type="button"
                  onClick={flow.startLighting}
                  className="winter-action"
                >
                  轻触点亮
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {stage === 'lighting' ? (
          <button
            type="button"
            onClick={flow.skipLighting}
            className="winter-action"
          >
            跳过
          </button>
        ) : null}

        {inExplore ? (
          <div className="flex w-full flex-col items-center gap-2">
            {hintTarget && !layout.landscape ? (
              <p className="winter-caption text-base animate-stage-fade-in">
                {hintText}
              </p>
            ) : null}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => openDrawer('explore')}
                aria-label="探索冬夜"
                className="winter-action flex items-center gap-2"
              >
                <Compass className="h-3.5 w-3.5" strokeWidth={1.5} />
                探索
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Storage failure notice (non-blocking, shown once per mount when unavailable) */}
      {!flow.storageOk ? (
        <p className="sr-only">浏览器本地存储不可用，进度与心愿仅保留在当前打开期间。</p>
      ) : null}

      {/* Drawers */}
      <WishTreeDrawer
        open={drawer === 'wish'}
        onOpenChange={(open) => setDrawer(open ? 'wish' : null)}
        wishes={wishes}
        onAdd={handleAddWish}
        onRemove={handleRemoveWish}
        storageOk={flow.storageOk}
      />
      <FortuneDrawer
        open={drawer === 'fortune'}
        onOpenChange={(open) => setDrawer(open ? 'fortune' : null)}
        fortunes={fortunes}
      />
      <MusicDrawer
        open={drawer === 'music'}
        onOpenChange={(open) => setDrawer(open ? 'music' : null)}
        preferences={prefs}
        onSwitchMelody={flow.switchMelody}
      />
      <ExploreDrawer
        open={drawer === 'explore'}
        onOpenChange={(open) => setDrawer(open ? 'explore' : null)}
        dawn={flow.dawn}
        onAction={handleExploreAction}
      />
    </div>
  )
}
