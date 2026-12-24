import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LogoBanner } from '@/components/LogoBanner';
import {
  tipLines,
  commandNames,
  docNames,
  execute,
  hashCommand,
  isDocCommand,
  type Ctx,
  type OutLine,
  type Tone,
} from '@/lib/shell';
import type { GrainComposition } from '@/components/GrainMass';

interface Entry {
  id: number;
  cmd: string | null;
  lines: OutLine[];
  banner?: boolean;
}

interface TerminalProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onComposition: (c: GrainComposition) => void;
  onActivity: () => void;
  onSecretRedirect?: (path: string) => void;
  disabled?: boolean;
}

const PROMPT = '>';
const CHIPS = ['help', 'bio', 'research', 'achievements', 'contact'];
const TONE: Record<Tone, string> = {
  plain: 'text-foreground/85',
  dim: 'text-muted-foreground',
  accent: 'text-accent',
  strong: 'font-bold text-foreground',
  error: 'text-destructive',
};

let nextId = 1;

function commonPrefix(items: string[]) {
  let p = items[0];
  for (const s of items) while (!s.startsWith(p)) p = p.slice(0, -1);
  return p;
}

export function Terminal({ theme, toggleTheme, onComposition, onActivity, onSecretRedirect, disabled = false }: TerminalProps) {
  const hist = useRef<string[]>([]);
  const histPos = useRef(-1);
  const draft = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<HTMLDivElement>(null);
  const typing = useRef<number | undefined>(undefined);

  const makeCtx = (): Omit<Ctx, 'stdin'> => ({
    history: hist.current,
    theme,
    setTheme: (t) => {
      if (t !== theme) toggleTheme();
    },
    scatter: onActivity,
    open: (url) => {
      window.open(url, '_blank', 'noopener,noreferrer');
    },
  });

  const [entries, setEntries] = useState<Entry[]>(() => {
    const list: Entry[] = [{ id: nextId++, cmd: null, lines: tipLines(), banner: true }];
    const first = hashCommand();
    if (first) {
      const res = execute(first, {
        history: [],
        theme,
        setTheme: () => {},
        scatter: () => {},
        open: () => {},
      });
      list.push({ id: nextId++, cmd: first, lines: res.lines });
    }
    return list;
  });
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  useLayoutEffect(() => {
    const sc = scrollRef.current;
    const last = lastRef.current;
    if (!sc) return;
    if (last && last.offsetHeight > sc.clientHeight * 0.8) sc.scrollTo({ top: Math.max(0, last.offsetTop - 12) });
    else sc.scrollTo({ top: sc.scrollHeight });
  }, [entries]);

  useEffect(() => () => window.clearInterval(typing.current), []);

  useEffect(() => {
    if (disabled) {
      window.clearTimeout(typing.current);
      inputRef.current?.blur();
    }
  }, [disabled]);

  const run = (line: string) => {
    const trimmed = line.trim();
    setValue('');
    histPos.current = -1;
    if (!trimmed) {
      setEntries((e) => [...e, { id: nextId++, cmd: '', lines: [] }]);
      return;
    }
    hist.current.push(trimmed);
    const res = execute(trimmed, makeCtx());
    if (res.clear) setEntries([]);
    else setEntries((e) => [...e, { id: nextId++, cmd: trimmed, lines: res.lines }]);
    if (res.redirect) {
      onSecretRedirect?.(res.redirect);
      return;
    }
    if (res.composition) onComposition(res.composition);
    const doc = isDocCommand(trimmed);
    if (doc && res.composition) window.history.replaceState(null, '', `#${doc}`);
    onActivity();
  };

  const inject = (cmd: string) => {
    if (busy || disabled) return;
    window.clearInterval(typing.current);
    setBusy(true);
    setValue('');
    let i = 0;
    typing.current = window.setInterval(() => {
      i++;
      setValue(cmd.slice(0, i));
      if (i >= cmd.length) {
        window.clearInterval(typing.current);
        typing.current = window.setTimeout(() => {
          run(cmd);
          setBusy(false);
          inputRef.current?.focus();
        }, 160);
      }
    }, 28);
  };

  const complete = () => {
    const tokens = value.split(' ');
    const last = tokens[tokens.length - 1];
    const pool =
      tokens.length === 1 ? [...new Set(commandNames)] : tokens[0] === 'theme' ? ['dark', 'light', 'toggle'] : tokens[0] === 'open' ? ['github', 'email'] : docNames;
    const matches = pool.filter((p) => p.startsWith(last));
    if (!matches.length) return;
    if (matches.length === 1) {
      tokens[tokens.length - 1] = matches[0];
      setValue(tokens.join(' ') + (tokens.length === 1 ? ' ' : ''));
      return;
    }
    const prefix = commonPrefix(matches);
    if (prefix.length > last.length) {
      tokens[tokens.length - 1] = prefix;
      setValue(tokens.join(' '));
    } else {
      setEntries((e) => [...e, { id: nextId++, cmd: value, lines: [{ text: matches.join('  '), tone: 'dim' }] }]);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled || e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = hist.current;
      if (!h.length) return;
      if (histPos.current === -1) draft.current = value;
      const next = histPos.current === -1 ? (e.key === 'ArrowUp' ? h.length - 1 : -1) : histPos.current + (e.key === 'ArrowUp' ? -1 : 1);
      if (next < 0 && e.key === 'ArrowUp') return;
      if (next >= h.length || next === -1) {
        histPos.current = -1;
        setValue(draft.current);
      } else {
        histPos.current = next;
        setValue(h[next]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setEntries([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setEntries((en) => [...en, { id: nextId++, cmd: value + '^C', lines: [] }]);
      setValue('');
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-3 sm:p-6">
      <div className="flex h-[min(88vh,840px)] w-full max-w-[920px] flex-col overflow-hidden rounded-xl border border-border/50 bg-background/35 shadow-[0_24px_90px_-30px_hsl(var(--ring)/0.45)] backdrop-blur-sm backdrop-saturate-125">
        <header className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
          </div>
          <span className="flex-1 truncate font-mono text-xs text-muted-foreground">locat1on — {theme}</span>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1 text-muted-foreground transition-colors duration-300 hover:text-accent"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </header>

        <nav className="flex flex-wrap gap-2 border-b border-border/40 px-4 py-2" aria-label="Quick commands">
          {CHIPS.map((c) => (
            <button
              key={c}
              type="button"
              disabled={busy || disabled}
              onClick={() => inject(c)}
              className="rounded-md border border-border/70 px-2.5 py-0.5 font-mono text-xs text-muted-foreground transition-colors duration-200 hover:border-accent/60 hover:text-accent disabled:opacity-50"
            >
              {c}
            </button>
          ))}
        </nav>

        <div
          ref={scrollRef}
          className="relative flex-1 overflow-y-auto px-4 py-4 font-mono [text-shadow:0_0_10px_hsl(var(--background)),0_0_3px_hsl(var(--background))] text-[13px] leading-relaxed sm:px-6 sm:text-[15px]"
          onClick={() => {
            if (!disabled && !window.getSelection()?.toString()) inputRef.current?.focus();
          }}
        >
          {entries.map((en, idx) => {
            const step = Math.max(8, Math.min(45, 900 / Math.max(1, en.lines.length)));
            return (
              <div key={en.id} ref={idx === entries.length - 1 ? lastRef : undefined} className="mb-4">
                {en.banner && <LogoBanner />}
                {en.cmd !== null && (
                  <div className="mb-1 w-fit max-w-full rounded-md bg-foreground/5 px-2 text-foreground/90">
                    <span className="text-accent">{PROMPT}</span> {en.cmd}
                  </div>
                )}
                {en.lines.map((l, i) => {
                  const cls = cn('line-in min-h-[1.5em] whitespace-pre-wrap break-words', TONE[l.tone ?? 'plain']);
                  const style = { animationDelay: `${i * step}ms` };
                  return l.href ? (
                    <a key={i} href={l.href} target="_blank" rel="noopener noreferrer" className={cn(cls, 'block underline decoration-accent/40 underline-offset-4 hover:decoration-accent')} style={style}>
                      {l.text}
                    </a>
                  ) : (
                    <div key={i} className={cls} style={style}>
                      {l.text}
                    </div>
                  );
                })}
              </div>
            );
          })}

          <label className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/20 px-3 py-2 focus-within:border-accent/60">
            <span className="text-accent">{PROMPT}</span>
            <input
              ref={inputRef}
              value={value}
              disabled={busy || disabled}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              aria-label="Terminal input"
              className="min-w-0 flex-1 bg-transparent text-foreground caret-accent outline-none"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
