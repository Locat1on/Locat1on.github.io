/**
 * GrainMass —— 自研占位实现（Canvas 2D）。
 *
 * 接口刻意对齐 React Bits Pro 的 Grain Mass（composition / seed / interactive /
 * scatter() 等），获得许可证后：
 *   npx shadcn@latest add @reactbits-starter/grain-mass-tw
 * 再把 App.tsx 里的 import 指向安装生成的组件即可，无需改动其他代码。
 */
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';

export type GrainComposition = 'sweep' | 'veil' | 'dune' | 'plume' | 'loop';

export interface GrainMassHandle {
  scatter: (strength?: number) => void;
}

export interface GrainMassProps {
  composition?: GrainComposition;
  seed?: number;
  particles?: number;
  strands?: number;
  grainSize?: number;
  fuzz?: number;
  opacity?: number;
  interactive?: boolean;
  stir?: number;
  scatter?: number;
  paused?: boolean;
  quality?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const LAYERS: Record<GrainComposition, number> = { sweep: 4, veil: 5, dune: 6, plume: 4, loop: 3 };
const ORDER: GrainComposition[] = ['sweep', 'veil', 'dune', 'plume', 'loop'];
const TAU = Math.PI * 2;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUCKETS = [
  { frac: 0.3, alpha: 0.3, key: 'accent' },
  { frac: 0.3, alpha: 0.55, key: 'accent' },
  { frac: 0.25, alpha: 0.95, key: 'accent' },
  { frac: 0.15, alpha: 0.4, key: 'fg' },
] as const;

export const GrainMass = forwardRef<GrainMassHandle, GrainMassProps>(function GrainMass(
  {
    composition = 'sweep',
    seed = 0,
    particles = 1,
    strands = 14,
    grainSize = 1.4,
    fuzz = 0.3,
    opacity = 1,
    interactive = true,
    stir = 1,
    scatter: scatterGain = 1,
    paused = false,
    quality = 1,
    className,
    style,
    children,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scatterRef = useRef<(s: number, x?: number, y?: number) => void>(() => {});

  useImperativeHandle(ref, () => ({ scatter: (s = 1) => scatterRef.current(s) }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = paused || reduce;
    const layers = LAYERS[composition];
    const rand = mulberry32(seed * 9973 + ORDER.indexOf(composition) * 131 + 7);
    const phases = Array.from({ length: layers }, () => rand() * TAU);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let N = 0;
    let raf = 0;
    let time = seed * 13;
    let intro = 0;

    let sheet = new Uint8Array(0);
    let U = new Float32Array(0);
    let V = new Float32Array(0);
    let R = new Float32Array(0);
    let BX = new Float32Array(0);
    let BY = new Float32Array(0);
    let DX = new Float32Array(0);
    let DY = new Float32Array(0);
    let VX = new Float32Array(0);
    let VY = new Float32Array(0);
    const bucketEnd: number[] = [];

    let colors = readColors();
    const pointer = { x: -9999, y: -9999 };
    const out = [0, 0];

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      return { accent: cs.getPropertyValue('--accent').trim() || '270 90% 75%', fg: cs.getPropertyValue('--foreground').trim() || '0 0% 90%' };
    }

    function place(s: number, u: number, v: number, t: number) {
      const k = layers > 1 ? s / (layers - 1) : 0.5;
      const p = phases[s];
      const twist = 0.55 + 0.45 * Math.cos(u * 5 + t * 0.25 + p);
      let x: number;
      let y: number;
      if (composition === 'loop') {
        const m = Math.min(W, H);
        const ang = u * TAU + t * 0.1 + s * 0.9;
        const r = m * (0.3 + 0.03 * k) * (1 + 0.04 * Math.sin(t * 0.5 + p)) + v * m * (0.05 + 0.03 * Math.sin(ang * 3 + p + t * 0.4)) * twist;
        x = W / 2 + r * Math.cos(ang);
        y = H / 2 + r * 0.74 * Math.sin(ang) + 0.1 * m * Math.sin(ang * 2 + p + t * 0.3);
      } else if (composition === 'dune') {
        const a = u * 1.25 - 0.125;
        const b =
          0.36 + 0.5 * k + 0.05 * Math.sin(u * 2.6 + p + t * 0.22) + 0.025 * Math.sin(u * 6.1 - t * 0.3 + p) +
          v * (0.03 + 0.02 * Math.sin(u * 5 + p + t * 0.3)) * twist;
        x = a * W;
        y = b * H;
      } else {
        const a = u * 1.3 - 0.15;
        const b =
          0.22 + 0.56 * k + 0.11 * Math.sin(u * 4.2 + p + t * 0.3) + 0.05 * Math.sin(u * 9.7 - t * 0.45 + p * 2) +
          v * (0.045 + 0.035 * Math.sin(u * 6 + p + t * 0.35)) * twist;
        if (composition === 'veil') {
          x = b * W;
          y = a * H;
        } else if (composition === 'plume') {
          const cx = a * W - W / 2;
          const cy = b * H - H / 2;
          const th = -0.6;
          x = W / 2 + cx * Math.cos(th) - cy * Math.sin(th);
          y = H / 2 + cx * Math.sin(th) + cy * Math.cos(th);
        } else {
          x = a * W;
          y = b * H;
        }
      }
      out[0] = x;
      out[1] = y;
    }

    function build(withIntro: boolean) {
      const rect = wrap!.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2) * Math.min(1, Math.max(0.25, quality));
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);

      N = Math.min(16000, Math.max(1200, Math.round(((W * H) / 200) * particles * Math.min(1, Math.max(0.25, quality)))));
      sheet = new Uint8Array(N);
      U = new Float32Array(N);
      V = new Float32Array(N);
      R = new Float32Array(N);
      BX = new Float32Array(N);
      BY = new Float32Array(N);
      DX = new Float32Array(N);
      DY = new Float32Array(N);
      VX = new Float32Array(N);
      VY = new Float32Array(N);

      for (let i = 0; i < N; i++) {
        sheet[i] = Math.floor(rand() * layers);
        U[i] = rand();
        const si = Math.floor(rand() * Math.max(1, strands));
        let v = strands > 1 ? (si / (strands - 1)) * 2 - 1 : 0;
        v += (rand() + rand() + rand() - 1.5) * fuzz * (0.4 + 0.8 * Math.abs(v));
        V[i] = v;
        R[i] = rand();
        if (withIntro) {
          const ang = rand() * TAU;
          const d = 40 + rand() * 240;
          DX[i] = Math.cos(ang) * d;
          DY[i] = Math.sin(ang) * d;
        }
      }
      let acc = 0;
      bucketEnd.length = 0;
      for (const b of BUCKETS) {
        acc += b.frac;
        bucketEnd.push(Math.round(acc * N));
      }
      bucketEnd[bucketEnd.length - 1] = N;
      intro = withIntro && !still ? 0 : 1;
    }

    function step(dtf: number, t: number) {
      const radius = 120;
      const r2 = radius * radius;
      const damp = Math.pow(0.93, dtf);
      for (let i = 0; i < N; i++) {
        place(sheet[i], U[i], V[i], t);
        const x = out[0];
        const y = out[1];
        BX[i] = x;
        BY[i] = y;
        if (interactive && stir > 0) {
          const ddx = x + DX[i] - pointer.x;
          const ddy = y + DY[i] - pointer.y;
          const d2 = ddx * ddx + ddy * ddy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) + 0.001;
            const f = 1 - d / radius;
            const kick = f * f * stir * 1.6 * dtf * (0.4 + R[i]);
            VX[i] += (ddx / d) * kick;
            VY[i] += (ddy / d) * kick;
          }
        }
        VX[i] += -DX[i] * 0.012 * dtf;
        VY[i] += -DY[i] * 0.012 * dtf;
        VX[i] *= damp;
        VY[i] *= damp;
        DX[i] += VX[i] * dtf;
        DY[i] += VY[i] * dtf;
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      const gs = Math.max(1, grainSize * dpr);
      const ease = intro * intro * (3 - 2 * intro);
      let start = 0;
      for (let b = 0; b < BUCKETS.length; b++) {
        const bucket = BUCKETS[b];
        ctx!.fillStyle = `hsl(${bucket.key === 'accent' ? colors.accent : colors.fg} / ${bucket.alpha * opacity * ease})`;
        for (let i = start; i < bucketEnd[b]; i++) {
          ctx!.fillRect((BX[i] + DX[i]) * dpr, (BY[i] + DY[i]) * dpr, gs, gs);
        }
        start = bucketEnd[b];
      }
    }

    scatterRef.current = (s, ox = W / 2, oy = H / 2) => {
      const g = s * scatterGain;
      if (g <= 0) return;
      for (let i = 0; i < N; i++) {
        let dx = BX[i] - ox;
        let dy = BY[i] - oy;
        const d = Math.hypot(dx, dy);
        if (d < 1) {
          const a = R[i] * TAU;
          dx = Math.cos(a);
          dy = Math.sin(a);
        } else {
          dx /= d;
          dy /= d;
        }
        const m = g * (6 + R[i] * 10);
        VX[i] += dx * m;
        VY[i] += dy * m;
      }
      if (still) {
        step(0, time);
        draw();
      }
    };

    build(true);
    step(0, time);
    draw();

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      intro = Math.min(1, intro + dt / 1.8);
      step(Math.min(2, Math.max(0.5, dt * 60)), time);
      draw();
      raf = requestAnimationFrame(frame);
    };
    if (!still) raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(() => {
      build(false);
      step(0, time);
      draw();
    });
    ro.observe(wrap);

    const mo = new MutationObserver(() => {
      colors = readColors();
      if (still) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      scatterRef.current(0.7, p.x, p.y);
    };
    if (interactive) {
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerdown', onDown);
      document.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      scatterRef.current = () => {};
    };
  }, [composition, seed, particles, strands, grainSize, fuzz, opacity, interactive, stir, scatterGain, paused, quality]);

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', overflow: 'hidden', ...style }}>
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }}>{children}</div>
    </div>
  );
});
