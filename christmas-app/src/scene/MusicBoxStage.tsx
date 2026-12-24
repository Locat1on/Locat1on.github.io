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
          aria-label="浅霜底色圆盘托底与微缩手办占位线稿"
        >
          {/* 柔和浅霜/暖纸圆形底色托底，不画同心描边圆环 */}
          <circle cx="120" cy="120" r="104" fill="var(--surface-frost)" opacity="0.38" />
          <circle cx="120" cy="120" r="92" fill="var(--paper)" opacity="0.72" />
          <ellipse cx="120" cy="182" rx="54" ry="9" fill="var(--accent-brass)" opacity="0.16" />

          {/* 发条触发后缓慢自转的单段弧线指示 */}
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
            <circle
              cx="120"
              cy="120"
              r="90"
              fill="none"
              stroke="var(--accent-brass)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="145 420"
              transform="rotate(-70 120 120)"
              opacity={active ? 0.78 : 0.3}
              style={{ transition: 'opacity 0.6s ease' }}
            />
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
