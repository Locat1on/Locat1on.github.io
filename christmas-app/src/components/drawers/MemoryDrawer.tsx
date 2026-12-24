import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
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
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-3 pb-6"
      >
        <div className="flex flex-col items-stretch text-left">
          {memories.presetQuestions.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => ask(question)}
              className="group -mx-3 flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[13px] leading-5 text-ink-muted transition-colors hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/30"
            >
              <span className="min-w-0 flex-1">{question}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-accent-brass opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                strokeWidth={1.5}
              />
            </button>
          ))}
        </div>

        <div className="mt-7 space-y-8" aria-live="polite">
          {turns.length === 0 ? (
            <p className="max-w-[30em] text-left text-xs leading-6 text-ink-muted">
              纸页里先留一小片空白，等第一个问题落下。
            </p>
          ) : (
            turns.map((turn) => (
              <div key={turn.id} className="space-y-3 text-left">
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl bg-paper px-4 py-2.5 text-sm leading-6 text-ink">
                  {turn.question}
                </div>
                <p className="max-w-[34em] pr-3 font-serif text-[15px] leading-8 text-ink text-left">
                  {turn.answer}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-4 mt-2 mb-[calc(0.75rem+env(safe-area-inset-bottom))] flex shrink-0 items-center gap-3 rounded-[20px] bg-paper px-4 py-2.5 shadow-[0_8px_28px_-16px_rgba(35,32,28,0.32)] transition-shadow focus-within:ring-2 focus-within:ring-accent-frost/35"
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
          className="h-8 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted/65 focus:outline-none focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="发送问题"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-teal text-paper transition-colors hover:bg-[#1d3d4c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-frost/50 disabled:bg-ink/[0.07] disabled:text-ink-muted"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </form>
    </DrawerShell>
  )
}
