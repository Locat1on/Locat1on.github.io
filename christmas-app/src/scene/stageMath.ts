export const TAU = Math.PI * 2

export function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v))
}

export function clamp01(v: number): number {
  return clamp(v, 0, 1)
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p
}

export function progressRange(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0
  return clamp01((t - start) / (end - start))
}

export function easeOutCubic(p: number): number {
  const u = 1 - clamp01(p)
  return 1 - u * u * u
}

export function easeInOutCubic(p: number): number {
  const x = clamp01(p)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export function easeOutBack(p: number): number {
  const x = clamp01(p)
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

export interface Vec2 {
  x: number
  y: number
}

export function quadBezier(p0: Vec2, p1: Vec2, p2: Vec2, t: number): Vec2 {
  const u = 1 - t
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  }
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type HotspotId = 'star' | 'bell' | 'gift' | 'key' | 'doubleStar' | 'moon'

export interface StageLayout {
  w: number
  h: number
  landscape: boolean
  s: number
  bx: number
  by: number
  baseBottomY: number
  domeTopY: number
  domeLeftX: number
  domeRightX: number
  boxLeftX: number
  boxRightX: number
  starX: number
  starY: number
  rootX: number
  rootY: number
  bellX: number
  bellY: number
  giftX: number
  giftY: number
  keyX: number
  keyY: number
  moonX: number
  moonY: number
  moonR: number
  doubleStarX: number
  doubleStarY: number
  blessingCenterX: number
  blessingCenterY: number
  blessingMaxWidth: number
  horizonY: number
}

export const LOCAL = {
  cx: 180,
  domeTop: 22,
  domeLeft: 30,
  domeRight: 330,
  domeBottom: 366,
  baseBottom: 452,
  visualCenterX: 197,
  starX: 226,
  starY: 90,
  treeBaseY: 358,
  girlX: 42,
  girlY: 112,
  girlW: 127.2,
  girlH: 244,
  bellX: 260,
  bellY: 228,
  giftX: 176,
  giftY: 350,
  keyX: 363,
  keyY: 414,
} as const

export const DOME_PATH =
  'M 30 366 L 30 178 C 30 72 92 22 180 22 C 268 22 330 72 330 178 L 330 366 Z'

export function computeLayout(w: number, h: number): StageLayout {
  const landscape = w > h * 1.08
  const s = landscape
    ? Math.min((w * 0.42) / 366, (h * 0.54) / 428)
    : Math.min((w * 0.9) / 366, (h * 0.55) / 428)
  const baseBottomY = landscape ? h * 0.81 : h * 0.78
  const by = baseBottomY - LOCAL.baseBottom * s
  const bx = w * 0.5 - LOCAL.visualCenterX * s
  const domeTopY = by + LOCAL.domeTop * s
  const domeLeftX = bx + LOCAL.domeLeft * s
  const domeRightX = bx + LOCAL.domeRight * s
  const boxLeftX = bx + 18 * s
  const boxRightX = bx + 384 * s
  const moonR = Math.max(11, Math.min(26, w * 0.047))
  const moonX = landscape ? Math.max(34, w * 0.055) : Math.max(30, w * 0.14)
  const moonY = landscape ? Math.max(36, h * 0.14) : Math.max(42, h * 0.09)
  const doubleStarX = moonX + moonR * 2 + 12
  const doubleStarY = moonY - 8

  const toScreenX = (lx: number) => bx + lx * s
  const toScreenY = (ly: number) => by + ly * s

  const horizonY = baseBottomY - 150 * s

  const blessingCenterX = landscape ? Math.max(24, boxLeftX * 0.5) : w * 0.5
  const blessingMaxWidth = landscape
    ? Math.max(150, boxLeftX - 64)
    : Math.min(w * 0.86, 520)
  const blessingCenterY = landscape
    ? Math.max(moonY + 58, (domeTopY + baseBottomY) * 0.5 - 30)
    : Math.min(h * 0.132, domeTopY - (h < 650 ? 44 : 52))

  return {
    w,
    h,
    landscape,
    s,
    bx,
    by,
    baseBottomY,
    domeTopY,
    domeLeftX,
    domeRightX,
    boxLeftX,
    boxRightX,
    starX: toScreenX(LOCAL.starX),
    starY: toScreenY(LOCAL.starY),
    rootX: toScreenX(LOCAL.starX),
    rootY: toScreenY(358),
    bellX: toScreenX(LOCAL.bellX),
    bellY: toScreenY(LOCAL.bellY),
    giftX: toScreenX(LOCAL.giftX),
    giftY: toScreenY(LOCAL.giftY),
    keyX: toScreenX(LOCAL.keyX),
    keyY: toScreenY(LOCAL.keyY),
    moonX,
    moonY,
    moonR,
    doubleStarX,
    doubleStarY,
    blessingCenterX,
    blessingCenterY,
    blessingMaxWidth,
    horizonY,
  }
}

/* ---------------- Tree geometry (local coords) ---------------- */

export interface HelixSeg {
  d: string
  front: boolean
}

export interface BulbSpec {
  x: number
  y: number
  u: number
  front: boolean
  warm: string
}

function helixPoint(u: number): { x: number; y: number; front: boolean } {
  const turns = 3.35
  const theta = u * TAU * turns - 0.8
  const rx = lerp(63, 12, u)
  const x = LOCAL.starX + Math.sin(theta) * rx
  const y = 338 - u * 226 + Math.cos(theta) * rx * 0.09
  return { x, y, front: Math.cos(theta) >= 0 }
}

export const HELIX_SEGMENTS: HelixSeg[] = (() => {
  const segs: HelixSeg[] = []
  const steps = 260
  let currentFront: boolean | null = null
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const pt = helixPoint(u)
    if (pt.front !== currentFront) {
      if (d) segs.push({ d, front: currentFront ?? true })
      d = `M ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`
      currentFront = pt.front
    } else {
      d += ` L ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`
    }
  }
  if (d) segs.push({ d, front: currentFront ?? true })
  return segs
})()

export const HELIX_PATH_FULL: string = (() => {
  let d = ''
  for (let i = 0; i <= 220; i++) {
    const p = helixPoint(i / 220)
    d += `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)} `
  }
  return d
})()

export const BULBS: BulbSpec[] = (() => {
  const colors = ['#FFD998', '#FFE7B8', '#F7C777', '#FFE2A6']
  const list: BulbSpec[] = []
  const count = 40
  for (let i = 0; i < count; i++) {
    const u = 0.03 + (i / (count - 1)) * 0.94
    const p = helixPoint(u)
    list.push({ x: p.x, y: p.y, u, front: p.front, warm: colors[i % colors.length] })
  }
  return list
})()

export function sparkPosition(u: number): { x: number; y: number } {
  const p = helixPoint(clamp01(u))
  return { x: p.x, y: p.y }
}

export interface TierSpec {
  d: string
  snowD: string
  shadeD: string
}

function makeTier(topY: number, bottomY: number, halfW: number): TierSpec {
  const cx = LOCAL.starX
  const left = cx - halfW
  const right = cx + halfW
  const midY = lerp(topY, bottomY, 0.62)
  const d = `M ${cx} ${topY}
    C ${cx - halfW * 0.16} ${lerp(topY, midY, 0.5)} ${left + halfW * 0.22} ${midY - 4} ${left + halfW * 0.12} ${bottomY - 14}
    Q ${cx - halfW * 0.42} ${bottomY - 6} ${cx - halfW * 0.26} ${bottomY - 10}
    Q ${cx - halfW * 0.1} ${bottomY + 1} ${cx} ${bottomY - 8}
    Q ${cx + halfW * 0.14} ${bottomY + 1} ${cx + halfW * 0.3} ${bottomY - 10}
    Q ${cx + halfW * 0.48} ${bottomY - 5} ${right - halfW * 0.1} ${bottomY - 14}
    C ${right - halfW * 0.22} ${midY - 4} ${cx + halfW * 0.16} ${lerp(topY, midY, 0.5)} ${cx} ${topY} Z`
  const sL = left + halfW * 0.3
  const sR = right - halfW * 0.3
  const sY = lerp(topY, bottomY, 0.54)
  const snowD = `M ${cx} ${topY + 2}
    C ${cx - halfW * 0.12} ${lerp(topY, sY, 0.5)} ${sL - halfW * 0.08} ${sY - 14} ${sL} ${sY}
    Q ${cx - halfW * 0.24} ${sY - 7} ${cx - halfW * 0.14} ${sY + 3}
    Q ${cx - halfW * 0.02} ${sY - 8} ${cx + halfW * 0.12} ${sY + 2}
    Q ${cx + halfW * 0.24} ${sY - 6} ${sR} ${sY - 2}
    C ${sR + halfW * 0.06} ${sY - 16} ${cx + halfW * 0.12} ${lerp(topY, sY, 0.5)} ${cx} ${topY + 2} Z`
  const shadeD = `M ${cx} ${topY + 4} L ${right - halfW * 0.1} ${bottomY - 14} Q ${cx + halfW * 0.45} ${bottomY - 6} ${cx + halfW * 0.28} ${bottomY - 11} Q ${cx + halfW * 0.12} ${bottomY - 4} ${cx} ${bottomY - 9} Z`
  return { d, snowD, shadeD }
}

export const TREE_TIERS: TierSpec[] = [
  makeTier(236, 356, 63),
  makeTier(192, 290, 54),
  makeTier(148, 230, 43),
  makeTier(108, 172, 30),
]

export interface BaubleSpec {
  x: number
  y: number
  r: number
  color: string
}

export const STATIC_BAUBLES: BaubleSpec[] = [
  { x: 198, y: 316, r: 5.2, color: '#A9D6ED' },
  { x: 246, y: 312, r: 5.6, color: '#E5C58D' },
  { x: 216, y: 338, r: 4.8, color: '#D9E8F5' },
  { x: 190, y: 276, r: 4.6, color: '#E5C58D' },
  { x: 256, y: 272, r: 4.8, color: '#A9D6ED' },
  { x: 230, y: 258, r: 4.4, color: '#F3F7FA' },
  { x: 208, y: 218, r: 4.1, color: '#E5C58D' },
  { x: 242, y: 214, r: 4.0, color: '#A9D6ED' },
  { x: 224, y: 164, r: 3.6, color: '#E5C58D' },
]

export const WISH_SLOTS: Vec2[] = [
  { x: 210, y: 322 },
  { x: 238, y: 322 },
  { x: 204, y: 294 },
  { x: 248, y: 292 },
  { x: 224, y: 280 },
  { x: 212, y: 248 },
  { x: 238, y: 246 },
  { x: 216, y: 206 },
  { x: 234, y: 202 },
  { x: 225, y: 180 },
]

export const WISH_BAUBLE_COLORS = ['#E5C58D', '#A9D6ED', '#F3F7FA', '#FFD998', '#C9A2FF', '#9AD7C4']

export const STAR_OUTER_POINTS = (() => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 21 : 8.8
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`)
  }
  return pts.join(' ')
})()

export interface SkyStar {
  nx: number
  ny: number
  r: number
  phase: number
}

export const SKY_STARS: SkyStar[] = (() => {
  const rand = mulberry32(1225)
  const stars: SkyStar[] = []
  for (let i = 0; i < 74; i++) {
    stars.push({
      nx: rand(),
      ny: rand() * 0.5,
      r: 0.6 + rand() * 1.15,
      phase: rand() * TAU,
    })
  }
  return stars
})()
