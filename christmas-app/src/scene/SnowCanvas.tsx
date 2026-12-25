import { useEffect, useRef } from 'react'

export interface SnowControl {
  /** 雪速倍率：平时 1，点灯收尾放慢到 ~0.45 */
  speedFactor: number
  /** 0~1：近景雪向四周散开程度（0~0.5s 吹散） */
  partFactor: number
  /** 抽屉打开或后台时降帧 */
  paused: boolean
  reducedMotion: boolean
}

interface SnowFlake {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  alpha: number
  near: boolean
  seed: number
}

export function SnowCanvas({ controlRef }: { controlRef: { current: SnowControl } }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(2, window.devicePixelRatio || 1)
    const flakes: SnowFlake[] = []

    const seedFlakes = () => {
      flakes.length = 0
      const farCount = Math.round(Math.min(130, (w * h) / 6200))
      const nearCount = Math.round(Math.min(38, (w * h) / 26000))
      for (let i = 0; i < farCount; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.45 + Math.random() * 0.85,
          vy: 12 + Math.random() * 16,
          vx: -4 + Math.random() * 8,
          alpha: 0.28 + Math.random() * 0.32,
          near: false,
          seed: Math.random() * 100,
        })
      }
      for (let i = 0; i < nearCount; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.1 + Math.random() * 1.35,
          vy: 24 + Math.random() * 26,
          vx: -8 + Math.random() * 16,
          alpha: 0.18 + Math.random() * 0.24,
          near: true,
          seed: Math.random() * 100,
        })
      }
    }

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedFlakes()
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    let last = performance.now()
    let elapsed = 0
    let lastDraw = 0

    const drawFrame = (dt: number) => {
      const ctrl = controlRef.current
      elapsed += dt
      const cx = w * 0.5
      const cy = h * 0.62
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        if (!ctrl.reducedMotion) {
          f.y += f.vy * ctrl.speedFactor * dt
          f.x += (f.vx + Math.sin(elapsed * 0.6 + f.seed) * 6) * ctrl.speedFactor * dt
          if (f.y > h + 6) {
            f.y = -6
            f.x = Math.random() * w
          }
          if (f.x < -10) f.x = w + 8
          if (f.x > w + 10) f.x = -8
        }
        let px = f.x
        let py = f.y
        if (f.near && ctrl.partFactor > 0) {
          const dx = px - cx
          const dy = py - cy
          const dist = Math.hypot(dx, dy) || 1
          const push = ctrl.partFactor * 130
          px += (dx / dist) * push
          py += (dy / dist) * push * 0.7
        }
        ctx.beginPath()
        ctx.arc(px, py, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(238, 246, 255, ${f.alpha})`
        ctx.fill()
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      if (now - lastDraw < (controlRef.current.paused ? 90 : 0)) return
      last = now
      lastDraw = now
      const ctrl = controlRef.current
      if (document.hidden) return
      if (ctrl.reducedMotion) {
        drawFrame(0)
        return
      }
      drawFrame(dt)
    }

    drawFrame(0)
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [controlRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  )
}
