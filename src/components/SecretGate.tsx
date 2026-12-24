import { useEffect, useRef, useState } from 'react';
import { Snowflake, X } from 'lucide-react';
import { matchesSecretPassphrase } from '@/lib/secretPassphrases';

interface SecretGateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transitioning: boolean;
  onVerified: () => void;
}

interface PassphraseDialogProps {
  onClose: () => void;
  onVerified: () => void;
}

function PassphraseDialog({ onClose, onVerified }: PassphraseDialogProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousActive?.focus?.();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchesSecretPassphrase(value)) {
      setError('passphrase mismatch.');
      return;
    }
    setError(null);
    onVerified();
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])');
    if (!focusables || focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Passphrase"
        onKeyDown={handleDialogKeyDown}
        className="w-full max-w-sm rounded-xl bg-background/95 p-5 font-mono text-foreground shadow-[0_24px_80px_-24px_hsl(var(--ring)/0.35)] backdrop-blur-md"
      >
        <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>passphrase</span>
          <button
            type="button"
            aria-label="Close passphrase dialog"
            onClick={onClose}
            className="p-1 text-muted-foreground transition-colors hover:text-accent focus-visible:text-accent focus-visible:outline-none"
          >
            <X size={14} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="flex items-center gap-2 border-b border-border/40 bg-transparent px-1 py-2 text-sm focus-within:border-accent">
            <span className="text-accent">&gt;</span>
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="enter passphrase"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-foreground caret-accent outline-none placeholder:text-muted-foreground/50"
            />
          </label>
          {error && <p className="mt-2.5 text-xs text-destructive">{error}</p>}
        </form>
      </div>
    </div>
  );
}

export function SecretGate({ open, onOpenChange, transitioning, onVerified }: SecretGateProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (e.isComposing) return;
        e.preventDefault();
        if (!transitioning) onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onOpenChange, transitioning]);

  return (
    <>
      <style>{`
        @keyframes secret-gate-fade { from { opacity: 0; } to { opacity: 1; } }
        .secret-gate-overlay { animation: secret-gate-fade 700ms ease-out forwards; }
        @media (prefers-reduced-motion: reduce) {
          .secret-gate-overlay { animation-duration: 120ms; }
        }
      `}</style>

      {!transitioning && (
        <button
          type="button"
          aria-label="Open secret passphrase"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenChange(true);
          }}
          className="fixed bottom-3 right-3 z-30 rounded-md bg-background/40 p-2 text-muted-foreground opacity-30 backdrop-blur-sm transition-all duration-300 hover:opacity-85 focus-visible:bg-background/80 focus-visible:text-accent focus-visible:opacity-90 focus-visible:outline-none"
        >
          <Snowflake size={14} aria-hidden="true" />
        </button>
      )}

      {open && !transitioning && (
        <PassphraseDialog onClose={() => onOpenChange(false)} onVerified={onVerified} />
      )}

      {transitioning && <div aria-hidden="true" className="secret-gate-overlay pointer-events-auto fixed inset-0 z-[60] bg-[#F6F2EA]" />}
    </>
  );
}
