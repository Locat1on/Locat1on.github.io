import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import type { WishesData, WishCompletionMap } from '@/data/types'
import { loadWishCompletionMap, setWishCompleted } from '@/services/dataService'
import { calendarDaysUntil } from '@/lib/countdown'
import { DrawerShell } from './DrawerShell'

interface WishesDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  wishes: WishesData
}

export function WishesDrawer({ open, onOpenChange, wishes }: WishesDrawerProps) {
  const [completionMap, setCompletionMap] = useState<WishCompletionMap>(() =>
    loadWishCompletionMap(),
  )
  const days = calendarDaysUntil(wishes.targetDate)
  const completedCount = wishes.items.filter(
    (item) => completionMap[item.id] ?? item.completed,
  ).length

  const toggle = (id: string, title: string) => {
    const current = completionMap[id] ?? false
    const next = !current
    const updated = setWishCompleted(id, next)
    setCompletionMap(updated)
    toast(next ? '已收好这个心愿' : '已放回原处', {
      description: title,
    })
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="愿望清单"
      description={`目标日期 ${wishes.targetDate}`}
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
        <div className="pb-2 text-left">
          <p className="text-xs text-ink-muted">{wishes.targetLabel}</p>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-display text-7xl leading-none tracking-tight text-ink tabular-nums">
              {Math.abs(days)}
            </span>
            <span className="font-serif text-base text-ink">
              {days > 0 ? '天后' : days === 0 ? '就是今天' : '天前已过'}
            </span>
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            已完成 {completedCount} / {wishes.items.length} 个心愿
          </p>
        </div>

        <ul className="mt-4 space-y-1">
          {wishes.items.map((item) => {
            const checked = completionMap[item.id] ?? item.completed
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle(item.id, item.title)}
                  className="-mx-3 flex items-start gap-3 rounded-[10px] px-3 py-3.5 text-left transition-colors hover:bg-paper focus-visible:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/30"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                      checked
                        ? 'bg-accent-teal text-paper'
                        : 'bg-ink/[0.09] text-transparent'
                    }`}
                  >
                    {checked ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm leading-6 ${
                        checked ? 'text-ink-muted' : 'text-ink'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      {item.category}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </DrawerShell>
  )
}
