import { useState } from 'react'
import type { FormEvent } from 'react'
import { Sparkles, X } from 'lucide-react'
import type { HungWish } from '@/data/types'
import { MAX_TREE_WISHES } from '@/services/dataService'
import { WISH_BAUBLE_COLORS } from '@/scene/stageMath'
import { DrawerShell } from './DrawerShell'

interface WishTreeDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  wishes: HungWish[]
  onAdd: (text: string) => void
  onRemove: (id: string) => void
  storageOk: boolean
}

export function wishOrnamentColor(colorIndex: number): string {
  const list = WISH_BAUBLE_COLORS
  return list[((colorIndex % list.length) + list.length) % list.length]
}

const PRESET_WISHES = [
  '平安喜乐',
  '万事胜意',
  '岁岁常相见',
  '今年一起看雪',
  '想要的都实现',
  '每天睡个好觉',
  '冬天有人牵手',
  '慢慢来也很好',
]

export function WishTreeDrawer({
  open,
  onOpenChange,
  wishes,
  onAdd,
  onRemove,
  storageOk,
}: WishTreeDrawerProps) {
  const [draft, setDraft] = useState('')
  const full = wishes.length >= MAX_TREE_WISHES

  const submitCustom = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || full) return
    onAdd(text.slice(0, 14))
    setDraft('')
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="星愿"
      description={`挑一句心愿，或写下 14 字以内的悄悄话，它会变成枝头的挂饰（${wishes.length} / ${MAX_TREE_WISHES}）。`}
      maxHeight="86dvh"
      keyboardAware
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-4">
        <div className="flex flex-wrap gap-2">
          {PRESET_WISHES.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={full}
              onClick={() => onAdd(preset)}
              className="min-h-[44px] rounded-full border border-[#E5C58D]/30 bg-[#162B4F] px-3.5 py-2 text-xs text-[#F3F7FA] transition-colors hover:border-[#E5C58D] hover:text-[#E5C58D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D] disabled:opacity-40"
            >
              {preset}
            </button>
          ))}
        </div>

        {full ? (
          <p role="status" className="mt-4 rounded-xl border border-[#E5C58D]/35 bg-[#162B4F] px-4 py-3 text-xs leading-relaxed text-[#FFD998]">
            枝头挂满 10 个心愿啦。先摘下一个，再挂上新的心愿吧。
          </p>
        ) : null}

        <p className="mt-4 text-[11px] leading-relaxed text-[#B9CBE0]">
          仅保存在这台设备的浏览器里{storageOk ? '。' : '；当前浏览器存储受限，心愿只在本次打开期间保留。'}
        </p>

        {wishes.length > 0 ? (
          <ul className="mt-4 space-y-2 pb-3" aria-label="已挂上的心愿">
            {wishes.map((wish) => (
              <li
                key={wish.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E5C58D]/16 bg-[#142749] px-3.5 py-1.5"
              >
                <span className="flex min-w-0 items-center gap-2.5 py-1">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-[#FFF3D4]/60"
                    style={{ backgroundColor: wishOrnamentColor(wish.colorIndex) }}
                  />
                  <span className="break-words text-sm leading-snug text-[#F3F7FA]">{wish.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(wish.id)}
                  aria-label={`摘下心愿：${wish.text}`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-xs text-[#E5C58D] transition-colors hover:bg-[#1A3358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  摘下
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <form
        onSubmit={submitCustom}
        className="shrink-0 border-t border-[#E5C58D]/20 bg-[#101D38] px-6 pt-3 pb-[calc(0.9rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-3">
          <label className="min-w-0 flex-1">
            <span className="sr-only">心愿输入框</span>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, 14))}
              maxLength={14}
              enterKeyHint="done"
              placeholder="写一句心愿（14 字以内）"
              aria-label="心愿输入框"
              className="min-h-[44px] w-full rounded-xl border border-[#E5C58D]/35 bg-[#142749] px-3.5 text-sm text-[#F3F7FA] placeholder:text-[#B9CBE0]/60 focus:border-[#E5C58D] focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={full || draft.trim().length === 0}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#E5C58D] px-4 text-xs font-semibold text-[#101D38] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD998] disabled:opacity-40"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
            挂上心愿
          </button>
        </div>
      </form>
    </DrawerShell>
  )
}
