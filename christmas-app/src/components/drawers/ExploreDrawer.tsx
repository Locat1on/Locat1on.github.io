import { Bell, Compass, Disc3, Moon, RotateCcw, Sparkles, Sun, Volume2 } from 'lucide-react'
import { DrawerShell } from './DrawerShell'

export type ExploreAction =
  | 'wish'
  | 'fortune'
  | 'music'
  | 'sound'
  | 'replayLight'
  | 'replayGift'
  | 'toggleDawn'

interface ExploreDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dawn: boolean
  onAction: (action: ExploreAction) => void
}

export function ExploreDrawer({ open, onOpenChange, dawn, onAction }: ExploreDrawerProps) {
  const items: Array<{
    id: ExploreAction
    label: string
    desc: string
    icon: typeof Sparkles
  }> = [
    { id: 'wish', label: '挂一个心愿', desc: '点树顶星星，把心愿变成枝头挂饰', icon: Sparkles },
    { id: 'fortune', label: '抽一张圣诞签', desc: '摇响金色铃铛，领一句今晚的祝福', icon: Bell },
    { id: 'music', label: '打开曲匣', desc: '拧动黄铜发条，换一首八音盒旋律', icon: Disc3 },
    { id: 'sound', label: '调节声音', desc: '开关音乐、雪风与壁炉的声音', icon: Volume2 },
    { id: 'toggleDawn', label: dawn ? '回到冬夜' : '看看晨曦', desc: dawn ? '让夜色重新落下来' : '点一下月亮，看雪夜天亮', icon: dawn ? Moon : Sun },
    { id: 'replayLight', label: '重看点灯', desc: '让星光再一次照亮山谷', icon: RotateCcw },
    { id: 'replayGift', label: '重新拆礼物', desc: '回到收到礼物的那一刻', icon: Compass },
  ]

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="探索冬夜"
      description="场景里的物件本身也可以直接点按。"
      maxHeight="74dvh"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <ul className="space-y-1.5">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false)
                    window.setTimeout(() => onAction(item.id), 60)
                  }}
                  className="flex min-h-[56px] w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#162B4F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                    <Icon className="h-4.5 w-4.5 text-[#E5C58D]" strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base text-[#F3F7FA]">{item.label}</span>
                    <span className="mt-0.5 block text-sm text-[#B9CBE0]">{item.desc}</span>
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
