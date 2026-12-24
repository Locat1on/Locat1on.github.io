import { useState } from 'react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import type { HungWish } from '@/data/types'
import { MAX_TREE_WISHES } from '@/services/dataService'
import { MusicBoxStage } from '@/scene/MusicBoxStage'
import { WISH_ORNAMENT_COLORS } from '@/scene/ChristmasTreeArtwork'
import { DrawerShell } from './DrawerShell'

interface WishTreeDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  wishes: HungWish[]
  onAdd: (text: string) => void
  onRemove: (id: string) => void
}

const PRESET_WISHES = [
  '平安喜乐',
  '万事胜意',
  '逢考必过',
  '好运常伴',
  '一夜好眠',
  '自由热烈',
  '前程似锦',
  '所求皆如愿',
]

export function wishOrnamentColor(colorIndex: number): string {
  return WISH_ORNAMENT_COLORS[((colorIndex % WISH_ORNAMENT_COLORS.length) + WISH_ORNAMENT_COLORS.length) % WISH_ORNAMENT_COLORS.length]
}

export function WishTreeDrawer({
  open,
  onOpenChange,
  wishes,
  onAdd,
  onRemove,
}: WishTreeDrawerProps) {
  const [draft, setDraft] = useState('')
  const full = wishes.length >= MAX_TREE_WISHES

  const submitCustom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || full) return
    onAdd(text)
    setDraft('')
    toast('心愿已挂上圣诞树', { description: text })
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="许愿"
      description="挑一句心愿挂上树，也可以写下你自己的小小心愿。"
      maxHeight="88dvh"
      keyboardAware
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex flex-col items-center">
          <MusicBoxStage
            active
            compact
            className="w-40"
            wishColors={wishes.map((wish) => wishOrnamentColor(wish.colorIndex))}
          />
          <p className="mt-2 text-xs text-ink-muted">
            树上已挂起 {wishes.length} / {MAX_TREE_WISHES} 个心愿
            {full ? '，摘下一个就能挂新的' : ''}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {PRESET_WISHES.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={full}
              onClick={() => {
                onAdd(preset)
                toast('心愿已挂上圣诞树', { description: preset })
              }}
              className="rounded-[10px] bg-paper px-3 py-2 text-xs text-ink transition-colors hover:bg-surface-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/35 disabled:opacity-45"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={submitCustom} className="mt-5 flex items-end gap-3">
          <label className="min-w-0 flex-1">
            <span className="sr-only">心愿输入框</span>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={14}
              placeholder="写一句心愿（14 字以内）"
              aria-label="心愿输入框"
              className="w-full border-b border-rule bg-transparent py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:border-accent-frost focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={full || draft.trim().length === 0}
            className="shrink-0 rounded-[10px] bg-accent-teal px-4 py-2.5 text-xs text-paper transition-colors hover:bg-[#1E3E4D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 disabled:opacity-45"
          >
            挂上心愿
          </button>
        </form>

        {wishes.length > 0 ? (
          <ul className="mt-6 space-y-2">
            {wishes.map((wish) => (
              <li
                key={wish.id}
                className="flex items-center justify-between gap-3 rounded-[10px] bg-paper px-3.5 py-2.5"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: wishOrnamentColor(wish.colorIndex) }}
                  />
                  <span className="truncate text-sm text-ink">{wish.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRemove(wish.id)
                    toast('已摘下这颗心愿')
                  }}
                  aria-label={`摘下心愿：${wish.text}`}
                  className="shrink-0 rounded-[8px] px-2 py-1 text-xs text-ink-muted transition-colors hover:text-accent-wax focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/35"
                >
                  摘下
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </DrawerShell>
  )
}
