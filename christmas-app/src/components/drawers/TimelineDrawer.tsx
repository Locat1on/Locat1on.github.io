import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import type { TimelineNode } from '@/data/types'
import { DrawerShell } from './DrawerShell'

interface TimelineDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  nodes: TimelineNode[]
}

export function TimelineDrawer({ open, onOpenChange, nodes }: TimelineDrawerProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="时间轴"
      description="四个冬日的片段，按时间先后排进纸页。"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-2">
        {nodes.map((node, index) => (
          <article
            key={node.id}
            className={`py-6 text-left ${index > 0 ? 'border-t border-rule' : ''}`}
          >
            <div className="flex items-baseline gap-4">
              <span className="font-display text-2xl leading-none text-accent-brass">
                {node.indexLabel}
              </span>
              <span className="font-display text-base tracking-wide text-ink-muted">
                {node.date}
              </span>
            </div>
            <h3 className="mt-3 font-serif text-base font-semibold text-ink text-left">
              {node.title}
            </h3>
            <p className="mt-2 max-w-[32em] text-sm leading-7 text-ink-muted text-left">
              {node.summary}
            </p>
            {node.imagePath && !failedImages[node.id] ? (
              <div className="mt-4 aspect-[16/10] w-full overflow-hidden border border-rule bg-paper">
                <img
                  src={node.imagePath}
                  alt={node.title}
                  loading="lazy"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [node.id]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              </div>
            ) : node.imagePath ? (
              <div className="mt-4 flex aspect-[16/7] w-full flex-col items-center justify-center gap-2 border border-dashed border-rule bg-paper/70 text-ink-muted">
                <ImageIcon className="h-5 w-5 text-accent-brass" strokeWidth={1.5} />
                <span className="text-xs">照片留白，待装订</span>
              </div>
            ) : (
              <div className="mt-4 h-px w-12 bg-rule" aria-hidden="true" />
            )}
          </article>
        ))}
        <div className="h-4" />
      </div>
    </DrawerShell>
  )
}
