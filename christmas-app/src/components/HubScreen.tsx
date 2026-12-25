import { Music, Sparkles, Star, Volume2 } from 'lucide-react'
import type { SiteConfig } from '@/data/types'
import { MusicBoxStage } from '@/scene/MusicBoxStage'
import { SnowBackdrop } from './SnowBackdrop'

export type DrawerKey = 'music' | 'fortune' | 'wishes' | 'sound'

interface HubScreenProps {
  config: SiteConfig
  activeDrawer: DrawerKey | null
  onOpenDrawer: (key: DrawerKey) => void
  wishColors: string[]
}

const NAV_ITEMS: Array<{
  key: DrawerKey
  label: string
  Icon: typeof Music
}> = [
  { key: 'music', label: '曲匣', Icon: Music },
  { key: 'fortune', label: '圣诞签', Icon: Sparkles },
  { key: 'wishes', label: '许愿', Icon: Star },
  { key: 'sound', label: '声音', Icon: Volume2 },
]

export function HubScreen({
  config,
  activeDrawer,
  onOpenDrawer,
  wishColors,
}: HubScreenProps) {
  const drawerOpen = activeDrawer !== null

  return (
    <section className="relative min-h-dvh overflow-hidden bg-paper">
      <SnowBackdrop paused={drawerOpen} />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-center">
        <MusicBoxStage
          active
          paused={drawerOpen}
          className="w-[min(86vw,336px)]"
          wishColors={wishColors}
        />
        <p className="mt-6 font-display text-3xl tracking-wide text-ink">
          {config.commemorativeDate}
        </p>
        <p className="mt-2.5 max-w-[24em] font-serif text-sm leading-7 text-ink-muted">
          {config.subtitle}
        </p>
        {wishColors.length > 0 ? (
          <p className="mt-3 font-serif text-xs text-ink-muted">
            树上已挂起 {wishColors.length} 个心愿
          </p>
        ) : null}
      </div>

      <nav
        aria-label="画册底部导航"
        className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-b from-paper/0 via-paper/90 to-paper pt-4 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-1">
          {NAV_ITEMS.map(({ key, label, Icon }) => {
            const selected = activeDrawer === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onOpenDrawer(key)}
                aria-current={selected ? 'true' : undefined}
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:text-accent-teal ${
                  selected ? 'text-accent-teal' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </section>
  )
}
