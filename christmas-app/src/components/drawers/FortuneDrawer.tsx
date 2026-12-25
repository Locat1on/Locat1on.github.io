import { useRef, useState } from 'react'
import { Copy, RotateCw, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { FortuneItem } from '@/data/types'
import { DrawerShell } from './DrawerShell'

interface FortuneDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fortunes: FortuneItem[]
}

export function FortuneDrawer({ open, onOpenChange, fortunes }: FortuneDrawerProps) {
  const [current, setCurrent] = useState<FortuneItem | null>(null)
  const lastIdRef = useRef<string | null>(null)

  const draw = () => {
    if (fortunes.length === 0) return
    let pool = fortunes
    if (lastIdRef.current && fortunes.length > 1) {
      pool = fortunes.filter((item) => item.id !== lastIdRef.current)
    }
    const next = pool[Math.floor(Math.random() * pool.length)]
    lastIdRef.current = next.id
    setCurrent(next)
  }

  const copyFortune = async () => {
    if (!current) return
    try {
      await navigator.clipboard.writeText(current.text)
      toast('已复制这句祝福')
    } catch {
      const area = document.createElement('textarea')
      area.value = current.text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      toast(ok ? '已复制这句祝福' : '复制受限，可长按文字复制')
    }
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="圣诞签"
      description="摇响金铃，抽一句今晚想对你说的短话。"
      maxHeight="72dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="rounded-2xl border border-[#E5C58D]/35 bg-[#142749] px-6 py-8 text-center">
          {current ? (
            <>
              <p key={current.id} className="font-hand text-xl leading-relaxed text-[#F7E7C8] animate-stage-fade-in">
                {current.text}
              </p>
              <p className="mt-4 font-serif text-xs tracking-widest text-[#E5C58D]">· {current.source} ·</p>
            </>
          ) : (
            <div className="py-2">
              <Sparkles className="mx-auto h-6 w-6 text-[#E5C58D]" strokeWidth={1.4} />
              <p className="mt-3 font-serif text-base text-[#F3F7FA]">今晚的圣诞签还没抽</p>
            </div>
          )}
        </div>

        {current ? (
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={draw}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#E5C58D]/40 bg-[#162B4F] px-4 py-3 text-sm text-[#E5C58D] transition-colors hover:bg-[#1A3358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
            >
              <RotateCw className="h-4 w-4" strokeWidth={1.5} />
              再抽一张
            </button>
            <button
              type="button"
              onClick={() => void copyFortune()}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5C58D] px-4 py-3 text-sm font-semibold text-[#101D38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD998]"
            >
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              复制
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={draw}
            disabled={fortunes.length === 0}
            className="mt-4 min-h-[44px] w-full rounded-xl bg-[#E5C58D] px-4 py-3.5 text-sm font-semibold text-[#101D38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD998] disabled:opacity-40"
          >
            抽一张圣诞签
          </button>
        )}
      </div>
    </DrawerShell>
  )
}
