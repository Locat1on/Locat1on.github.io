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
import { ChristmasTreeArtwork } from './ChristmasTreeArtwork'
import { cn } from 'cn'

/**
 * 音乐盒舞台：默认展示纸艺圣诞树音乐盒 SVG 插画，也可通过 mode="model" / "parallax" 切换三维实现。
 * 旋转完全交给 CSS 动画的 animation-play-state，暂停时无 rAF 消耗，保持动画相位连续。
 */
export function MusicBoxStage({
  active,
  paused = false,
  mode = 'placeholder',
  compact = false,
  modelUrl = DEFAULT_MUSIC_BOX_MODEL_URL,
  parallaxLayers,
  wishColors,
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

  return (
    <div
      ref={containerRef}
      data-stage-mode={shouldUseExternal && modelReady ? mode : 'placeholder'}
      data-active={active ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
      aria-label="艾莎加冕礼服女孩与圣诞树音乐盒舞台"
      className={cn(
        'relative mx-auto aspect-square select-none transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
        compact ? 'w-56 max-w-[80vw]' : 'w-full max-w-[340px]',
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
          viewBox="0 0 360 360"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label="艾莎加冕礼服女孩与纸艺圣诞树音乐盒插画"
        >
          <ChristmasTreeArtwork
            active={active}
            spinning={spinning}
            paused={paused}
            reducedMotion={reducedMotion}
            wishColors={wishColors}
          />
        </svg>
      )}
      {children}
    </div>
  )
}
