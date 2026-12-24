import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUp } from 'lucide-react'
import type { MemoriesData } from '@/data/types'
import { matchMemoryAnswer } from '@/services/qaMatcher'
import { DrawerShell } from './DrawerShell'

interface MemoryDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  memories: MemoriesData
}

interface ChatTurn {
  id: string
  question: string
  answer: string
}

export function MemoryDrawer({
  open,
  onOpenChange,
  memories,
}: MemoryDrawerProps) {
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      const el = listRef.current
      if (el) el.scrollTop = el.scrollHeight
    } else {
      inputRef.current?.blur()
    }
  }, [open, turns.length])

  const ask = (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return
    const result = matchMemoryAnswer(trimmed, memories)
    setTurns((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, question: trimmed, answer: result.answer },
    ])
    setInput('')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    ask(input)
  }

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title="记忆问答"
      description="可以点选下面的问题，也可以写下你记得的片段。"
      maxHeight="86dvh"
      keyboardAware
    >
      <div
        ref={listRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4"
      >
        <div className="flex flex-wrap gap-2 text-left">
          {memories.presetQuestions.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => ask(question)}
              className="rounded-full bg-paper px-4 py-2 text-left text-xs leading-5 text-ink transition-colors hover:bg-surface-frost/70 hover:text-accent-teal focus-visible:bg-surface-frost focus-visible:text-accent-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/30"
            >
              {question}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-5" aria-live="polite">
          {turns.length === 0 ? (
            <p className="max-w-[30em] text-left text-xs leading-6 text-ink-muted">
              纸页里先留一小片空白，等第一个问题落下。
            </p>
          ) : (
            turns.map((turn) => (
              <div key={turn.id} className="space-y-2.5 text-left">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-[5px] bg-paper px-4 py-2.5 text-sm leading-6 text-ink">
                  {turn.question}
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-[5px] bg-surface-frost/40 px-4 py-3 font-serif text-sm leading-7 text-ink">
                  {turn.answer}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 bg-surface px-4 pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onFocus={() => {
            window.setTimeout(() => {
              inputRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            }, 200)
          }}
          enterKeyHint="send"
          placeholder="写下想问的片段…"
          aria-label="记忆问答输入框"
          className="h-11 min-w-0 flex-1 rounded-full bg-paper px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/35"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="发送问题"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-teal text-paper transition-colors hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:bg-ink/[0.08] disabled:text-ink-muted"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </form>
    </DrawerShell>
  )
}
