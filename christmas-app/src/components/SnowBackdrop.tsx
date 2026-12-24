import { useEffect, useRef } from 'react'

interface SnowBackdropProps {
  paused: boolean
}

interface Flake {
  x: number
  y: number
  radius: number
  speed: number
  drift: number
  phase: number
  alpha: number
}

/** 极低密度、极慢速的背景落雪；抽屉打开或切后台时完全停止 rAF */
export function SnowBackdrop({ paused }: SnowBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let rafId: number | null = null
    let lastTime = performance.now()

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const count = Math.min(34, Math.max(16, Math.round(width / 14)))
    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: (i * 97.3) % width,
      y: (i * 61.7) % height,
      radius: 1 + (i % 4) * 0.28,
      speed: 9 + (i % 5) * 3.2,
      drift: 3 + (i % 3) * 1.5,
      phase: i * 0.9,
      alpha: 0.12 + (i % 4) * 0.035,
    }))

    const draw = (now: number, advance: boolean) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      ctx.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        if (advance) {
          flake.y += flake.speed * dt
          flake.phase += dt * 0.35
          flake.x += Math.sin(flake.phase) * flake.drift * dt
          if (flake.y > height + 4) {
            flake.y = -4
            flake.x = Math.random() * width
          }
        }
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(88, 111, 126, ${flake.alpha})`
        ctx.fill()
      }
    }

    const loop = (now: number) => {
      draw(now, true)
      rafId = requestAnimationFrame(loop)
    }

    const start = () => {
      if (rafId !== null || paused || document.hidden || reducedMotion) return
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    }

    const stop = () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      rafId = null
    }

    draw(performance.now(), false)
    start()

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    const onResize = () => {
      resize()
      draw(performance.now(), false)
    }

    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [paused])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}
