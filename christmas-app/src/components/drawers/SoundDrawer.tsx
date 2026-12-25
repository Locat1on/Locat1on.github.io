import { useEffect } from 'react'
import { Slider } from '@base-ui/react/slider'
import { Volume2, VolumeX, X } from 'lucide-react'
import type { AudioPreferences } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import type { AudioTrackKey } from '@/audio/audioManager'

interface SoundPopoverProps {
  open: boolean
  onClose: () => void
  preferences: AudioPreferences
}

const TRACKS: Array<{ key: AudioTrackKey; label: string }> = [
  { key: 'musicBoxVolume', label: '八音盒' },
  { key: 'snowWindVolume', label: '雪风' },
  { key: 'fireplaceVolume', label: '壁炉' },
]

export function SoundPopover({ open, onClose, preferences }: SoundPopoverProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-label="声音调节"
      style={{ top: 'calc(max(10px, env(safe-area-inset-top)) + 50px)', right: 'max(12px, env(safe-area-inset-right))' }}
      className="fixed z-40 w-[236px] rounded-2xl border border-[#E5C58D]/40 bg-[#101D38] p-4 shadow-[0_18px_40px_-12px_rgba(3,9,22,0.8)]"
    >
      <div className="flex items-center justify-between">
        <p className="font-serif text-sm text-[#E5C58D]">声音</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="收起声音面板"
          className="flex h-11 w-11 -mr-2 -mt-2 items-center justify-center rounded-full text-[#E5C58D] hover:bg-[#1A3358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-2 space-y-3.5">
        {TRACKS.map((track) => {
          const value = Math.round(preferences[track.key] * 100)
          return (
            <div key={track.key} className="flex min-h-[36px] items-center gap-3">
              <label className="w-11 shrink-0 text-left text-xs text-[#F3F7FA]">{track.label}</label>
              <Slider.Root
                value={value}
                min={0}
                max={100}
                step={1}
                onValueChange={(next) => {
                  audioManager.unlock()
                  audioManager.setTrackVolume(track.key, next)
                }}
                aria-label={`${track.label}音量`}
                className="min-w-0 flex-1"
              >
                <Slider.Control className="relative flex min-h-[44px] w-full items-center">
                  <Slider.Track className="relative h-1.5 w-full rounded-full bg-[#1A3358]">
                    <Slider.Indicator className="absolute h-1.5 rounded-full bg-[#E5C58D]" />
                    <Slider.Thumb
                      aria-label={`${track.label}音量滑块`}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus:outline-none"
                    >
                      <span className="block h-4 w-4 rounded-full bg-[#E5C58D] ring-2 ring-[#101D38]" />
                    </Slider.Thumb>
                  </Slider.Track>
                </Slider.Control>
              </Slider.Root>
              <span className="font-display w-7 shrink-0 text-right text-sm text-[#B9CBE0] tabular-nums">
                {value}
              </span>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          audioManager.unlock()
          audioManager.setEnabled(!preferences.enabled)
        }}
        className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5C58D]/35 bg-[#162B4F] text-xs text-[#E5C58D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
      >
        {preferences.enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        {preferences.enabled ? '一键静音' : '取消静音'}
      </button>
    </div>
  )
}
