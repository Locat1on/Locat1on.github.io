import { useRef, useState } from 'react';
import { GrainMass, type GrainComposition, type GrainMassHandle } from '@/components/GrainMass';
import { Terminal } from '@/components/Terminal';
import { hashComposition } from '@/lib/shell';
import { useTheme } from '@/hooks/useTheme';

function App() {
  const { theme, toggle } = useTheme();
  const grain = useRef<GrainMassHandle>(null);
  const [composition, setComposition] = useState<GrainComposition>(hashComposition);
  const [seed, setSeed] = useState(0);

  return (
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
      />
    </GrainMass>
  );
}

export default App;
