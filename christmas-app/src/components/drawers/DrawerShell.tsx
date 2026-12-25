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

export function DrawerShell({
  open,
  onOpenChange,
  title,
  description,
  maxHeight = '78dvh',
  keyboardAware = false,
  children,
}: DrawerShellProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {keyboardAware ? <DrawerPrimitive.VirtualKeyboardProvider /> : null}
      <DrawerContent
        className="border-t border-[#E5C58D]/35 bg-night text-snow-text shadow-none sm:mx-auto sm:max-w-lg pb-[var(--drawer-keyboard-inset,0px)] transition-[transform,height,padding-bottom] duration-450"
        style={
          {
            backgroundColor: '#101D38',
            color: '#F3F7FA',
            '--drawer-content-max-height': maxHeight,
            '--drawer-bleed-background': '#101D38',
          } as CSSProperties
        }
      >
        <DrawerHeader className="relative shrink-0 border-b border-[#E5C58D]/14 px-6 pt-5 pb-3 text-left">
          <DrawerTitle className="font-hand text-2xl text-[#E5C58D] text-left">
            {title}
          </DrawerTitle>
          {description ? (
            <DrawerDescription className="mt-1 text-xs leading-relaxed text-[#B9CBE0] text-left">
              {description}
            </DrawerDescription>
          ) : null}
          <DrawerClose
            aria-label={`关闭${title}抽屉`}
            className="absolute top-4 right-5 flex h-11 w-11 items-center justify-center rounded-full text-[#E5C58D] transition-colors hover:bg-[#1A3358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </DrawerClose>
        </DrawerHeader>
        {children}
      </DrawerContent>
    </Drawer>
  )
}
