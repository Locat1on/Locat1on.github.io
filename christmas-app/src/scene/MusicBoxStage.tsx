import { useEffect, useRef, useState } from 'react'
import {
  DEFAULT_MUSIC_BOX_MODEL_URL,
  getRegisteredMusicBoxModelFactory,
} from './musicBoxScene'
import type {
  MusicBoxSceneController,
  MusicBoxStageProps,
} from './musicBoxScene'
import { createParallaxFallbackController } from './parallaxFallback'
import { cn } from 'cn'

/**
 * 音乐盒舞台（第 2 轮 SVG 线稿占位；第 3 轮通过 mode="model" / "parallax" 切换实现）。
 * 旋转完全交给 CSS 动画的 animation-play-state，暂停时无 rAF 消耗，保持动画相位连续。
 */
export function MusicBoxStage({
  active,
  paused = false,
  mode = 'placeholder',
  compact = false,
  modelUrl = DEFAULT_MUSIC_BOX_MODEL_URL,
  parallaxLayers,
  className,
  children,
}: MusicBoxStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<MusicBoxSceneController | null>(null)
  const [modelReady, setModelReady] = useState(false)
  const [failedModelUrl, setFailedModelUrl] = useState<string | null>(null)
  const modelFailed = failedModelUrl === modelUrl
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const shouldUseExternal =
    (mode === 'model' && !modelFailed && getRegisteredMusicBoxModelFactory() !== null) ||
    (mode === 'parallax' && parallaxLayers != null && parallaxLayers.length > 0)

  useEffect(() => {
    if (!shouldUseExternal || !containerRef.current) return
    const container = containerRef.current
    const factory = mode === 'model' ? getRegisteredMusicBoxModelFactory() : null
    const options = {
      active,
      paused,
      modelUrl,
      parallaxLayers,
      reducedMotion,
      onModelError: () => setFailedModelUrl(modelUrl),
    }
    const controller = factory
      ? factory.mount(container, options)
      : createParallaxFallbackController(container, options)
    controllerRef.current = controller
    setModelReady(true)
    return () => {
      controllerRef.current = null
      setModelReady(false)
      controller.dispose()
    }
    // 仅在模式或图层/模型源变化时重建控制器；active / paused 由下方 effect 平滑同步
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, modelUrl, parallaxLayers, shouldUseExternal, reducedMotion])

  useEffect(() => {
    controllerRef.current?.setActive(active)
  }, [active])

  useEffect(() => {
    controllerRef.current?.setPaused(paused)
  }, [paused])

  const spinning = active && !paused
  const ringAnimationClass =
    reducedMotion || !active ? undefined : 'animate-ring-rotate'

  return (
    <div
      ref={containerRef}
      data-stage-mode={shouldUseExternal && modelReady ? mode : 'placeholder'}
      data-active={active ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
      aria-label="微缩手办音乐盒舞台"
      className={cn(
        'relative mx-auto aspect-square select-none transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
        compact ? 'w-28' : 'w-64 max-w-[72vw]',
        className,
      )}
    >
      {shouldUseExternal ? (
        <div className="relative h-full w-full overflow-hidden rounded-full">
          {mode === 'parallax' &&
            parallaxLayers?.map((layer) => (
              <img
                key={layer.src}
                src={layer.src}
                alt={layer.alt ?? ''}
                data-parallax-depth={layer.depth}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              />
            ))}
        </div>
      ) : null}

      {!shouldUseExternal && (
        <svg
          viewBox="0 0 240 240"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label="香槟金圆环底座与微缩手办占位线稿"
        >
          {/* 静态外圈细线与底座盘 */}
          <circle
            cx="120"
            cy="120"
            r="104"
            fill="none"
            stroke="var(--accent-brass)"
            strokeWidth="0.8"
            opacity="0.55"
          />
          <circle
            cx="120"
            cy="120"
            r="96"
            fill="none"
            stroke="var(--accent-brass)"
            strokeWidth="0.5"
            opacity="0.35"
          />
          <ellipse
            cx="120"
            cy="188"
            rx="62"
            ry="11"
            fill="none"
            stroke="var(--accent-brass)"
            strokeWidth="1"
          />
          <ellipse
            cx="120"
            cy="185"
            rx="50"
            ry="7.5"
            fill="none"
            stroke="var(--accent-brass)"
            strokeWidth="0.6"
            opacity="0.6"
          />

          {/* 发条触发后缓慢自转的刻度环与雪花标记 */}
          <g
            className={ringAnimationClass}
            style={
              !reducedMotion
                ? {
                    transformOrigin: '120px 120px',
                    animationPlayState: spinning ? 'running' : 'paused',
                  }
                : undefined
            }
          >
            {Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 15 * Math.PI) / 180
              const r1 = i % 4 === 0 ? 88 : 91
              const r2 = 95
              return (
                <line
                  key={i}
                  x1={120 + r1 * Math.cos(angle)}
                  y1={120 + r1 * Math.sin(angle)}
                  x2={120 + r2 * Math.cos(angle)}
                  y2={120 + r2 * Math.sin(angle)}
                  stroke="var(--accent-brass)"
                  strokeWidth={i % 4 === 0 ? 1.1 : 0.6}
                  opacity="0.8"
                />
              )
            })}
            {[45, 135, 225, 315].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180
              const x = 120 + 72 * Math.cos(rad)
              const y = 120 + 72 * Math.sin(rad)
              return (
                <g key={deg} transform={`translate(${x} ${y})`}>
                  <circle
                    r="6.5"
                    fill="var(--paper)"
                    stroke="var(--accent-frost)"
                    strokeWidth="0.7"
                    opacity="0.95"
                  />
                  <path
                    d="M-4 0H4M0 -4V4M-2.8 -2.8L2.8 2.8M-2.8 2.8L2.8 -2.8"
                    stroke="var(--accent-frost)"
                    strokeWidth="0.7"
                    strokeLinecap="round"
                  />
                </g>
              )
            })}
          </g>

          {/* 卡通手办占位轮廓：小皇冠、盘发头型、立领斗篷与长裙线条 */}
          <g
            fill="none"
            stroke="var(--accent-teal)"
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={active ? 0.92 : 0.68}
            style={{ transition: 'opacity 0.8s ease' }}
          >
            <path
              d="M107 74 L104 62 L113 67 L120 57 L127 67 L136 62 L133 74 Z"
              stroke="var(--accent-brass)"
              strokeWidth="1.1"
            />
            <circle cx="120" cy="92" r="17" />
            <path d="M103 88 C100 77 112 72 120 74 C128 72 140 77 137 88" />
            <circle cx="137" cy="84" r="4.5" stroke="var(--accent-brass)" />
            <path
              d="M104 111 L98 123 L104 134 M136 111 L142 123 L136 134"
              stroke="var(--accent-wax)"
            />
            <path d="M107 108 C102 124 94 152 88 178 Q120 186 152 178 C146 152 138 124 133 108" />
            <path d="M110 109 Q120 118 130 109" stroke="var(--accent-frost)" />
            <path
              d="M101 124 C98 134 96 138 101 140 M139 124 C142 134 144 138 139 140"
              stroke="var(--accent-frost)"
              strokeWidth="0.85"
            />
          </g>
        </svg>
      )}
      {children}
    </div>
  )
}
