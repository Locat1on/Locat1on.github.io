import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { AudioPreferences } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import { MELODIES, TINE_KEYS } from '@/audio/melodies'
import { DrawerShell } from './DrawerShell'

interface MusicDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preferences: AudioPreferences
}

export function MusicDrawer({
  open,
  onOpenChange,
  preferences,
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
    audioManager.setMelody(id)
    audioManager.setEnabled(true)
    setMelodyId(id)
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
      description="挑一段旋律让它在背景里转，也可以亲手弹几颗八音梳齿。"
      maxHeight="84dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between pb-3">
          <div className="text-left">
            <p className="text-xs text-ink-muted">循环旋律</p>
            <p className="mt-0.5 text-xs text-ink">
              {preferences.enabled ? '八音盒正在转动' : '当前已暂停'}
            </p>
          </div>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={preferences.enabled ? '暂停八音盒' : '播放八音盒'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-colors hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40"
          >
            {preferences.enabled ? (
              <Pause className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <div className="space-y-2">
          {MELODIES.map((song) => {
            const selected = song.id === melodyId
            return (
              <button
                key={song.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectMelody(song.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/35 ${
                  selected
                    ? 'bg-paper text-accent-teal'
                    : 'text-ink hover:bg-paper/65'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-serif text-[15px] font-semibold">{song.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{song.mood}</p>
                </div>
                <span
                  className={`shrink-0 text-[11px] ${
                    selected && preferences.enabled ? 'text-accent-teal' : 'text-ink-muted'
                  }`}
                >
                  {selected ? (preferences.enabled ? '播放中' : '已选') : ''}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-7 flex items-baseline justify-between">
          <p className="font-serif text-sm font-semibold text-ink">手弹八音梳齿</p>
          <p className="text-[11px] text-ink-muted">轻点梳齿试听单音</p>
        </div>

        <div className="mt-3 flex h-36 items-end gap-1.5 rounded-[12px] bg-paper px-3 pt-4 pb-3">
          {TINE_KEYS.map((key, index) => {
            const lit = activeMidi === key.midi
            const toothHeight = 88 - index * 5
            return (
              <button
                key={key.noteName}
                type="button"
                onClick={() => strikeTine(key.midi)}
                aria-label={`弹奏音阶 ${key.label}，音高 ${key.midi}`}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40"
              >
                <span
                  style={{ height: `${toothHeight}px` }}
                  className={`flex w-full items-end justify-center rounded-[6px] pb-2 text-[10px] transition-colors duration-150 ${
                    lit ? 'bg-accent-teal text-paper' : 'bg-surface-warm text-ink'
                  }`}
                >
                  {key.label}
                </span>
                <span className="font-display text-[11px] leading-none text-ink-muted">
                  {key.noteName}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </DrawerShell>
  )
}
