import { useCallback, useRef, useState } from 'react';
import { GrainMass, type GrainComposition, type GrainMassHandle } from '@/components/GrainMass';
import { SecretGate } from '@/components/SecretGate';
import { Terminal } from '@/components/Terminal';
import { hashComposition } from '@/lib/shell';
import { CHRISTMAS_TARGET_PATH } from '@/lib/secretPassphrases';
import { useTheme } from '@/hooks/useTheme';

function App() {
  const { theme, toggle } = useTheme();
  const grain = useRef<GrainMassHandle>(null);
  const [composition, setComposition] = useState<GrainComposition>(hashComposition);
  const [seed, setSeed] = useState(0);
  const [gateOpen, setGateOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const transitionStarted = useRef(false);

  const beginChristmasTransition = useCallback((target: string = CHRISTMAS_TARGET_PATH) => {
    if (transitionStarted.current) return;
    transitionStarted.current = true;
    setGateOpen(false);
    setTransitioning(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      window.location.assign(target);
    }, reduced ? 120 : 700);
  }, []);

  return (
    <>
      <GrainMass
        ref={grain}
        composition={composition}
        seed={seed}
        particles={1.8}
        className="fixed inset-0 bg-background text-foreground selection:bg-accent selection:text-accent-foreground"
      >
        <Terminal
          theme={theme}
          toggleTheme={toggle}
          onComposition={(c) => {
            if (c === composition) return;
            setComposition(c);
            setSeed((s) => s + 1);
          }}
          onActivity={() => grain.current?.scatter(1)}
          onSecretRedirect={beginChristmasTransition}
          disabled={gateOpen || transitioning}
        />
      </GrainMass>
      <SecretGate
        open={gateOpen}
        onOpenChange={setGateOpen}
        transitioning={transitioning}
        onVerified={() => beginChristmasTransition(CHRISTMAS_TARGET_PATH)}
      />
    </>
  );
}

export default App;
