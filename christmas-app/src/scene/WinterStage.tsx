import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import girlImg from '../assets/elsa-figure-d2.webp'
import valley from '../assets/winter-valley.webp'
import type { ShowStage, HungWish } from '@/data/types'
import type { SiteConfig } from '@/data/types'
import {
  BULBS,
  DOME_PATH,
  HELIX_SEGMENTS,
  LOCAL,
  SKY_STARS,
  STAR_OUTER_POINTS,
  STATIC_BAUBLES,
  TREE_TIERS,
  WISH_BAUBLE_COLORS,
  WISH_SLOTS,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  progressRange,
  quadBezier,
  sparkPosition,
} from './stageMath'
import type { HotspotId, StageLayout } from './stageMath'

export interface VisualParams {
  stage: ShowStage
  dawn: boolean
  reducedMotion: boolean
  paused: boolean
  camScale: number
  pullX: number
  ribbonOffP: number
  lidLiftP: number
  boxDropP: number
  riseP: number
  warmWashP: number
  warmContractP: number
  emberLevel: number
  t: number
  keyAngle: number
  turntableOffset: number
  turntableAngle: number
  wishDustP: number
  newWishIndex: number
  giftShakeKey: number
  giftLidP: number
  doubleStarP: number
  baseDateLitP: number
  nickP: number
  mainBlessingP: number
  doubleTextP: number
  sweepManualP: number
  farLightFallback: number
}

interface WinterStageProps {
  layout: StageLayout
  visual: VisualParams
  config: SiteConfig
  wishes: HungWish[]
  hotspotsEnabled: boolean
  hintTarget: HotspotId | null
  giftButtonRef?: React.RefObject<HTMLButtonElement | null>
  onGiftPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onGiftClick: () => void
  onHotspot: (id: HotspotId) => void
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number, spikes = 5): string {
  const pts: string[] = []
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = -Math.PI / 2 + (i * Math.PI) / spikes
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`)
  }
  return pts.join(' ')
}

function SnowflakeGlyph({ x, y, r, stroke }: { x: number; y: number; r: number; stroke: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`} stroke={stroke} strokeWidth="1" strokeLinecap="round" fill="none">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path key={deg} d="M0 0 V-10 M-2.4 -8 L0 -5.6 L2.4 -8" transform={`rotate(${deg})`} />
      ))}
    </g>
  )
}

export function WinterStage({
  layout,
  visual,
  config,
  wishes,
  hotspotsEnabled,
  hintTarget,
  giftButtonRef,
  onGiftPointerDown,
  onGiftPointerMove,
  onGiftPointerUp,
  onGiftClick,
  onHotspot,
}: WinterStageProps) {
  const { w, h, s, bx, by } = layout
  const {
    stage,
    dawn,
    reducedMotion,
    paused,
    camScale: rawCamScale,
    pullX,
    ribbonOffP,
    lidLiftP,
    boxDropP,
    riseP,
    warmWashP,
    warmContractP,
    emberLevel,
    t,
    keyAngle,
  } = visual
  const camScale = reducedMotion ? 1 : rawCamScale

  const inGiftAct = stage === 'gift' || stage === 'unwrapping'
  const litAfterShow = stage === 'explore' || stage === 'doubleStar'
  const lightingP = stage === 'lighting' ? t / (reducedMotion ? 1.05 : 6) : litAfterShow ? 1 : 0

  const swirlP = reducedMotion ? 0 : progressRange(t, 0, 1.6)
  const starLitP = litAfterShow ? 1 : reducedMotion ? progressRange(t, 0, 0.5) : progressRange(t, 1.5, 2.5)
  const sweepP = reducedMotion
    ? -1
    : visual.sweepManualP >= 0
      ? visual.sweepManualP
      : progressRange(t, 1.5, 2.5)
  const amberP = litAfterShow ? 1 : reducedMotion ? progressRange(t, 0, 0.5) : progressRange(t, 2.5, 3.5)
  const auroraP = litAfterShow ? 1 : reducedMotion ? progressRange(t, 0.45, 1.0) : progressRange(t, 4.5, 5.7)
  const castleLitP = litAfterShow
    ? 1
    : Math.max(
        visual.farLightFallback,
        reducedMotion ? progressRange(t, 0.45, 1.0) : progressRange(t, 4.2, 4.5),
      )
  const bulbGlobalP = reducedMotion ? progressRange(t, 0, 0.5) : -1

  // Local → screen helper for inner box positions (excluding local rise offset)
  const toScreenX = (lx: number) => bx + lx * s
  const toScreenY = (ly: number) => by + ly * s

  const pullRatio = clamp01(Math.abs(pullX) / Math.max(80, w * 0.22))
  const bowScale = 1 - pullRatio * 0.42

  // Gift box placement & scale (screen space via local gift group)
  const giftScale = layout.landscape ? Math.min(1.15, layout.s * 1.12) : Math.min(1.32, layout.s * 1.2)
  const giftCenterY = layout.baseBottomY - 102 * giftScale
  const gs = giftScale

  // Crystal music box rise transform during unseal
  const riseOffsetY = (1 - easeOutCubic(riseP)) * 128
  const riseOpacity = stage === 'unwrapping' ? clamp01(riseP * 2.4) : 1

  // Key apparent rotation around horizontal shaft
  const keyScaleX = Math.max(0.18, Math.abs(Math.cos(keyAngle))) * (Math.cos(keyAngle) >= 0 ? 1 : -1)

  // Climbing spark position in local coords then screen coords
  const climbU = progressRange(t, 0.5, 1.5)
  const climbLocal = sparkPosition(climbU)
  const climbX = toScreenX(climbLocal.x)
  const climbY = toScreenY(climbLocal.y)
  const showClimbSpark = stage === 'lighting' && t >= 0.5 && t <= 1.58

  // Window positions in the original square painting, in thousandths.
  const valleyWidth = Math.max(w, h * 0.79)
  const valleyLeft = (w - valleyWidth) / 2
  const outwardTargets = [[302, 630], [335, 627], [510, 642], [563, 639], [609, 634], [643, 638], [777, 597], [811, 590]]
    .map(([x, y]) => ({ x: valleyLeft + x * valleyWidth / 1000, y: y * h / 1000 }))
    .filter(({ x }) => x > 0 && x < w)

  // Star dust from tree-top star to newly added wish bauble
  const dustTarget = wishes.length > 0 && visual.newWishIndex >= 0 && visual.newWishIndex < WISH_SLOTS.length
    ? WISH_SLOTS[visual.newWishIndex]
    : null

  const horizon = layout.horizonY

  const hotspotStyle = (x: number, y: number, size = 48): CSSProperties => ({
    position: 'fixed',
    left: x - size / 2,
    top: y - size / 2,
    width: size,
    height: size,
  })

  const renderHotspot = (id: HotspotId, x: number, y: number, label: string, size = 48) => (
    <button
      key={id}
      type="button"
      data-hotspot={id}
      aria-label={label}
      onClick={() => onHotspot(id)}
      style={hotspotStyle(x, y, Math.max(44, size))}
      className="group z-30 rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101D38]"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-1 rounded-full border transition-colors duration-300 ${
          hintTarget === id
            ? 'border-[#FFD998]/80 animate-hint-pulse'
            : 'border-transparent group-hover:border-[#E5C58D]/40 group-focus-visible:border-transparent'
        }`}
      />
    </button>
  )


  return (
    <>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width={w}
        height={h}
        className="fixed inset-0 z-10 block"
        aria-hidden={inGiftAct ? undefined : true}
        role={inGiftAct ? 'img' : undefined}
        aria-label={inGiftAct ? '深蓝色丝带礼盒静静放在雪夜里' : undefined}
      >
        <defs>
          <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091428" />
            <stop offset="42%" stopColor="#101D38" />
            <stop offset="78%" stopColor="#234269" />
            <stop offset="100%" stopColor="#3E628F" />
          </linearGradient>
          <linearGradient id="sky-dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2D52" />
            <stop offset="45%" stopColor="#47547E" />
            <stop offset="80%" stopColor="#C58F86" />
            <stop offset="100%" stopColor="#F4CFA2" />
          </linearGradient>
          <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DCEFFB" stopOpacity="0.42" />
            <stop offset="45%" stopColor="#A9D6ED" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#A9D6ED" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="night-shade" x2="0" y2="1">
            <stop stopColor="#050b23" stopOpacity=".06" />
            <stop offset=".64" stopColor="#090f2b" stopOpacity=".36" />
            <stop offset="1" stopColor="#050d22" stopOpacity=".82" />
          </linearGradient>
          <linearGradient id="pine" x2=".85" y2=".45">
            <stop stopColor="#537f86" />
            <stop offset=".5" stopColor="#144548" />
            <stop offset="1" stopColor="#061e2e" />
          </linearGradient>
          <linearGradient id="frost" x2=".25" y2="1">
            <stop stopColor="#e4f1ff" />
            <stop offset=".7" stopColor="#97afcb" />
            <stop offset="1" stopColor="#587593" />
          </linearGradient>
          <linearGradient id="ribbon-light" x2="0" y2="1">
            <stop stopColor="#807ce3" stopOpacity="0" />
            <stop offset=".8" stopColor="#64eacc" stopOpacity=".64" />
            <stop offset="1" stopColor="#88cfff" stopOpacity="0" />
          </linearGradient>
          <filter id="atmosphere" x="-60%" y="-100%" width="220%" height="300%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <radialGradient id="shadow">
            <stop stopColor="#02091c" />
            <stop offset="1" stopColor="#030819" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="base-enamel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0B1730" />
            <stop offset="22%" stopColor="#1B335A" />
            <stop offset="50%" stopColor="#122341" />
            <stop offset="78%" stopColor="#1A3157" />
            <stop offset="100%" stopColor="#091329" />
          </linearGradient>
          <linearGradient id="gold-band">
            <stop stopColor="#775338" />
            <stop offset=".17" stopColor="#ffefcb" />
            <stop offset=".32" stopColor="#b98b53" />
            <stop offset=".55" stopColor="#826034" />
            <stop offset=".84" stopColor="#ffe3a5" />
            <stop offset="1" stopColor="#936438" />
          </linearGradient>
          <linearGradient id="brass-key" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7E3B4" />
            <stop offset="55%" stopColor="#D3AE68" />
            <stop offset="100%" stopColor="#8F6A2F" />
          </linearGradient>
          <linearGradient id="glass-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D6EEFF" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#A9D6ED" stopOpacity="0.04" />
            <stop offset="65%" stopColor="#101D38" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#BFE6FF" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="dome-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF4DC" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="inner-backdrop" cx="50%" cy="46%" r="56%">
            <stop offset="0%" stopColor="#0A1730" stopOpacity="0.66" />
            <stop offset="70%" stopColor="#0D1E3B" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0D1E3B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="root-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE6B5" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#FFD998" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#F2A65A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="amber-sheen" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD998" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#F2B969" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#F2B969" stopOpacity="0" />
          </radialGradient>
          <filter id="date-glow" x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="star-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.92" />
            <stop offset="23%" stopColor="#ffcd77" stopOpacity=".37" />
            <stop offset="58%" stopColor="#ffae50" stopOpacity=".095" />
            <stop offset="100%" stopColor="#ff9142" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="warm-seam" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF3D1" stopOpacity="1" />
            <stop offset="45%" stopColor="#FFD998" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E5A95B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gift-blue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0F2040" />
            <stop offset="28%" stopColor="#1A355F" />
            <stop offset="68%" stopColor="#152C53" />
            <stop offset="100%" stopColor="#0C1A34" />
          </linearGradient>
          <linearGradient id="gift-lid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#244673" />
            <stop offset="100%" stopColor="#18325B" />
          </linearGradient>
          <linearGradient id="velvet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6B2943" />
            <stop offset="50%" stopColor="#bd5a76" />
            <stop offset="100%" stopColor="#6B2943" />
          </linearGradient>
          <clipPath id="dome-clip">
            <path d={DOME_PATH} />
          </clipPath>
          <linearGradient id="moon-glass" x2=".8" y2="1">
            <stop stopColor="#fff" stopOpacity=".75" />
            <stop offset=".4" stopColor="#cedfff" stopOpacity=".12" />
            <stop offset="1" stopColor="#e4f8ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sky & moon */}
        <rect x={-w} y={-h} width={w * 3} height={h * 3} fill="url(#sky-night)" />
        <image href={valley} x={valleyLeft} width={valleyWidth} height={h} preserveAspectRatio="none" />
        <rect width={w} height={h} fill="url(#night-shade)" />
        <rect
          x={-w}
          y={-h}
          width={w * 3}
          height={h * 3}
          fill="url(#sky-dawn)"
          style={{ opacity: dawn ? 0.48 : 0, transition: 'opacity 1.2s ease' }}
        />

        <g>
          {SKY_STARS.map((st, i) => {
            const sx = st.nx * w
            const sy = st.ny * Math.min(h, horizon + 40)
            const twinkle = 0.45 + 0.4 * Math.sin(st.phase + t * 1.4)
            return (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={st.r}
                fill="#EAF4FF"
                opacity={dawn ? 0.15 : twinkle}
              />
            )
          })}
        </g>

        <g transform={`translate(${layout.moonX} ${layout.moonY}) scale(${layout.moonR / 20})`}>
          <circle r="118" fill="url(#moon-halo)" opacity=".48" />
          <circle r="44" fill="url(#moon-halo)" opacity=".7" />
          {dawn ? <circle r="19" fill="#fff2d3" /> : (
            <path d="M -4 -19.6 A 20 20 0 1 0 19.6 4 A 18 18 0 0 1 -4 -19.6 Z"
              fill="#fff9eb" style={{ filter: 'drop-shadow(0 0 3px #c1dcff)' }} />
          )}
        </g>

        {/* Double star rising arcs & final merged emblem */}
        {visual.doubleStarP > 0 ? (
          <g>
            {visual.doubleStarP < 0.88 ? (
              <>
                {[0, 1].map((idx) => {
                  const u = easeInOutCubic(progressRange(visual.doubleStarP, 0.16 + idx * 0.06, 0.88))
                  const p0 = { x: layout.giftX, y: layout.giftY - 8 * s }
                  const p1 =
                    idx === 0
                      ? { x: layout.giftX - 70 * s, y: layout.giftY - h * 0.3 }
                      : { x: layout.giftX + 84 * s, y: layout.giftY - h * 0.34 }
                  const p2 = { x: layout.doubleStarX + (idx === 0 ? -6 : 6), y: layout.doubleStarY }
                  const pos = quadBezier(p0, p1, p2, u)
                  const tail = quadBezier(p0, p1, p2, Math.max(0, u - 0.08))
                  return (
                    <g key={idx}>
                      <line x1={tail.x} y1={tail.y} x2={pos.x} y2={pos.y} stroke="#FFD998" strokeWidth={2.2 * s} strokeLinecap="round" opacity={0.55} />
                      <circle cx={pos.x} cy={pos.y} r={16 * s} fill="url(#star-halo)" />
                      <polygon points={starPoints(pos.x, pos.y, 8.5 * s, 3 * s, 4)} fill="#FFF3D4" />
                    </g>
                  )
                })}
              </>
            ) : null}
            {(() => {
              const mp = progressRange(visual.doubleStarP, 0.8, 1)
              if (mp <= 0) return null
              const scale = 0.6 + easeOutCubic(mp) * 0.4
              return (
                <g
                  transform={`translate(${layout.doubleStarX} ${layout.doubleStarY}) scale(${scale})`}
                  opacity={mp}
                >
                  <circle cx={0} cy={0} r={38} fill="url(#star-halo)" />
                  <polygon points={starPoints(-5, 1, 12, 3.8, 4)} fill="#FFE6B0" />
                  <polygon points={starPoints(5, -2, 13, 4.2, 4)} fill="#FFF7E3" opacity={0.92} />
                  <circle cx={0} cy={0} r={2.4} fill="#FFFFFF" />
                </g>
              )
            })()}
          </g>
        ) : null}

        {auroraP > 0 && !dawn && (
          <g opacity={auroraP * .48} className={reducedMotion ? undefined : "animate-aurora-drift"}>
            <path transform={`scale(${w / 400} ${h / 800})`}
              d="M -30 80 Q 60 225 212 138 T 440 54 L 440 210 C 291 156 120 384 -30 232 Z"
              fill="url(#ribbon-light)" filter="url(#atmosphere)" />
          </g>
        )}
        {outwardTargets.map(({x,y}, i) => (
          <g key={i} opacity={reducedMotion || litAfterShow ? castleLitP : progressRange(t, 4 + i * .06, 4.24 + i * .06)}>
            <ellipse cx={x} cy={y} rx={23} ry={12} fill="url(#star-halo)" opacity=".68" />
            <circle cx={x} cy={y} r="1.2" fill="#fff1c0" />
          </g>
        ))}


        {/* Crystal music box (camera push-in pivots above base bottom so full base stays visible) */}
        {!inGiftAct || riseP > 0 ? (
          <g
            transform={`translate(${w / 2} ${layout.baseBottomY}) scale(${camScale}) translate(${-w / 2} ${-layout.baseBottomY})`}
            opacity={riseOpacity}
          >
            <g transform={`translate(${bx} ${by + riseOffsetY * s}) scale(${s})`}>
              {/* Base shadow & reflection on snow terrace */}
              <ellipse cx={182} cy={454} rx={220} ry={26} fill="url(#shadow)" />
              <ellipse cx={222} cy={468} rx={125} ry={24} fill="url(#amber-sheen)" opacity={lightingP * .48} />

              {/* Inner back sky shadow for clean dark backdrop behind face */}
              <ellipse cx={176} cy={218} rx={142} ry={154} fill="url(#inner-backdrop)" />

              {/* Inner turntable top */}
              <ellipse cx={180} cy={364} rx={147} ry={17} fill="#28476E" stroke="url(#gold-band)" strokeWidth={2.6} />
              <ellipse cx={180} cy={361} rx={140} ry={13} fill="#D7E9F6" opacity={0.82} />

              {/* Back half of light string & bulbs (occluded by branches) */}
              {HELIX_SEGMENTS.filter((seg) => !seg.front).map((seg, i) => (
                <path
                  key={`bw-${i}`}
                  d={seg.d}
                  fill="none"
                  stroke="#5E7FA6"
                  strokeWidth={1.1}
                  opacity={0.5}
                />
              ))}
              {BULBS.filter((b) => !b.front).map((b, i) => {
                const lit = bulbGlobalP >= 0 ? bulbGlobalP : litAfterShow ? 1 : progressRange(t, 0.5 + b.u, 0.54 + b.u)
                return (
                  <circle
                    key={`bb-${i}`}
                    cx={b.x}
                    cy={b.y}
                    r={2.1}
                    fill={lit > 0.05 ? b.warm : '#7E9CC0'}
                    opacity={lit > 0.05 ? 0.45 + lit * 0.45 : 0.5}
                  />
                )
              })}

              {/* Girl + contact shadow */}
              <g transform={`translate(${visual.turntableOffset * 0.6} 0)`}>
                <ellipse cx={114} cy={356} rx={44} ry={6.2} fill="#27466B" opacity={0.5} />
                <image
                  href={girlImg}
                  x={LOCAL.girlX}
                  y={LOCAL.girlY}
                  width={LOCAL.girlW}
                  height={LOCAL.girlH}
                />
                <ellipse cx={206} cy={354} rx={79} ry={9} fill="url(#amber-sheen)" opacity={amberP * .7} />
              </g>

              {/* Tree group */}
              <g
                transform={`rotate(${visual.turntableAngle} ${LOCAL.starX} 358) translate(${visual.turntableOffset} 0)`}
              >
                <rect x={221} y={344} width={10} height={14} rx={2} fill="#4B3527" />
                {/* Root ember behind branches so warm light radiates from within */}
                <ellipse
                  cx={LOCAL.starX}
                  cy={354}
                  rx={lerp(20, 56, emberLevel)}
                  ry={lerp(5, 11, emberLevel)}
                  fill="url(#amber-sheen)"
                  opacity={0.45 + emberLevel * 0.5}
                  style={{ mixBlendMode: 'screen' }}
                />
                <circle
                  cx={LOCAL.starX}
                  cy={342}
                  r={lerp(24, 48, emberLevel)}
                  fill="url(#root-glow)"
                  opacity={0.28 + emberLevel * 0.55}
                  style={{ mixBlendMode: 'screen' }}
                />
                {TREE_TIERS.map((tier, i) => (
                  <g key={`tier-${i}`}>
                    <path d={tier.d} fill="url(#pine)" />
                    <path d={tier.shadeD} fill="#06172a" opacity=".32" />
                    <path d={tier.snowD} fill="url(#frost)" />
                    <path d={tier.snowD} fill="url(#amber-sheen)" opacity={starLitP * .8} />
                  </g>
                ))}

                {/* Front half of light string & bulbs */}
                {HELIX_SEGMENTS.filter((seg) => seg.front).map((seg, i) => (
                  <path
                    key={`fw-${i}`}
                    d={seg.d}
                    fill="none"
                    stroke={starLitP > 0.05 ? '#C9A868' : '#7E9CC0'}
                    strokeWidth={1.15}
                    opacity={0.62}
                  />
                ))}

                {STATIC_BAUBLES.map((b, i) => (
                  <g key={`sb-${i}`}>
                    <circle cx={b.x} cy={b.y} r={b.r} fill={b.color} opacity={0.42} />
                    <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.32} r={b.r * 0.28} fill="#FFFFFF" opacity={0.85} />
                  </g>
                ))}

                {wishes.map((wish, i) => {
                  const slot = WISH_SLOTS[i % WISH_SLOTS.length]
                  const isNew = i === visual.newWishIndex
                  const appear = isNew && visual.wishDustP < 1 ? 0.25 + visual.wishDustP * 0.75 : 1
                  const color = WISH_BAUBLE_COLORS[(wish.colorIndex ?? i) % WISH_BAUBLE_COLORS.length]
                  return (
                    <g key={wish.id} transform={`translate(${slot.x} ${slot.y}) scale(${appear})`} opacity={appear}>
                      <circle cx={0} cy={0} r={5.6} fill={color} stroke="#FFF3D4" strokeWidth={0.8} />
                      <circle cx={-1.6} cy={-1.8} r={1.5} fill="#FFFFFF" opacity={0.9} />
                      <rect x={-2} y={-7} width={4} height={2} rx={0.6} fill="#E5C58D" />
                    </g>
                  )
                })}

                {/* Bulbs */}
                {BULBS.filter((b) => b.front).map((b, i) => {
                  const lit = bulbGlobalP >= 0 ? bulbGlobalP : litAfterShow ? 1 : progressRange(t, 0.5 + b.u, 0.54 + b.u)
                  return (
                    <g key={`fb-${i}`}>
                      {lit > 0.02 && <circle cx={b.x} cy={b.y} r={18} fill="url(#star-halo)" opacity={lit * .85} />}
                      <circle
                        cx={b.x}
                        cy={b.y}
                        r={2.5}
                        fill={lit > 0.02 ? b.warm : '#91B0D1'}
                        opacity={lit > 0.02 ? 0.3 + lit * 0.7 : 0.62}
                      />
                    </g>
                  )
                })}

                {/* Tree-top star: silver outline before lit, inner-out glow after */}
                <circle
                  cx={LOCAL.starX}
                  cy={LOCAL.starY}
                  r={lerp(18, 62, starLitP)}
                  fill="url(#star-halo)"
                  opacity={starLitP}
                />
                <g transform={`translate(${LOCAL.starX} ${LOCAL.starY})`}>
                  <polygon
                    points={STAR_OUTER_POINTS}
                    fill={starLitP > 0.01 ? `rgba(255, 224, 166, ${0.15 + starLitP * 0.85})` : 'rgba(190, 214, 238, 0.08)'}
                    stroke={starLitP > 0.5 ? '#FFF5DC' : '#CBD9EA'}
                    strokeWidth={starLitP > 0.5 ? 1.4 : 1.7}
                    strokeLinejoin="round"
                  />
                  {starLitP > 0.02 ? (
                    <polygon points={starPoints(0, 0, 16, 3, 5)} fill="#fffcec" opacity={starLitP} />
                  ) : null}
                </g>

              </g>

              {/* Wish star-dust falling from star onto new bauble */}
              {dustTarget && visual.wishDustP > 0 && visual.wishDustP < 1 ? (
                <g>
                  {Array.from({ length: 14 }).map((_, i) => {
                    const u = progressRange(visual.wishDustP, (i % 5) * 0.05, 0.7 + (i % 5) * 0.05)
                    if (u <= 0 || u >= 1) return null
                    const sx = LOCAL.starX + Math.sin(i * 2.3) * 10
                    const sy = LOCAL.starY + 6
                    const p = quadBezier(
                      { x: sx, y: sy },
                      { x: (sx + dustTarget.x) / 2 + Math.sin(i) * 26, y: (sy + dustTarget.y) / 2 - 24 },
                      dustTarget,
                      u,
                    )
                    return <circle key={i} cx={p.x} cy={p.y} r={1.6} fill="#FFD998" opacity={1 - u * 0.6} />
                  })}
                </g>
              ) : null}

              {/* Golden bell hanging from right branch tip (transform wrapper separate from CSS sway) */}
              <g transform={`translate(${LOCAL.bellX} ${LOCAL.bellY - 14})`}>
                <g
                  className={paused || reducedMotion ? undefined : 'animate-ribbon-sway'}
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
                >
                  <line x1={-7} y1={-6} x2={0} y2={6} stroke="#D8B978" strokeWidth={1.4} />
                  <circle cx={0} cy={5} r={3} fill="none" stroke="#E5C58D" strokeWidth={1.6} />
                  <path d="M -6 6 C -10 12 -11 21 -13 24 L 13 24 C 11 21 10 12 6 6 Q 0 2 -6 6 Z" fill="url(#brass-key)" stroke="#7C5A24" strokeWidth={0.6} />
                  <ellipse cx={0} cy={24} rx={13} ry={3.2} fill="#C89F52" stroke="#F7E3B4" strokeWidth={0.7} />
                  <circle cx={0} cy={27} r={3} fill="#6E4E1D" />
                  <path d="M -8 -1 L 0 4 L 8 -1 L 6 6 L -6 6 Z" fill="#963F60" stroke="#5A2138" strokeWidth={0.6} />
                  <path d="M -7 11 Q -4 9 -2 17" stroke="#FFF6DE" strokeWidth={1.6} fill="none" opacity={0.9} />
                </g>
              </g>

              {/* Small white gift with gold band */}
              <g transform={`translate(${LOCAL.giftX} ${LOCAL.giftY})`}>
                <g
                  key={visual.giftShakeKey}
                  className={visual.giftShakeKey > 0 && !reducedMotion ? 'animate-gift-shake-once' : undefined}
                  style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                >
                <ellipse cx={0} cy={13} rx={19} ry={4.2} fill="#13294A" opacity={0.55} />
                {visual.giftLidP > 0 ? (
                  <circle cx={0} cy={-2} r={38 * clamp01(visual.giftLidP * 2)} fill="url(#star-halo)" opacity={clamp01(visual.giftLidP * 2) * 0.85} />
                ) : visual.giftShakeKey > 0 ? (
                  <circle cx={0} cy={-2} r={30} fill="url(#star-halo)" opacity={0.55} />
                ) : null}
                <rect x={-15} y={-8} width={30} height={21} rx={1.6} fill="#F7F2E7" stroke="#B89B6B" strokeWidth={1} />
                <rect x={-2.4} y={-8} width={4.8} height={21} fill="url(#gold-band)" />
                <rect x={-15} y={1} width={30} height={2.6} fill="#D8B16A" />
                <g
                  transform={`translate(${visual.giftLidP * 21} ${visual.giftLidP * 6}) rotate(${visual.giftLidP * 32})`}
                >
                  <rect x={-17} y={-13} width={34} height={6.5} rx={1.4} fill="#FBF7EE" stroke="#B89B6B" strokeWidth={1} />
                  <rect x={-2.6} y={-13} width={5.2} height={6.5} fill="#E5C58D" />
                  <path d="M 0 -13 C -10 -21 -11 -11 0 -13 C 10 -21 11 -11 0 -13 Z" fill="none" stroke="#E5C58D" strokeWidth={2} />
                </g>
                </g>
              </g>

              {/* Inner dome swirl snow */}
              {swirlP > 0 && swirlP < 1 ? (
                <g clipPath="url(#dome-clip)">
                  {Array.from({ length: 52 }).map((_, i) => {
                    const delay = (i % 13) / 13 * 0.32
                    const u = progressRange(t, delay, 1.05 + delay + (i % 7) * 0.04)
                    if (u <= 0 || u >= 1) return null
                    const angle = i * 2.399 + u * 7.2
                    const rad = (14 + u * 76) * (0.45 + ((i * 7) % 10) / 18)
                    const px = LOCAL.starX + Math.cos(angle) * rad
                    const py = 352 - u * (150 + (i % 9) * 18)
                    const alpha = Math.sin(u * Math.PI) * 0.9
                    return (
                      <circle
                        key={i}
                        cx={px}
                        cy={py}
                        r={1.3 + (i % 3) * 0.7}
                        fill={starLitP > 0.2 ? '#FFE7B8' : '#F3F7FA'}
                        opacity={alpha}
                      />
                    )
                  })}
                </g>
              ) : null}

              {/* Glass dome shell */}
              <path d={DOME_PATH} fill="url(#glass-body)" stroke="#d6efff" strokeOpacity=".46" strokeWidth=".9" />
              <path d="M42 300 L42 163 Q46 44 157 35 Q58 61 55 176 Z" fill="url(#moon-glass)" />
              <path d="M228 39 Q316 65 316 182 Q311 79 228 39" fill="#d8efff" opacity=".48" />
              <path d="M278 68 Q326 115 322 195" stroke="#ffd695" strokeWidth="1.5" opacity={starLitP * .63} fill="none" />
              {sweepP > 0 && sweepP < 1 ? (
                <g clipPath="url(#dome-clip)">
                  <g transform={`translate(${lerp(-120, 420, sweepP)} 0) rotate(24 180 180)`}>
                    <rect x={-40} y={-80} width={74} height={560} fill="url(#dome-sweep)" opacity={Math.sin(sweepP * Math.PI) * 0.55} />
                  </g>
                </g>
              ) : null}

              {/* Warm unseal light contracting into tree root */}
              {warmWashP > 0.01 ? (
                <circle
                  cx={LOCAL.starX}
                  cy={340}
                  r={lerp(42, 320, 1 - warmContractP)}
                  fill="url(#warm-seam)"
                  opacity={warmWashP * 0.85}
                />
              ) : null}

              {/* Dark enamel & champagne gold base */}
              <path
                d="M 24 370 L 336 370 L 340 434 Q 180 452 20 434 Z"
                fill="url(#base-enamel)"
              />
              <ellipse cx={180} cy={370} rx={156} ry={14} fill="url(#gold-band)" />
              <ellipse cx={180} cy={369} rx={149} ry={10.5} fill="#182942" />
              <ellipse cx={226} cy={369} rx={89} ry={7} fill="url(#amber-sheen)" opacity={amberP * .5} />
              <path d="M 21 430 Q 180 448 339 430 L 342 440 Q 180 459 18 440 Z" fill="url(#gold-band)" />
              <rect x={12} y={440} width={336} height={12} rx={4} fill="#0E1D38" stroke="#C9A667" strokeWidth={1.2} />
              {[-1, 1].map(side => (
                <g key={side} transform={`translate(180 408) scale(${side} 1)`}>
                  <path d="M61 0 Q99 2 141 -4 M70 4 Q110 4 134 0" stroke="#d6b580" strokeWidth=".65" fill="none" />
                  <SnowflakeGlyph x={100} y={0} r={10} stroke="#ffe3ab" />
                </g>
              ))}

              {/* Oval date plaque */}
              <g transform="translate(180 408)">
                {visual.baseDateLitP > 0.01 ? (
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={78}
                    ry={30}
                    fill="url(#star-halo)"
                    opacity={visual.baseDateLitP * 0.85}
                    style={{ mixBlendMode: 'screen' }}
                  />
                ) : null}
                <ellipse
                  cx={0}
                  cy={0}
                  rx={52}
                  ry={17}
                  fill={visual.baseDateLitP > 0.5 ? '#16223A' : '#0B1830'}
                  stroke={visual.baseDateLitP > 0.5 ? '#FFE0A3' : 'url(#gold-band)'}
                  strokeWidth={visual.baseDateLitP > 0.5 ? 1.4 : .85}
                />
                <text
                  x={0}
                  y={5.5}
                  textAnchor="middle"

                  fontSize={15}
                  letterSpacing={0.4}
                  fill={visual.baseDateLitP > 0.5 ? '#FFF0C8' : '#D2B079'}
                  filter={visual.baseDateLitP > 0.5 ? 'url(#date-glow)' : undefined}
                  opacity={0.88 + visual.baseDateLitP * 0.12}
                >
                  {config.commemorativeDate}
                </text>
              </g>

              {/* Brass winding key on right of base */}
              <g transform={`translate(336 ${LOCAL.keyY})`}>
                <rect x={-3} y={-4.2} width={20} height={8.4} rx={2} fill="url(#brass-key)" />
                <circle cx={0} cy={0} r={6} fill="#B88E46" stroke="#F4DCA8" strokeWidth={1} />
              </g>
              <g transform={`translate(${LOCAL.keyX} ${LOCAL.keyY}) scale(${keyScaleX} 1)`}>
                <path
                  d="M -3 0 C -24 -22 -28 22 -3 5 L 3 5 C 28 22 24 -22 3 0 Z"
                  fill="none"
                  stroke="url(#brass-key)"
                  strokeWidth={7}
                  strokeLinejoin="round"
                />
                <rect x={-4} y={-22} width={8} height={44} rx={3.5} fill="url(#brass-key)" />
                <circle cx={0} cy={0} r={5.5} fill="#8E692E" stroke="#F7E3B4" strokeWidth={1.2} />
              </g>
            </g>
          </g>
        ) : null}


        {/* Climbing spark on light string */}
        {showClimbSpark && !reducedMotion ? (
          <g>
            <circle cx={climbX} cy={climbY} r={34 * s} fill="url(#star-halo)" opacity={0.95} />
            <circle cx={climbX} cy={climbY} r={5.2 * s} fill="#FFF6DE" />
          </g>
        ) : null}

        {/* Star burst at 1.5s */}
        {stage === 'lighting' && !reducedMotion && t >= 1.5 && t < 2.1 ? (
          <g transform={`translate(${layout.starX} ${layout.starY})`} opacity={1 - progressRange(t, 1.5, 2.1)}>
            <circle r={lerp(24, 120, easeOutCubic(progressRange(t, 1.5, 2.1))) * s} fill="url(#star-halo)" />
          </g>
        ) : null}

        {/* Sparks arcing over dome rim to valley town & peak castle */}
        {stage === 'lighting' && !reducedMotion && t >= 3.4 && t <= 4.6
          ? outwardTargets.map((target, i) => {
              const u = progressRange(t, 3.4 + i * 0.05, 4.12 + i * 0.06)
              if (u <= 0 || u >= 1) return null
              const p0 = { x: layout.starX, y: layout.starY }
              const p2 = target
              const p1 = {
                x: (p0.x + p2.x) * 0.5,
                y: 2 * (layout.domeTopY - 30) - 0.5 * (p0.y + p2.y),
              }
              const pos = quadBezier(p0, p1, p2, u)
              const prev = quadBezier(p0, p1, p2, Math.max(0, u - 0.025))
              return (
                <g key={i}>
                  <line x1={prev.x} y1={prev.y} x2={pos.x} y2={pos.y} stroke="#ffe0ac" strokeWidth={1} opacity={0.6} />
                  <circle cx={pos.x} cy={pos.y} r={18} fill="url(#star-halo)" />
                  <circle cx={pos.x} cy={pos.y} r={3} fill="#FFF6DE" />
                </g>
              )
            })
          : null}

        {/* Outer rigid gift box (Act 1) */}
        {inGiftAct ? (
          <g
            transform={`translate(${w / 2} ${giftCenterY + boxDropP * boxDropP * (h * 0.78)}) scale(${gs})`}
            opacity={1 - progressRange(boxDropP, 0.75, 1) * 0.6}
          >
            {/* Ground shadow & snow patch */}
            <ellipse cy="68" rx="160" ry="20" fill="url(#shadow)" />

            {/* Warm light escaping seam */}
            {lidLiftP > 0 ? (
              <g opacity={Math.sin(clamp01(lidLiftP * 1.15) * Math.PI) * 0.95}>
                <ellipse cx={0} cy={-80} rx={190} ry={88} fill="url(#warm-seam)" />
                <polygon points="-104,-82 104,-82 220,-360 -220,-360" fill="#FFD998" opacity={0.16} />
                <polygon points="-96,-82 96,-82 420,-260 -420,-260" fill="#FFD998" opacity={0.08} />
              </g>
            ) : null}

            {/* Box body */}
            <rect x={-108} y={-82} width={216} height={148} rx={4} fill="url(#gift-blue)" />
            <rect x={-108} y={-82} width={216} height={148} rx={4} fill="none" stroke="#E5C58D" strokeOpacity={0.28} strokeWidth={1.2} />
            <rect x={-108} y={61} width={216} height={1.5} fill="#C9A667" opacity={0.75} />
            <rect x="-100" y="-72" width="200" height="130" rx="3" fill="none" stroke="url(#gold-band)" strokeWidth=".7" />
            {[-90, 90].map(x => <SnowflakeGlyph key={x} x={x} y={47} r={5} stroke="#d3b077" />)}
            <rect x="-108" y="-80" width="216" height="12" fill="#030d24" opacity=".36" />

            {/* Box body ribbon (slides off with bow) */}
            <g
              opacity={1 - ribbonOffP}
              transform={`translate(${easeInOutCubic(ribbonOffP) * 230} ${-ribbonOffP * 46}) rotate(${ribbonOffP * 22})`}
            >
              <rect x={-15} y={-82} width={30} height={148} fill="url(#velvet)" />
              <line x1={-11} y1={-82} x2={-11} y2={66} stroke="#B45B7C" strokeWidth={1} opacity={0.5} />
            </g>

            {/* Lid */}
            <g
              transform={`translate(${-lidLiftP * 20} ${-easeInOutCubic(lidLiftP) * 112}) rotate(${-lidLiftP * 10} 0 -90)`}
            >
              <rect x={-118} y={-112} width={236} height={32} rx={4} fill="url(#gift-lid)" stroke="#E5C58D" strokeOpacity={0.34} strokeWidth={1.2} />
              <rect x={-118} y={-85} width={236} height={3.5} fill="#E5C58D" opacity={0.8} />
              <g
                opacity={1 - ribbonOffP}
                transform={`translate(${easeInOutCubic(ribbonOffP) * 230} ${-ribbonOffP * 46})`}
              >
                <rect x={-15} y={-112} width={30} height={32} fill="url(#velvet)" />

                {/* Bow & ribbon tails */}
                <g transform={`translate(${-pullX * 0.32} ${Math.abs(pullX) * 0.06}) scale(${bowScale})`}>
                  <g
                    className={pullX === 0 && ribbonOffP === 0 ? 'animate-ribbon-sway' : undefined}
                    style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
                  >
                    <path
                      d={`M -6 -104 C ${-18 + pullX * 0.12} -72 ${-12 + pullX * 0.28} -44 ${-24 + pullX * 0.42} -14 L ${-10 + pullX * 0.42} -10 C ${2 + pullX * 0.24} -42 ${-4 + pullX * 0.1} -72 2 -102 Z`}
                      fill="url(#velvet)"
                    />
                    <path
                      d={`M 6 -104 C ${18 + pullX * 0.08} -70 ${14 + pullX * 0.2} -34 ${28 + pullX * 0.36} -4 L ${15 + pullX * 0.36} 0 C ${4 + pullX * 0.16} -32 ${4 + pullX * 0.08} -70 -2 -102 Z`}
                      fill="url(#velvet)"
                      opacity={0.92}
                    />
                  </g>
                  <path
                    d="M 0 -108 C -70 -169 -80 -87 -4 -102 Z"
                    fill="url(#velvet)"
                    stroke="#5A2138"
                    strokeWidth={1.2}
                  />
                  <path
                    d="M 0 -108 C 68 -163 83 -88 4 -102 Z"
                    fill="url(#velvet)"
                    stroke="#5A2138"
                    strokeWidth={1.2}
                  />
                  <path d="M -5 -106 Q -62 -90 -47 -119 Q -43 -108 -5 -106 M 5 -106 Q 62 -91 48 -117 Q 39 -106 5 -106" fill="#491127" />
                  <rect x={-9} y={-116} width={18} height={15} rx={4} fill="url(#velvet)" stroke="#5A2138" strokeWidth={1} />
                </g>
              </g>
            </g>

            {/* Hang tag: 给我的公主 / 2026.12.25 (stays on front face) */}
            <g
              transform={`translate(58 ${-44 + pullRatio * 4}) rotate(${9 - pullRatio * 5})`}
              opacity={1 - progressRange(ribbonOffP, 0, 0.65)}
            >
              <path d="M -26 -24 C -27 -46 -42 -54 -64 -56" fill="none" stroke="#D8BD8A" strokeWidth={1.2} />
              <rect x={-42} y={-24} width={84} height={58} rx={4} fill="#F4EDE0" stroke="#C9A667" strokeWidth={1.4} />
              <rect x={-38} y={-20} width={76} height={50} rx={2} fill="none" stroke="#C9A667" strokeOpacity={0.45} strokeWidth={0.7} />
              <circle cx={-26} cy={-14} r={2.6} fill="none" stroke="#B78F45" strokeWidth={1.2} />
              <text
                x={2}
                y={3}
                textAnchor="middle"

                fontSize={13}
                fontWeight={400}
                fill="#6E3B50"
              >
                {config.giftTagTitle}
              </text>
              <text
                x={0}
                y={21}
                textAnchor="middle"

                fontSize={12}
                letterSpacing={0.3}
                fill="#7A6444"
              >
                {config.commemorativeDate}
              </text>
            </g>
          </g>
        ) : null}
      </svg>

      {/* Blessing text layer (independent HTML layer, never compressed/cropped) */}
      {!inGiftAct ? (
        <div
          aria-live="polite"
          style={{
            left: layout.blessingCenterX,
            top: layout.blessingCenterY,
            width: layout.blessingMaxWidth,
            maxWidth: '92vw',
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none fixed z-20 flex flex-col items-center text-center"
        >
          <div
            style={{
              opacity: visual.nickP,
              fontSize: config.nickname.length > 10 ? 'clamp(16px, 4.2vw, 20px)' : 'clamp(20px, 5.4vw, 25px)',
              letterSpacing: config.nickname.length > 10 ? '0.08em' : '0.12em',
              overflowWrap: 'anywhere',
              textShadow: '0 2px 18px rgba(6, 14, 30, 0.65)',
            }}
            className="font-hand leading-snug text-[#F3E5C6]"
          >
            {config.nickname}
          </div>
          <div className="mt-1.5 grid place-items-center" style={{ width: '100%' }}>
            <div
              style={{
                gridArea: '1 / 1',
                opacity: visual.mainBlessingP * (1 - visual.doubleTextP),
                fontSize: 'clamp(30px, 9vw, 40px)',
                letterSpacing: '0.065em',
                textShadow: '0 2px 24px rgba(255, 217, 152, 0.28), 0 2px 16px rgba(6, 14, 30, 0.7)',
              }}
              className="font-hand whitespace-nowrap text-[#F7E7C8]"
            >
              {config.mainBlessing}
            </div>
            <div
              style={{
                gridArea: '1 / 1',
                opacity: visual.doubleTextP,
                fontSize: config.doubleStarLine.length > 14 ? 'clamp(18px, 4.8vw, 23px)' : 'clamp(19px, 5vw, 25px)',
                letterSpacing: '0.08em',
                overflowWrap: 'anywhere',
                textWrap: 'balance',
                textShadow: '0 2px 22px rgba(255, 217, 152, 0.26), 0 2px 16px rgba(6, 14, 30, 0.75)',
              }}
              className="font-hand text-[#F7E7C8]"
            >
              {config.doubleStarLine}
            </div>
          </div>
        </div>
      ) : null}

      {/* Interactive object buttons (>=44px, aligned with scene objects) */}
      {hotspotsEnabled ? (
        <>
          {renderHotspot('moon', layout.moonX, layout.moonY, dawn ? '月亮：切回冬夜' : '月亮：切换晨曦', layout.moonR * 3)}
          {(stage === 'explore' || stage === 'doubleStar') && visual.doubleStarP >= 0.98
            ? renderHotspot('doubleStar', layout.doubleStarX, layout.doubleStarY, '双星：再绽放一次', 52)
            : null}
          {stage === 'unlit' || stage === 'explore' || stage === 'doubleStar'
            ? renderHotspot(
                'star',
                layout.starX,
                layout.starY,
                stage === 'unlit' ? '树顶星星：点亮冬夜' : '树顶星星：写下心愿',
                52,
              )
            : null}
          {stage === 'explore' || stage === 'doubleStar' ? (
            <>
              {renderHotspot('bell', layout.bellX, layout.bellY + 2 * s, '金色铃铛：抽一张圣诞签', 48)}
              {renderHotspot('key', layout.keyX, layout.keyY, '黄铜发条：打开曲匣', 48)}
              {renderHotspot('gift', layout.giftX, layout.giftY, '树下小礼盒：双星惊喜', 48)}
            </>
          ) : null}
        </>
      ) : null}

      {/* Gift box interactive button covering box & ribbon tails */}
      {stage === 'gift' ? (
        <button
          ref={giftButtonRef}
          type="button"
          aria-label="拉开丝带，拆开礼物"
          onPointerDown={onGiftPointerDown}
          onPointerMove={onGiftPointerMove}
          onPointerUp={onGiftPointerUp}
          onPointerCancel={onGiftPointerUp}
          onClick={onGiftClick}
          style={{
            left: w / 2 - 122 * gs,
            top: giftCenterY - 132 * gs,
            width: 244 * gs,
            height: 226 * gs,
            touchAction: 'none',
          }}
          className="fixed z-30 cursor-grab rounded-2xl bg-transparent active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#101D38]"
        />
      ) : null}


    </>
  )
}
