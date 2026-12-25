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
  { x: 120, y: 73, r: 2.3, color: '#E6BE68', delay: '-0.4s' },
  { x: 107, y: 95, r: 2.5, color: '#7A2E52', delay: '-1.7s' },
  { x: 131, y: 94, r: 2.5, color: '#E6BE68', delay: '-2.2s' },
  { x: 97, y: 117, r: 2.7, color: '#E6BE68', delay: '-0.9s' },
  { x: 115, y: 121, r: 2.6, color: '#6F8FA3', delay: '-2.6s' },
  { x: 140, y: 117, r: 2.6, color: '#E6BE68', delay: '-1.3s' },
  { x: 88, y: 150, r: 2.9, color: '#E6BE68', delay: '-2.1s' },
  { x: 107, y: 156, r: 2.9, color: '#7A2E52', delay: '-0.2s' },
  { x: 130, y: 156, r: 2.9, color: '#6F8FA3', delay: '-1.9s' },
  { x: 151, y: 150, r: 2.9, color: '#E6BE68', delay: '-2.7s' },
]

const SNOW_SPECKS = [
  { x: 54, y: 30, r: 1.5, dur: '11s', delay: '-3s' },
  { x: 76, y: 12, r: 1.2, dur: '13s', delay: '-8s' },
  { x: 94, y: 42, r: 1.4, dur: '10s', delay: '-5s' },
  { x: 145, y: 22, r: 1.6, dur: '12s', delay: '-9s' },
  { x: 168, y: 38, r: 1.3, dur: '9.5s', delay: '-2s' },
  { x: 184, y: 66, r: 1.7, dur: '13.5s', delay: '-6s' },
  { x: 44, y: 78, r: 1.4, dur: '12.5s', delay: '-10s' },
  { x: 66, y: 104, r: 1.2, dur: '11s', delay: '-7s' },
  { x: 176, y: 108, r: 1.5, dur: '10.5s', delay: '-4s' },
  { x: 102, y: 6, r: 1.3, dur: '14s', delay: '-11s' },
  { x: 158, y: 4, r: 1.2, dur: '12s', delay: '-1s' },
  { x: 58, y: 132, r: 1.6, dur: '11.5s', delay: '-9.5s' },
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

/**
 * 纸艺圣诞树音乐盒内层插画：三层暖纸托底、四层剪纸松枝、树顶星、暖金灯串、礼物盒与木纹发条底座。
 * 所有动效均为 CSS animation，暂停与减少动态效果通过 animation-play-state 控制，不占用 rAF。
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
        <radialGradient id="tree-warm-halo" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#F5CF78" stopOpacity={active ? '0.5' : '0'} />
          <stop offset="65%" stopColor="#F5CF78" stopOpacity={active ? '0.18' : '0'} />
          <stop offset="100%" stopColor="#F5CF78" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tree-star-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7D27A" stopOpacity={active ? '0.65' : '0'} />
          <stop offset="100%" stopColor="#F7D27A" stopOpacity="0" />
        </radialGradient>
        <clipPath id="tree-globe-clip">
          <circle cx="120" cy="116" r="99" />
        </clipPath>
      </defs>

      {/* 暖光晕与三层纸面圆盘托底 */}
      <circle cx="120" cy="118" r="116" fill="url(#tree-warm-halo)" />
      <circle cx="120" cy="118" r="104" fill="#E7E0D2" opacity="0.65" />
      <circle
        cx="120"
        cy="115"
        r="101"
        fill={active ? '#F4EAD6' : 'var(--surface-frost)'}
        opacity={active ? 0.75 : 0.48}
        style={{ transition: 'fill 1.1s ease, opacity 1.1s ease' }}
      />
      <circle
        cx="120"
        cy="116"
        r="93"
        fill="#FBF8F1"
        opacity={active ? 0.88 : 0.68}
        style={{ transition: 'opacity 1.1s ease' }}
      />

      {/* 罩内轻雪：负延迟让首帧已有飘雪分布 */}
      <g clipPath="url(#tree-globe-clip)" pointerEvents="none">
        {SNOW_SPECKS.map((s) => (
          <circle
            key={`${s.x}-${s.y}`}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={active ? '#E6D3A8' : '#FFFFFF'}
            opacity={0.85}
            className="animate-tree-snow"
            style={{
              animationDuration: s.dur,
              animationDelay: s.delay,
              animationPlayState: playState,
            }}
          />
        ))}
      </g>

      {/* 发条触发后缓慢自转的单段黄铜弧线指示 */}
      <g
        className={spinning && !reducedMotion ? 'animate-ring-rotate' : undefined}
        style={{ transformOrigin: '120px 116px', animationPlayState: spinning && !reducedMotion ? 'running' : 'paused' }}
      >
        <circle
          cx="120"
          cy="116"
          r="97"
          fill="none"
          stroke="var(--accent-brass)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="110 540"
          transform="rotate(-65 120 116)"
          opacity={active ? 0.72 : 0.25}
          style={{ transition: 'opacity 0.9s ease' }}
        />
      </g>

      {/* 木纹发条圆柱底座与黄铜发条钥匙 */}
      <ellipse cx="120" cy="211" rx="76" ry="9" fill="var(--accent-brass)" opacity="0.2" />
      <g transform="translate(185 192)">
        <rect x="-2" y="-2.4" width="15" height="4.8" rx="2" fill="#B69C72" />
        <ellipse cx="18" cy="-4.6" rx="5.2" ry="4.2" fill="none" stroke="#B69C72" strokeWidth="2.8" />
        <ellipse cx="18" cy="4.6" rx="5.2" ry="4.2" fill="none" stroke="#B69C72" strokeWidth="2.8" />
      </g>
      <path d="M52 186 L52 201 A68 12 0 0 0 188 201 L188 186 Z" fill="#B9976B" />
      <path d="M52 196.5 A68 12 0 0 0 188 196.5 L188 200.5 A68 12 0 0 0 52 200.5 Z" fill="#A89778" opacity="0.55" />
      {[72, 92, 148, 168].map((x) => (
        <line key={x} x1={x} y1="190" x2={x} y2="203" stroke="#9C7C52" strokeWidth="1" opacity="0.35" />
      ))}
      <ellipse cx="120" cy="186" rx="68" ry="12" fill="#DCC6A2" />
      <ellipse cx="120" cy="185" rx="61" ry="9.8" fill="#F7F1E5" />

      <g transform="translate(52 38) scale(0.8)">
      {/* 树干与四层剪纸松枝（背面深色错位纸层形成纸雕厚度） */}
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

      {/* 松枝上的积雪与金色灯串虚线 */}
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
        strokeWidth="2.2"
        strokeDasharray="0.6 5.2"
        opacity={active ? 0.95 : 0.32}
        style={{ transition: 'opacity 1.1s ease' }}
      >
        <path d="M104 84 Q120 94 136 84" />
        <path d="M93 110 Q120 123 147 110" />
        <path d="M83 141 Q120 157 157 141" />
      </g>

      {/* 圣诞彩球与暖金小灯：点亮后发光并轻微明灭 */}
      {LIGHT_DOTS.map((dot) => (
        <g key={`${dot.x}-${dot.y}`}>
          <g
            opacity={active ? 1 : 0}
            style={{ transition: 'opacity 1s ease' }}
          >
            <circle
              cx={dot.x}
              cy={dot.y}
              r={dot.r * 2.5}
              fill="#F6CF7B"
              opacity={0.22}
              className="animate-tree-twinkle"
              style={{
                animationDelay: dot.delay,
                animationPlayState: twinkleState,
              }}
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

      {/* 访客挂上树的心愿球：细挂绳、黄铜小帽与高光 */}
      {wishColors.slice(0, WISH_SLOTS.length).map((color, index) => {
        const slot = WISH_SLOTS[index]
        return (
          <g key={`${slot.x}-${slot.y}`} className="animate-act-enter">
            <line x1={slot.x} y1={slot.y - 9} x2={slot.x} y2={slot.y - 4.5} stroke="#A89778" strokeWidth="1" />
            <circle cx={slot.x} cy={slot.y} r={active ? 8.5 : 6} fill={color} opacity={active ? 0.16 : 0} />
            <rect x={slot.x - 2} y={slot.y - 5.4} width="4" height="2" rx="0.6" fill="#B69C72" />
            <circle cx={slot.x} cy={slot.y} r={4.3} fill={color} />
            <circle cx={slot.x - 1.3} cy={slot.y - 1.3} r={1.2} fill="#FFFDF8" opacity="0.55" />
          </g>
        )
      })}

      {/* 树顶黄铜星星 */}
      <circle cx="120" cy="40" r="24" fill="url(#tree-star-halo)" />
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

      {/* 树下三份哑光纸礼物 */}
      <g transform="translate(73 171)">
        <rect x="0" y="3" width="24" height="16" rx="2" fill="#EDE2CC" />
        <rect x="-1.2" y="0" width="26.4" height="4.6" rx="1.4" fill="#E2D2B6" />
        <rect x="10.2" y="0" width="3.6" height="19" fill="#7A2E52" opacity="0.88" />
        <path d="M12 0 C7 -5 4 -1.5 12 0 C20 -5 17 -1.5 12 0 Z" fill="#7A2E52" opacity="0.88" />
      </g>
      <g transform="translate(150 164)">
        <rect x="0" y="4" width="26" height="18" rx="2" fill="#3D6778" />
        <rect x="-1.4" y="0" width="28.8" height="5" rx="1.5" fill="#355C6C" />
        <rect x="11.2" y="0" width="3.8" height="22" fill="#E7CC96" />
        <rect x="-1.4" y="1.6" width="28.8" height="2.4" fill="#E7CC96" />
        <path d="M13 0 C7 -5.5 3.5 -1.5 13 0 C22.5 -5.5 19 -1.5 13 0 Z" fill="#E7CC96" />
      </g>
      <g transform="translate(91 175)">
        <rect x="0" y="2" width="15" height="11" rx="1.5" fill="#CBB48C" />
        <rect x="6" y="2" width="2.6" height="11" fill="#FBF8F1" />
        <rect x="0" y="5" width="15" height="2" fill="#FBF8F1" />
      </g>
      </g>

      {/* 艾莎加冕礼服 2D 角色立绘：站在发条木座左侧，裙摆落在转盘平面 */}
      <ellipse cx="84" cy="186" rx="18" ry="3" fill="#8C6B4A" opacity="0.16" />
      <g
        className={spinning && !reducedMotion ? 'animate-doll-sway' : undefined}
        style={{
          transformOrigin: '84px 186px',
          animationPlayState: twinkleState,
        }}
      >
        <image
          href={dollFigureUrl}
          x={56.9}
          y={82}
          width={54.2}
          height={104}
          preserveAspectRatio="xMidYMax meet"
          opacity={active ? 1 : 0.92}
          style={{
            filter: active ? 'saturate(1) brightness(1)' : 'saturate(0.72) brightness(0.97)',
            transition: 'filter 1s ease, opacity 1s ease',
          }}
        />
      </g>
    </>
  )
}

/** 封面纸章：暖纸圆章托底上的迷你圣诞树与金色树顶星 */
export function MiniTreeEmblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 136 136" aria-hidden="true" className={className}>
      <circle cx="68" cy="70" r="58" fill="#EAE3D6" />
      <circle cx="68" cy="68" r="56" fill="#EFEAE0" />
      <circle cx="68" cy="68" r="47" fill="#FBF8F1" />
      <circle cx="68" cy="66" r="40" fill="url(#mini-halo)" />
      <defs>
        <radialGradient id="mini-halo" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#F5D58C" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#F5D58C" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="68" cy="102" rx="30" ry="4.5" fill="#A89778" opacity="0.2" />
      <path d="M40 96 L40 101 A28 5 0 0 0 96 101 L96 96 Z" fill="#B9976B" />
      <ellipse cx="68" cy="96" rx="28" ry="5" fill="#DCC6A2" />
      <rect x="65" y="86" width="6" height="9" rx="1.5" fill="#8C6B4A" />

      <path d="M68 68 C63 78 53 86 46 90 C51 94 58 94 62 91 C66 94 70 94 74 91 C78 94 85 94 90 90 C83 86 73 78 68 68 Z" fill="#2C5244" />
      <path d="M68 52 C63 63 55 71 49 76 C54 79 60 79 63 77 C66 80 70 80 73 77 C76 79 82 79 87 76 C81 71 73 63 68 52 Z" fill="#3B6958" />
      <path d="M68 39 C64 48 58 55 53 60 C57 63 62 63 65 61 C67 63 69 63 71 61 C74 63 79 63 83 60 C78 55 72 48 68 39 Z" fill="#4A7D68" />
      <polygon points={starPoints(68, 32, 8.5, 3.6)} fill="#DDAE4E" />

      <g fill="#E6BE68">
        <circle cx="68" cy="53" r="1.8" />
        <circle cx="60" cy="69" r="1.9" />
        <circle cx="76" cy="69" r="1.9" />
        <circle cx="55" cy="85" r="2.1" />
      </g>
      <circle cx="69" cy="71" r="1.9" fill="#7A2E52" />
      <g transform="translate(77 86)">
        <rect width="11" height="9" rx="1.2" fill="#EDE2CC" />
        <rect x="4.5" y="0" width="2" height="9" fill="#264C5E" />
      </g>
    </svg>
  )
}
