import { useState } from 'react'
import { Copy, RotateCw, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { FortuneItem } from '@/data/types'
import { DrawerShell } from './DrawerShell'
import { WaxSeal } from '../WaxSeal'
import ClickSpark from '../ui/click-spark'

interface FortuneDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fortunes: FortuneItem[]
}

export function FortuneDrawer({
  open,
  onOpenChange,
  fortunes,
}: FortuneDrawerProps) {
  const [current, setCurrent] = useState<FortuneItem | null>(null)

  const draw = () => {
    if (fortunes.length === 0) return
    let pool = fortunes
    if (current && fortunes.length > 1) {
      pool = fortunes.filter((item) => item.id !== current.id)
    }
    const next = pool[Math.floor(Math.random() * pool.length)]
    setCurrent(next)
  }

  const copyFortune = async () => {
    if (!current) return
    const text = `${current.text}\n${current.source}`
    try {
      await navigator.clipboard.writeText(text)
      toast('寄语已复制', { description: current.source })
    } catch {
      toast('复制失败，请手动长按文字复制')
    }
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="圣诞签"
      description="抽一枚冬日签，把祝福留给今天。"
      maxHeight="72dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <ClickSpark
          shape="star"
          sparkColor={['#D9B268', '#A89778', '#E4C888']}
          sparkSize={11}
          sparkRadius={44}
          sparkCount={12}
          sparkWidth={1.6}
          duration={680}
          gravity={0.28}
          glow={0}
          ring={false}
          style={{ height: 'auto' }}
        >
          {current ? (
            <div key={current.id} className="animate-act-enter rounded-[16px] bg-paper px-6 py-8">
              <p className="text-center font-serif text-lg leading-9 text-ink">{current.text}</p>
              <p className="mt-4 text-center text-xs text-ink-muted">{current.source}</p>
              <div className="mt-5 flex justify-center">
                <WaxSeal size={32} />
              </div>
            </div>
          ) : (
            <div className="rounded-[16px] bg-paper px-6 py-10 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-warm text-accent-brass">
                <Sparkles className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <p className="mt-4 font-serif text-base text-ink">今晚的冬日寄语还没拆开</p>
              <p className="mt-1.5 text-xs text-ink-muted">签池里有古典咏雪诗句，也有写给此刻的短祝福。</p>
            </div>
          )}
        </ClickSpark>

        {current ? (
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={draw}
              className="flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-surface-warm px-4 py-3 text-sm text-ink transition-colors hover:bg-[#E2DACB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40"
            >
              <RotateCw className="h-4 w-4" strokeWidth={1.5} />
              再抽一张
            </button>
            <button
              type="button"
              onClick={() => void copyFortune()}
              className="flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-accent-teal px-4 py-3 text-sm text-paper transition-colors hover:bg-[#1E3E4D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40"
            >
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              复制寄语
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={draw}
            disabled={fortunes.length === 0}
            className="mt-4 w-full rounded-[10px] bg-accent-teal px-4 py-3.5 text-sm text-paper transition-colors hover:bg-[#1E3E4D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 disabled:opacity-50"
          >
            抽一张圣诞签
          </button>
        )}
      </div>
    </DrawerShell>
  )
}
