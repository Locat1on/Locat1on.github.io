import dollFigureUrl from '../assets/elsa-figure-d2.webp'

interface ChristmasTreeArtworkProps {
  active: boolean
  spinning: boolean
  paused: boolean
  reducedMotion: boolean
  wishColors?: string[]
}

export const WISH_ORNAMENT_COLORS = [
  '#D9B268',
  '#8C3A5E',
  '#6F8FA3',
  '#3C6B5A',
  '#C99662',
  '#587A8C',
]

const WISH_SLOTS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 120, y: 61 },
  { x: 111, y: 107 },
  { x: 131, y: 107 },
  { x: 95, y: 132 },
  { x: 120, y: 135 },
  { x: 146, y: 132 },
  { x: 79, y: 152 },
  { x: 161, y: 152 },
  { x: 101, y: 165 },
  { x: 139, y: 165 },
]

interface LightDot {
  x: number
  y: number
  r: number
  color: string
  delay: string
}

const LIGHT_DOTS: LightDot[] = [
  { x: 120, y: 73, r: 2.1, color: '#E6BE68', delay: '-0.4s' },
  { x: 107, y: 95, r: 2.3, color: '#7A2E52', delay: '-1.7s' },
  { x: 131, y: 94, r: 2.3, color: '#E6BE68', delay: '-2.2s' },
  { x: 97, y: 117, r: 2.5, color: '#E6BE68', delay: '-0.9s' },
  { x: 115, y: 121, r: 2.4, color: '#6F8FA3', delay: '-2.6s' },
  { x: 140, y: 117, r: 2.4, color: '#E6BE68', delay: '-1.3s' },
  { x: 88, y: 150, r: 2.6, color: '#E6BE68', delay: '-2.1s' },
  { x: 107, y: 156, r: 2.6, color: '#7A2E52', delay: '-0.2s' },
  { x: 130, y: 156, r: 2.6, color: '#6F8FA3', delay: '-1.9s' },
  { x: 151, y: 150, r: 2.6, color: '#E6BE68', delay: '-2.7s' },
]

const SNOW_SPECKS = [
  { x: 72, y: 40, r: 1.5, dur: '12s', delay: '-3s' },
  { x: 98, y: 22, r: 1.2, dur: '14s', delay: '-8s' },
  { x: 126, y: 54, r: 1.3, dur: '11s', delay: '-5s' },
  { x: 164, y: 36, r: 1.6, dur: '13s', delay: '-9s' },
  { x: 206, y: 28, r: 1.3, dur: '12.5s', delay: '-2s' },
  { x: 246, y: 48, r: 1.5, dur: '11.5s', delay: '-6s' },
  { x: 284, y: 36, r: 1.4, dur: '14s', delay: '-10s' },
  { x: 92, y: 118, r: 1.3, dur: '12s', delay: '-7s' },
  { x: 172, y: 132, r: 1.5, dur: '10.5s', delay: '-4s' },
  { x: 278, y: 108, r: 1.4, dur: '13s', delay: '-1s' },
  { x: 68, y: 174, r: 1.4, dur: '12.5s', delay: '-5.5s' },
  { x: 232, y: 188, r: 1.3, dur: '11s', delay: '-9.5s' },
]

const BRIGHT_TIERS = ['#26493D', '#305B4C', '#3C6B5A', '#4A7D68']
const DIM_TIERS = ['#355449', '#3E6154', '#496F60', '#587E6D']

function starPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const points: string[] = []
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outerR : innerR
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    points.push(`${(cx + Math.cos(angle) * radius).toFixed(2)},${(cy + Math.sin(angle) * radius).toFixed(2)}`)
  }
  return points.join(' ')
}

const STAR_POLYGON = starPoints(120, 40, 12, 5.1)

function PaperSnowflake({
  x,
  y,
  r,
  opacity = 0.55,
}: {
  x: number
  y: number
  r: number
  opacity?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="#A89778"
      strokeWidth="1.1"
      strokeLinecap="round"
      opacity={opacity}
      fill="none"
    >
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1={-r} y1="0" x2={r} y2="0" />
          <path d={`M${r * 0.62} ${-r * 0.22} L${r * 0.4} 0 L${r * 0.62} ${r * 0.22}`} />
          <path d={`M${-r * 0.62} ${-r * 0.22} L${-r * 0.4} 0 L${-r * 0.62} ${r * 0.22}`} />
        </g>
      ))}
    </g>
  )
}

/**
 * 角色主视觉音乐盒舞台：高拱形纸雕窗框内，艾莎加冕礼服女孩大幅立于转盘中央偏左，
 * 右侧为四层剪纸圣诞树与心愿球挂饰，背景叠放暖光/冷霜双层渐变、远处松影与轻雪。
 * 所有动效均为 CSS animation，暂停与减少动态效果通过 animation-play-state 控制。
 */
export function ChristmasTreeArtwork({
  active,
  spinning,
  paused,
  reducedMotion,
  wishColors = [],
}: ChristmasTreeArtworkProps) {
  const playState = paused || reducedMotion ? 'paused' : 'running'
  const twinkleState = spinning && !reducedMotion ? 'running' : 'paused'

  return (
    <>
      <defs>
        <radialGradient id="stage-warm-glow" cx="44%" cy="48%" r="58%">
          <stop offset="0%" stopColor="#F7D27E" stopOpacity="0.72" />
          <stop offset="60%" stopColor="#F5D58C" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F5D58C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="stage-star-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7D27A" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F7D27A" stopOpacity="0" />
        </radialGradient>
        <clipPath id="stage-arch-window-clip">
          <path d="M44 302 L44 140 A136 114 0 0 1 316 140 L316 302 Z" />
        </clipPath>
      </defs>

      {/* 三层暖纸拱框（实色叠纸厚度，无描边圆环） */}
      <path d="M18 306 L18 142 A162 132 0 0 1 342 142 L342 306 Z" fill="#E7E0D2" />
      <path d="M29 304 L29 141 A151 123 0 0 1 331 141 L331 304 Z" fill="#EFEAE0" />
      <path d="M38 302 L38 140 A142 118 0 0 1 322 140 L322 302 Z" fill="#FBF8F1" />

      {/* 拱窗内的冷霜底与暖光叠层 */}
      <g clipPath="url(#stage-arch-window-clip)">
        <rect x="44" y="20" width="272" height="284" fill="#E1E8EC" />
        <rect
          x="44"
          y="20"
          width="272"
          height="284"
          fill="#F8EEDB"
          opacity={active ? 0.88 : 0}
          style={{ transition: 'opacity 1.2s ease' }}
        />
        <circle cx="142" cy="186" r="128" fill="url(#stage-warm-glow)" opacity={active ? 1 : 0} style={{ transition: 'opacity 1.2s ease' }} />

        {/* 远处纸雕松影与城堡尖顶剪影 */}
        <g fill="#BCCCD4" opacity={active ? 0.32 : 0.5} style={{ transition: 'opacity 1.2s ease' }}>
          <path d="M56 260 L68 222 L80 260 Z" />
          <path d="M72 262 L86 214 L100 262 Z" />
          <path d="M160 264 L172 224 L184 264 Z" />
          <path d="M290 262 L302 218 L314 262 Z" />
          <path d="M204 238 L204 184 L211 168 L218 184 L218 238 Z" opacity="0.65" />
          <path d="M220 242 L220 198 L226 185 L232 198 L232 242 Z" opacity="0.55" />
        </g>
        <ellipse cx="180" cy="282" rx="152" ry="22" fill="#F3EFE7" opacity={active ? 0.55 : 0.85} style={{ transition: 'opacity 1.2s ease' }} />

        {/* 拱顶垂下的细绳与金星星/纸雪花 */}
        <g stroke="#B69C72" strokeWidth="0.9" opacity="0.55">
          <line x1="182" y1="28" x2="182" y2="52" />
          <line x1="74" y1="66" x2="74" y2="96" />
          <line x1="286" y1="66" x2="286" y2="94" />
        </g>
        <polygon points={starPoints(182, 58, 7.5, 3.2)} fill="#DDAE4E" opacity={active ? 0.95 : 0.5} style={{ transition: 'opacity 1s ease' }} />
        <g className="animate-act-enter">
          <PaperSnowflake x={74} y={103} r={6.5} opacity={active ? 0.75 : 0.45} />
          <polygon points={starPoints(286, 100, 6.5, 2.8)} fill="#DDAE4E" opacity={active ? 0.9 : 0.48} style={{ transition: 'opacity 1s ease' }} />
        </g>

        {/* 纸雪花角饰 */}
        <PaperSnowflake x={62} y={52} r={7} opacity={0.42} />
        <PaperSnowflake x={298} y={52} r={7} opacity={0.42} />

        {/* 罩内轻雪 */}
        <g pointerEvents="none">
          {SNOW_SPECKS.map((s) => (
            <circle
              key={`${s.x}-${s.y}`}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={active ? '#E8D3A3' : '#FFFFFF'}
              opacity={active ? 0.9 : 0.95}
              className="animate-stage-snow"
              style={{
                animationDuration: s.dur,
                animationDelay: s.delay,
                animationPlayState: playState,
              }}
            />
          ))}
        </g>
      </g>

      {/* 木纹发条圆柱底座、黄铜包边与发条钥匙 */}
      <ellipse cx="180" cy="336" rx="150" ry="11" fill="var(--accent-brass)" opacity="0.2" />
      <g transform="translate(326 320)">
        <g
          className={spinning && !reducedMotion ? 'animate-key-rock' : undefined}
          style={{
            transformOrigin: '0px 0px',
            animationPlayState: playState,
          }}
        >
          <rect x="-2" y="-2.8" width="16" height="5.6" rx="2.4" fill="#B69C72" />
          <ellipse cx="20" cy="-5.4" rx="6" ry="5" fill="none" stroke="#B69C72" strokeWidth="3" />
          <ellipse cx="20" cy="5.4" rx="6" ry="5" fill="none" stroke="#B69C72" strokeWidth="3" />
        </g>
      </g>
      <path d="M34 304 L34 330 A146 16 0 0 0 326 330 L326 304 Z" fill="#B9976B" />
      <path d="M34 316.5 A146 16 0 0 0 326 316.5 L326 321 A146 16 0 0 0 34 321 Z" fill="#A89778" opacity="0.55" />
      {[62, 88, 116, 238, 266, 294].map((x) => (
        <line key={x} x1={x} y1="309" x2={x} y2="326" stroke="#9C7C52" strokeWidth="1.1" opacity="0.32" />
      ))}
      <ellipse cx="180" cy="304" rx="146" ry="20" fill="#DCC6A2" />
      <ellipse
        cx="180"
        cy="303"
        rx="134"
        ry="15.5"
        fill={active ? '#FAF3E4' : '#EDF1F3'}
        style={{ transition: 'fill 1.1s ease' }}
      />

      {/* 右侧四层剪纸圣诞树：高度让位于女孩，暖灯与心愿球挂在枝头 */}
      <g transform="translate(86 48) scale(1.3)">
        <rect x="114" y="164" width="12" height="20" rx="2.5" fill="#8C6B4A" />
        <g fill={DIM_TIERS[0]} transform="translate(2.5 3)">
          <path d="M120 124 C109 143 88 160 69 169 C78 177 92 178 101 172 C110 179 130 179 139 172 C148 178 162 177 171 169 C152 160 131 143 120 124 Z" />
        </g>
        <g fill={active ? BRIGHT_TIERS[0] : DIM_TIERS[0]} style={{ transition: 'fill 1.2s ease' }}>
          <path d="M120 124 C109 143 88 160 69 169 C78 177 92 178 101 172 C110 179 130 179 139 172 C148 178 162 177 171 169 C152 160 131 143 120 124 Z" />
        </g>
        <g fill={active ? BRIGHT_TIERS[1] : DIM_TIERS[1]} style={{ transition: 'fill 1.2s ease' }}>
          <path d="M120 94 C111 112 93 129 77 138 C85 145 97 146 105 141 C113 147 127 147 135 141 C143 146 155 145 163 138 C147 129 129 112 120 94 Z" />
        </g>
        <g fill={active ? BRIGHT_TIERS[2] : DIM_TIERS[2]} style={{ transition: 'fill 1.2s ease' }}>
          <path d="M120 68 C113 83 99 97 86 107 C93 113 102 114 108 110 C113 114 127 114 132 110 C138 114 147 113 154 107 C141 97 127 83 120 68 Z" />
        </g>
        <g fill={active ? BRIGHT_TIERS[3] : DIM_TIERS[3]} style={{ transition: 'fill 1.2s ease' }}>
          <path d="M120 48 C116 60 105 74 96 84 C102 89 110 90 115 87 C118 90 122 90 125 87 C130 90 138 89 144 84 C135 74 124 60 120 48 Z" />
        </g>

        <g fill="none" stroke="#FFFDF8" strokeLinecap="round" opacity="0.9">
          <path d="M98 83 Q106 87 114 85" strokeWidth="2.2" />
          <path d="M126 85 Q134 88 142 83" strokeWidth="2.2" />
          <path d="M89 106 Q98 111 106 108" strokeWidth="2.4" />
          <path d="M133 109 Q142 112 151 106" strokeWidth="2.4" />
          <path d="M80 137 Q92 143 103 139" strokeWidth="2.6" />
          <path d="M137 140 Q149 144 160 137" strokeWidth="2.6" />
          <path d="M73 168 Q88 175 99 170" strokeWidth="2.8" />
          <path d="M141 171 Q155 175 167 168" strokeWidth="2.8" />
        </g>
        <g
          fill="none"
          stroke="#E4C37E"
          strokeLinecap="round"
          strokeWidth="2"
          strokeDasharray="0.6 5.4"
          opacity={active ? 0.95 : 0.32}
          style={{ transition: 'opacity 1.1s ease' }}
        >
          <path d="M104 84 Q120 94 136 84" />
          <path d="M93 110 Q120 123 147 110" />
          <path d="M83 141 Q120 157 157 141" />
        </g>

        {LIGHT_DOTS.map((dot) => (
          <g key={`${dot.x}-${dot.y}`}>
            <g opacity={active ? 1 : 0} style={{ transition: 'opacity 1s ease' }}>
              <circle
                cx={dot.x}
                cy={dot.y}
                r={dot.r * 2.4}
                fill="#F6CF7B"
                opacity={0.24}
                className="animate-tree-twinkle"
                style={{ animationDelay: dot.delay, animationPlayState: twinkleState }}
              />
            </g>
            <circle
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill={active ? dot.color : '#B7AA93'}
              opacity={active ? 1 : 0.6}
              style={{ transition: 'fill 0.9s ease, opacity 0.9s ease' }}
            />
          </g>
        ))}

        {wishColors.slice(0, WISH_SLOTS.length).map((color, index) => {
          const slot = WISH_SLOTS[index]
          return (
            <g key={`${slot.x}-${slot.y}`} className="animate-act-enter">
              <line x1={slot.x} y1={slot.y - 9} x2={slot.x} y2={slot.y - 4.5} stroke="#A89778" strokeWidth="1" />
              <circle cx={slot.x} cy={slot.y} r={active ? 8.5 : 6} fill={color} opacity={active ? 0.16 : 0} />
              <rect x={slot.x - 2} y={slot.y - 5.4} width="4" height="2" rx="0.6" fill="#B69C72" />
              <circle cx={slot.x} cy={slot.y} r={4.4} fill={color} />
              <circle cx={slot.x - 1.3} cy={slot.y - 1.3} r={1.2} fill="#FFFDF8" opacity="0.55" />
            </g>
          )
        })}

        <circle cx="120" cy="40" r="24" fill="url(#stage-star-halo)" opacity={active ? 1 : 0} style={{ transition: 'opacity 1s ease' }} />
        <g
          className={spinning && !reducedMotion ? 'animate-tree-star' : undefined}
          style={{ transformOrigin: '120px 40px', animationPlayState: twinkleState }}
        >
          <polygon
            points={STAR_POLYGON}
            fill={active ? '#E7BB58' : '#B5A589'}
            style={{ transition: 'fill 1s ease' }}
          />
        </g>
      </g>

      {/* 树下与转盘前方的纸礼物盒（置于女孩身后/右侧，不遮挡裙摆主体） */}
      <ellipse cx="282" cy="309" rx="17" ry="3.5" fill="#8C6B4A" opacity="0.15" />
      <g transform="translate(268 288)">
        <rect x="0" y="4" width="26" height="18" rx="2" fill="#3D6778" />
        <rect x="-1.4" y="0" width="28.8" height="5" rx="1.5" fill="#355C6C" />
        <rect x="11.2" y="0" width="3.8" height="22" fill="#E7CC96" />
        <path d="M13 0 C7 -5.5 3.5 -1.5 13 0 C22.5 -5.5 19 -1.5 13 0 Z" fill="#E7CC96" />
      </g>
      <ellipse cx="62" cy="303" rx="14" ry="3" fill="#8C6B4A" opacity="0.14" />
      <g transform="translate(50 285)">
        <rect x="0" y="3" width="22" height="15" rx="2" fill="#E5D3B5" />
        <rect x="-1.2" y="0" width="24.4" height="4.4" rx="1.4" fill="#D8C29E" />
        <rect x="9.4" y="0" width="3.4" height="18" fill="#7A2E52" opacity="0.88" />
      </g>

      {/* 主角：艾莎加冕礼服女孩立绘，大幅立于舞台中央偏左，望向右侧圣诞树 */}
      <ellipse cx="118" cy="293" rx="36" ry="5.5" fill="#8C6B4A" opacity={active ? 0.2 : 0.13} style={{ transition: 'opacity 1s ease' }} />
      <g
        className={spinning && !reducedMotion ? 'animate-doll-sway' : undefined}
        style={{
          transformOrigin: '118px 293px',
          animationPlayState: twinkleState,
        }}
      >
        <image
          href={dollFigureUrl}
          x={54}
          y={75}
          width={112.5}
          height={218}
          preserveAspectRatio="xMidYMax meet"
          opacity={active ? 1 : 0.95}
          style={{
            filter: active ? 'saturate(1) brightness(1)' : 'saturate(0.72) brightness(0.97)',
            transition: 'filter 1s ease, opacity 1s ease',
          }}
        />
      </g>
    </>
  )
}
