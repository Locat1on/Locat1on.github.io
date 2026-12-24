import { History, ListChecks, MessageCircle, Volume2 } from 'lucide-react'
import type { SiteConfig } from '@/data/types'
import { MusicBoxStage } from '@/scene/MusicBoxStage'
import { SnowBackdrop } from './SnowBackdrop'

export type DrawerKey = 'timeline' | 'memory' | 'wishes' | 'sound'

interface HubScreenProps {
  config: SiteConfig
  activeDrawer: DrawerKey | null
  onOpenDrawer: (key: DrawerKey) => void
}

const NAV_ITEMS: Array<{
  key: DrawerKey
  label: string
  Icon: typeof History
}> = [
  { key: 'timeline', label: '时间轴', Icon: History },
  { key: 'memory', label: '记忆问答', Icon: MessageCircle },
  { key: 'wishes', label: '愿望清单', Icon: ListChecks },
  { key: 'sound', label: '声音', Icon: Volume2 },
]

export function HubScreen({
  config,
  activeDrawer,
  onOpenDrawer,
}: HubScreenProps) {
  const drawerOpen = activeDrawer !== null

  return (
    <section className="relative min-h-dvh overflow-hidden bg-paper">
      <SnowBackdrop paused={drawerOpen} />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-center">
        <MusicBoxStage
          active
          paused={drawerOpen}
          compact
          className="w-36"
        />
        <p className="mt-8 font-display text-3xl tracking-wide text-ink">
          {config.commemorativeDate}
        </p>
        <p className="mt-3 max-w-[24em] font-serif text-sm leading-7 text-ink-muted">
          {config.subtitle}
        </p>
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
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] transition-colors ${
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
