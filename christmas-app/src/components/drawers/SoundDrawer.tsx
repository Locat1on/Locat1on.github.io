import { Slider } from '@base-ui/react/slider'
import { Switch } from '@base-ui/react/switch'
import type { AudioPreferences } from '@/data/types'
import { audioManager } from '@/audio/audioManager'
import type { AudioTrackKey } from '@/audio/audioManager'
import { DrawerShell } from './DrawerShell'

interface SoundDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preferences: AudioPreferences
}

const TRACKS: Array<{ key: AudioTrackKey; label: string }> = [
  { key: 'musicBoxVolume', label: '八音盒' },
  { key: 'snowWindVolume', label: '雪风' },
  { key: 'fireplaceVolume', label: '壁炉' },
]

export function SoundDrawer({
  open,
  onOpenChange,
  preferences,
}: SoundDrawerProps) {
  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="声音"
      description="八音盒与冬夜环境声实时合成，偏好会自动保存在本机。"
      maxHeight="56dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between border-b border-rule pb-5">
          <div className="text-left">
            <p className="text-sm text-ink">总开关</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {preferences.enabled ? '正在播放合成声景' : '当前静音'}
            </p>
          </div>
          <Switch.Root
            checked={preferences.enabled}
            onCheckedChange={(checked) => {
              audioManager.unlock()
              audioManager.setEnabled(checked)
            }}
            aria-label="声音总开关"
            className="relative flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-ink-muted/50 bg-paper transition-colors data-[checked]:border-accent-teal data-[checked]:bg-accent-teal"
          >
            <Switch.Thumb className="block h-4.5 w-4.5 translate-x-0.5 rounded-full bg-ink-muted transition-transform data-[checked]:translate-x-[22px] data-[checked]:bg-paper" />
          </Switch.Root>
        </div>

        <div className="mt-5 space-y-5">
          {TRACKS.map((track) => {
            const value = Math.round(preferences[track.key] * 100)
            return (
              <div key={track.key} className="flex items-center gap-4">
                <label className="w-12 shrink-0 text-left text-xs text-ink">
                  {track.label}
                </label>
                <Slider.Root
                  value={value}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={(next) =>
                    audioManager.setTrackVolume(track.key, next)
                  }
                  aria-label={`${track.label}音量`}
                  className="min-w-0 flex-1"
                >
                  <Slider.Control className="relative flex w-full items-center py-2.5">
                    <Slider.Track className="relative h-px w-full bg-ink-muted/35">
                      <Slider.Indicator className="absolute h-px bg-accent-teal" />
                      <Slider.Thumb
                        aria-label={`${track.label}音量`}
                        className="block h-3.5 w-3.5 cursor-pointer rounded-full border border-accent-teal bg-paper focus:outline-none focus-visible:ring-1 focus-visible:ring-accent-frost"
                      />
                    </Slider.Track>
                  </Slider.Control>
                </Slider.Root>
                <span className="font-display w-8 shrink-0 text-right text-base text-ink-muted tabular-nums">
                  {value}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </DrawerShell>
  )
}
