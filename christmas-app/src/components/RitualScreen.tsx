import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Hand, Wind } from 'lucide-react'
import type { SiteConfig } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import { BlowDetector } from '@/audio/blowDetector'
import type { BlowFailureReason } from '@/audio/blowDetector'
import { MusicBoxStage } from '@/scene/MusicBoxStage'
import ClickSpark from './ui/click-spark'
import type { ClickSparkHandle } from './ui/click-spark'
import HoldButton from './ui/hold-button'
import { HandDrawn } from './HandDrawn'
import { WaxSeal } from './WaxSeal'

interface RitualScreenProps {
  config: SiteConfig
  onEnterHub: () => void
}

function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /MicroMessenger|wxwork|QQ\/|Douyin|aweme/i.test(navigator.userAgent)
}

function renderWithTargets(text: string, targets: string[]): ReactNode {
  let earliest = -1
  let matched = ''
  let matchedIndex = -1
  targets.forEach((target, index) => {
    const pos = text.indexOf(target)
    if (pos !== -1 && (earliest === -1 || pos < earliest)) {
      earliest = pos
      matched = target
      matchedIndex = index
    }
  })
  if (earliest === -1 || matchedIndex === -1) return text
  return (
    <>
      {text.slice(0, earliest)}
      <HandDrawn
        type={matchedIndex % 2 === 0 ? 'circle' : 'underline'}
        color={matchedIndex % 2 === 0 ? '#7A2E52' : '#A89778'}
      >
        {matched}
      </HandDrawn>
      {renderWithTargets(text.slice(earliest + matched.length), targets)}
    </>
  )
}

export function RitualScreen({ config, onEnterHub }: RitualScreenProps) {
  const [lit, setLit] = useState(false)
  const [listening, setListening] = useState(false)
  const [showCompatNotice, setShowCompatNotice] = useState(() =>
    isInAppBrowser(),
  )
  const detectorRef = useRef<BlowDetector | null>(null)
  const sparkRef = useRef<ClickSparkHandle>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const stopListening = useCallback(() => {
    detectorRef.current?.stop()
    detectorRef.current = null
    setListening(false)
  }, [])

  const triggerLight = useCallback(() => {
    stopListening()
    setLit(true)
    audioManager.unlock()
    audioManager.enableFromRitual()
    window.setTimeout(() => {
      const wrap = wrapperRef.current
      const stage = stageRef.current
      if (!wrap || !stage) return
      const wr = wrap.getBoundingClientRect()
      const sr = stage.getBoundingClientRect()
      sparkRef.current?.spark(
        sr.left - wr.left + sr.width * 0.67,
        sr.top - wr.top + sr.height * 0.28,
      )
    }, 140)
  }, [stopListening])

  const handleMicButton = () => {
    if (listening) {
      stopListening()
      return
    }
    // 仅解锁音乐盒播放上下文；吹气检测由 BlowDetector 自建并在结束时彻底关闭的独立上下文完成
    audioManager.unlock()
    const detector = new BlowDetector()
    detectorRef.current = detector
    void detector.start({
      onBlow: () => {
        detectorRef.current = null
        triggerLight()
      },
      onError: (_reason: BlowFailureReason) => {
        if (detectorRef.current === detector) detectorRef.current = null
        setListening(false)
        setShowCompatNotice(true)
      },
      onListeningChange: (next) => setListening(next),
    })
  }

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) stopListening()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      detectorRef.current?.stop()
      detectorRef.current = null
    }
  }, [stopListening])

  return (
    <section className="min-h-dvh bg-paper px-6 pt-6 pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <div ref={wrapperRef} className="mx-auto max-w-md">
        <ClickSpark
          ref={sparkRef}
          shape="star"
          sparkColor={['#D9B268', '#A89778', '#E4C888']}
          sparkSize={11}
          sparkRadius={44}
          sparkCount={12}
          sparkWidth={1.6}
          duration={680}
          gravity={0.28}
          glow={0}
          ring={false}
          style={{ height: 'auto' }}
        >
          <div ref={stageRef} className="transition-transform duration-700">
            <MusicBoxStage
              active={lit}
              className={lit ? 'mt-1 w-[min(80vw,300px)]' : 'mt-2 w-[min(86vw,336px)]'}
            />
          </div>

          {!lit ? (
            <div className="mt-8 text-left">
              <p className="text-left font-serif text-lg text-ink">
                轻吹一口气，为她点亮这座舞台。
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={handleMicButton}
                  className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 ${
                    listening
                      ? 'bg-accent-teal text-paper'
                      : 'bg-surface-warm text-ink hover:bg-[#E2DACB]'
                  }`}
                >
                  <Wind className="h-4 w-4" strokeWidth={1.5} />
                  {listening ? '停止聆听' : '对着麦克风轻吹'}
                </button>
                <HoldButton
                  size="md"
                  className="flex-1"
                  radius={10}
                  holdTime={800}
                  releaseTime={260}
                  fillDirection="up"
                  wave={false}
                  glow={false}
                  resetAfter={0}
                  icon={<Hand className="h-4 w-4" strokeWidth={1.5} />}
                  onTap={triggerLight}
                  onHold={triggerLight}
                >
                  点击点亮
                </HoldButton>
              </div>
              {listening ? (
                <p className="mt-4 text-left text-xs leading-6 text-accent-frost">
                  正在聆听轻吹声，持续半秒即可点亮。
                </p>
              ) : null}
              {showCompatNotice ? (
                <p
                  data-testid="compat-notice"
                  className="mt-5 text-left text-xs leading-5 text-ink-muted"
                >
                  {config.compatibilityNotice}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="animate-act-enter mx-auto mt-7 max-w-sm">
              <article className="paper-letter px-6 py-6 text-left sm:px-8">
                <div className="font-display text-lg text-ink-muted">
                  <HandDrawn type="underline" color="#A89778" delayMs={350}>
                    {config.commemorativeDate}
                  </HandDrawn>
                </div>
                <div className="mt-4 max-w-[30em] space-y-3 font-serif text-[15px] leading-7 text-ink text-left">
                  {config.letterParagraphs.map((paragraph, index) => (
                    <p key={index} className="text-left">
                      {renderWithTargets(paragraph, config.handwrittenTargets)}
                    </p>
                  ))}
                </div>
                <div className="mt-5 flex items-end justify-between pt-1">
                  <span className="font-serif text-xs text-ink-muted">
                    写于冬日
                  </span>
                  <WaxSeal size={38} />
                </div>
              </article>

              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={onEnterHub}
                  className="rounded-[10px] bg-accent-teal px-10 py-3.5 text-sm tracking-widest text-paper transition-colors hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  翻阅画册
                </button>
              </div>
            </div>
          )}
        </ClickSpark>
      </div>
    </section>
  )
}
