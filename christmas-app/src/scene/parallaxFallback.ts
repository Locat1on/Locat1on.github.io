import type { MusicBoxSceneController, MusicBoxSceneOptions } from './musicBoxScene'

/**
 * 2.5D 视差兜底控制器：只对已有图层 DOM 做轻量 translate3d 位移，
 * 不创建任何 3D 几何体，也不开启常驻渲染循环（仅在指针移动时按帧更新）。
 */
export function createParallaxFallbackController(
  container: HTMLElement,
  options: MusicBoxSceneOptions,
): MusicBoxSceneController {
  let active = options.active
  let paused = options.paused
  let disposed = false
  let rafId: number | null = null
  let pending: { x: number; y: number } | null = null
  let current = { x: 0, y: 0 }

  const layers = Array.from(container.children) as HTMLElement[]

  const apply = () => {
    rafId = null
    if (disposed || paused) return
    if (!active) {
      current = { x: 0, y: 0 }
    } else if (pending) {
      current = pending
      pending = null
    } else {
      return
    }
    for (const layer of layers) {
      const depth = Number(layer.dataset.parallaxDepth ?? 0.06)
      const dx = (current.x * depth * 120).toFixed(2)
      const dy = (current.y * depth * 120).toFixed(2)
      layer.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
    }
  }

  const schedule = (x: number, y: number) => {
    if (disposed || paused || !active) return
    pending = { x, y }
    if (rafId === null) rafId = requestAnimationFrame(apply)
  }

  const onPointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    schedule(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)))
  }

  const resetTransforms = () => {
    pending = null
    for (const layer of layers) layer.style.transform = ''
  }

  if (!options.reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
  }

  return {
    setActive(next) {
      active = next
      if (!next) {
        if (rafId !== null) cancelAnimationFrame(rafId)
        rafId = null
        resetTransforms()
      }
    },
    setPaused(next) {
      paused = next
      if (next) {
        if (rafId !== null) cancelAnimationFrame(rafId)
        rafId = null
      }
    },
    setParallaxOffset(x, y) {
      schedule(x, y)
    },
    dispose() {
      disposed = true
      window.removeEventListener('pointermove', onPointerMove)
      if (rafId !== null) cancelAnimationFrame(rafId)
      resetTransforms()
    },
  }
}
