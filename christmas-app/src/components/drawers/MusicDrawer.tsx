import { useEffect, useRef, useState } from 'react'
import { Music2, Pause, Play } from 'lucide-react'
import type { AudioPreferences } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import { MELODIES, TINE_KEYS } from '@/audio/melodies'
import { DrawerShell } from './DrawerShell'

interface MusicDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preferences: AudioPreferences
  onSwitchMelody: (id: string) => void
}

export function MusicDrawer({
  open,
  onOpenChange,
  preferences,
  onSwitchMelody,
}: MusicDrawerProps) {
  const [melodyId, setMelodyId] = useState(() => audioManager.getMelodyId())
  const [activeMidi, setActiveMidi] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (open) setMelodyId(audioManager.getMelodyId())
  }, [open])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const selectMelody = (id: string) => {
    audioManager.unlock()
    setMelodyId(id)
    onSwitchMelody(id)
  }

  const togglePlay = () => {
    audioManager.unlock()
    audioManager.setEnabled(!preferences.enabled)
  }

  const strikeTine = (midi: number) => {
    audioManager.playTineNote(midi)
    setActiveMidi(midi)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setActiveMidi(null), 260)
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="曲匣"
      description="换一首曲子时，底座的发条会替你重新上紧。"
      maxHeight="84dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between rounded-xl border border-[#E5C58D]/25 bg-[#142749] px-4 py-3">
          <div className="text-left">
            <p className="font-serif text-sm text-[#E5C58D]">八音盒旋律</p>
            <p className="mt-0.5 text-xs text-[#B9CBE0]">
              {preferences.enabled ? '发条转动中' : '已暂停（音量设置已保留）'}
            </p>
          </div>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={preferences.enabled ? '暂停八音盒' : '播放八音盒'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5C58D]/45 text-[#E5C58D] transition-colors hover:bg-[#1A3358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
          >
            {preferences.enabled ? (
              <Pause className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {MELODIES.map((song) => {
            const selected = song.id === melodyId
            return (
              <button
                key={song.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectMelody(song.id)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D] ${
                  selected
                    ? 'border-[#E5C58D]/60 bg-[#1A3358] text-[#E5C58D]'
                    : 'border-[#E5C58D]/14 bg-[#142749] text-[#F3F7FA] hover:border-[#E5C58D]/35'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-serif text-[15px] font-semibold">{song.title}</p>
                  <p className="mt-0.5 text-xs text-[#B9CBE0]">{song.mood}</p>
                </div>
                <Music2 className={`h-4 w-4 shrink-0 ${selected ? 'text-[#E5C58D]' : 'text-[#B9CBE0]/40'}`} strokeWidth={1.5} />
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex items-baseline justify-between">
          <p className="font-serif text-sm font-semibold text-[#E5C58D]">试听梳齿</p>
          <p className="text-[11px] text-[#B9CBE0]">轻点试听单音</p>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl border border-[#E5C58D]/20 bg-[#0C1830] p-3">
          {TINE_KEYS.map((key) => {
            const lit = activeMidi === key.midi
            return (
              <button
                key={key.noteName}
                type="button"
                onClick={() => strikeTine(key.midi)}
                aria-label={`试听音阶 ${key.label}`}
                className={`flex min-h-[48px] min-w-[44px] items-center justify-center rounded-lg border text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D] ${
                  lit
                    ? 'border-[#FFD998] bg-[#E5C58D] text-[#101D38]'
                    : 'border-[#E5C58D]/25 bg-[#1A3358] text-[#F3F7FA] hover:border-[#E5C58D]/60'
                }`}
              >
                {key.label}
              </button>
            )
          })}
        </div>
      </div>
    </DrawerShell>
  )
}
