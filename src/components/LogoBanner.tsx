import { useMemo, type CSSProperties } from 'react';
import { profile } from '@/data/content';

// 7 rows × 4 columns pixel glyphs, one block per terminal cell.
const GLYPHS: Record<string, string[]> = {
  L: ['█   ', '█   ', '█   ', '█   ', '█   ', '█   ', '████'],
  o: ['    ', '    ', '████', '█  █', '█  █', '█  █', '████'],
  c: ['    ', '    ', '████', '█   ', '█   ', '█   ', '████'],
  a: ['    ', '    ', '████', '   █', '████', '█  █', '████'],
  t: ['    ', ' █  ', '████', ' █  ', ' █  ', ' █  ', ' ███'],
  '1': [' █  ', '██  ', ' █  ', ' █  ', ' █  ', ' █  ', '████'],
  n: ['    ', '    ', '███ ', '█  █', '█  █', '█  █', '█  █'],
};

function buildRows(text: string) {
  const rows = Array<string>(7).fill('');
  [...text].forEach((ch, i) => {
    GLYPHS[ch].forEach((r, y) => {
      rows[y] += (i ? ' ' : '') + r;
    });
  });
  return rows;
}

export function LogoBanner() {
  const rows = useMemo(() => buildRows(profile.nick), []);
  const cols = rows[0].length;

  return (
    <div className="mb-4 w-fit max-w-full rounded-lg border border-accent/50 px-4 py-3 sm:px-6 sm:py-4">
      <p className="mb-3 text-accent">✻ Welcome to</p>
      <div
        className="logo-grid"
        role="img"
        aria-label={profile.nick}
        style={{ gridTemplateColumns: `repeat(${cols}, var(--cw))` }}
      >
        {rows.flatMap((row, y) =>
          [...row].map((c, x) =>
            c === '█' ? (
              <span key={`${x}-${y}`} className="logo-cell" style={{ '--c': x } as CSSProperties} />
            ) : (
              <span key={`${x}-${y}`} />
            ),
          ),
        )}
      </div>
      <p className="mt-4 font-semibold text-foreground">{profile.name}</p>
      <p className="text-foreground/80">
        {profile.school} · {profile.college} · {profile.major}
      </p>
      <p className="text-muted-foreground">{profile.interests.join(' · ')}</p>
    </div>
  );
}
