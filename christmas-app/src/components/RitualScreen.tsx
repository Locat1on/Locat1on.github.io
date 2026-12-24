import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Hand, Wind } from 'lucide-react'
import { toast } from 'sonner'
import type { SiteConfig } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import { BlowDetector } from '@/audio/blowDetector'
import type { BlowFailureReason } from '@/audio/blowDetector'
import { MusicBoxStage } from '@/scene/MusicBoxStage'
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
  const [letterOpen, setLetterOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [showCompatNotice, setShowCompatNotice] = useState(() =>
    isInAppBrowser(),
  )
  const detectorRef = useRef<BlowDetector | null>(null)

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
    <section className="min-h-dvh bg-paper px-6 pt-8 pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-md">
        <div className="pt-2 transition-transform duration-700">
          <MusicBoxStage
            active={lit}
            compact={letterOpen}
            className={letterOpen ? 'mt-0' : 'mt-4'}
          />
        </div>

        {!lit ? (
          <div className="mt-10 text-left">
            <p className="font-serif text-lg text-ink text-left">
              轻吹一口气，或点亮音乐盒底座。
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleMicButton}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 ${
                  listening
                    ? 'bg-accent-teal text-paper'
                    : 'bg-[#ECE6D9] text-ink hover:bg-[#E3DCCB]'
                }`}
              >
                <Wind className="h-4 w-4" strokeWidth={1.5} />
                {listening ? '停止聆听' : '对着麦克风轻吹'}
              </button>
              <button
                type="button"
                onClick={triggerLight}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#ECE6D9] py-3.5 text-sm text-ink transition-colors hover:bg-[#E3DCCB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40"
              >
                <Hand className="h-4 w-4" strokeWidth={1.5} />
                点击点亮
              </button>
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
        ) : !letterOpen ? (
          <div className="animate-act-enter mt-10 text-left">
            <p className="font-serif text-lg leading-8 text-ink text-left">
              微光亮起，发条正缓缓转动。有一封短笺为你留着。
            </p>
            <button
              type="button"
              onClick={() => {
                setLetterOpen(true)
                toast('短笺已展开')
              }}
              className="mt-7 rounded-full bg-accent-teal px-8 py-3.5 text-sm tracking-widest text-paper shadow-[0_10px_24px_-12px_rgba(38,76,94,0.45)] transition-colors hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              展开短笺
            </button>
          </div>
        ) : (
          <div className="animate-act-enter mt-8">
            <article className="paper-letter px-7 py-9 text-left sm:px-9">
              <div className="font-display text-xl text-ink-muted">
                <HandDrawn
                  type="underline"
                  color="#A89778"
                  delayMs={500}
                >
                  {config.commemorativeDate}
                </HandDrawn>
              </div>
              <div className="mt-6 max-w-[30em] space-y-5 font-serif text-[15px] leading-8 text-ink text-left">
                {config.letterParagraphs.map((paragraph, index) => (
                  <p key={index} className="text-left">
                    {renderWithTargets(paragraph, config.handwrittenTargets)}
                  </p>
                ))}
              </div>
              <div className="mt-8 flex items-end justify-between pt-2">
                <span className="font-serif text-xs text-ink-muted">
                  写于冬日
                </span>
                <WaxSeal size={46} />
              </div>
            </article>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={onEnterHub}
                className="rounded-full bg-accent-teal px-10 py-3.5 text-sm tracking-widest text-paper shadow-[0_10px_24px_-12px_rgba(38,76,94,0.45)] transition-colors hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                翻阅画册
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
