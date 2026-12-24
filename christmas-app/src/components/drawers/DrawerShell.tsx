import type { CSSProperties, ReactNode } from 'react'
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { X } from 'lucide-react'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'

interface DrawerShellProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  maxHeight?: string
  keyboardAware?: boolean
  children: ReactNode
}

/** 统一纸感底部抽屉外壳：#EFEAE0 表面、1px --rule 细线、弱化圆角与阴影 */
export function DrawerShell({
  open,
  onOpenChange,
  title,
  description,
  maxHeight = '82dvh',
  keyboardAware = false,
  children,
}: DrawerShellProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {keyboardAware ? <DrawerPrimitive.VirtualKeyboardProvider /> : null}
      <DrawerContent
        className="bg-surface text-ink shadow-none sm:mx-auto sm:max-w-lg pb-[var(--drawer-keyboard-inset,0px)] transition-[transform,height,padding-bottom] duration-450"
        style={
          {
            '--drawer-content-max-height': maxHeight,
          } as CSSProperties
        }
      >
        <DrawerHeader className="relative shrink-0 px-6 pt-5 pb-2 text-left">
          <DrawerTitle className="font-serif text-lg font-semibold text-ink text-left">
            {title}
          </DrawerTitle>
          {description ? (
            <DrawerDescription className="mt-1 text-xs leading-relaxed text-ink-muted text-left">
              {description}
            </DrawerDescription>
          ) : null}
          <DrawerClose
            aria-label={`关闭${title}抽屉`}
            className="absolute top-4 right-5 flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/35"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </DrawerClose>
        </DrawerHeader>
        {children}
      </DrawerContent>
    </Drawer>
  )
}
