import type * as THREE_NS from 'three'
import type {
  MusicBoxSceneController,
  MusicBoxSceneFactory,
  MusicBoxSceneOptions,
} from './musicBoxScene'

type ThreeModule = typeof import('three')

/**
 * 懒加载 Three.js 的三维音乐盒舞台工厂。
 * 业务组件顶层不静态引入 three；仅当 mode="model" 挂载时才动态 import('three')。
 * 当前未放置 .glb 时，页面默认 mode="placeholder" 不会触发任何模型请求。
 * 若后续模型使用 Draco 压缩，在此处接入 GLTFLoader.setDRACOLoader（解码器放 public/draco/）。
 */
export function createThreeModelFactory(): MusicBoxSceneFactory {
  return {
    mount(container: HTMLElement, options: MusicBoxSceneOptions): MusicBoxSceneController {
      let disposed = false
      let active = options.active
      let paused = options.paused
      let rafId: number | null = null
      const cleanups: Array<() => void> = []
      let renderNow: (() => void) | null = null

      const disposeAll = () => {
        if (disposed) return
        disposed = true
        if (rafId !== null) {
          cancelAnimationFrame(rafId)
          rafId = null
        }
        while (cleanups.length > 0) {
          const runCleanup = cleanups.pop()
          try {
            runCleanup?.()
          } catch {
            // 单个资源释放失败不影响其余清理
          }
        }
      }

      let activeHook: ((next: boolean) => void) | null = null
      let pausedHook: ((next: boolean) => void) | null = null
      let parallaxHook: ((x: number) => void) | null = null
      const controller: MusicBoxSceneController = {
        setActive(next: boolean) {
          if (disposed) return
          active = next
          activeHook?.(next)
        },
        setPaused(next: boolean) {
          if (disposed || paused === next) return
          paused = next
          pausedHook?.(next)
        },
        setParallaxOffset(x: number, _y: number) {
          if (disposed) return
          parallaxHook?.(x)
        },
        dispose() {
          disposeAll()
        },
      }

      void (async () => {
        try {
          const THREE: ThreeModule = await import('three')
          const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
          if (disposed) return

          const width = Math.max(1, container.clientWidth)
          const height = Math.max(1, container.clientHeight)
          const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'low-power',
          })
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
          renderer.setSize(width, height)
          renderer.setClearColor(0x000000, 0)
          renderer.outputColorSpace = THREE.SRGBColorSpace
          renderer.shadowMap.enabled = true
          renderer.shadowMap.type = THREE.PCFSoftShadowMap
          renderer.domElement.style.display = 'block'
          renderer.domElement.style.width = '100%'
          renderer.domElement.style.height = '100%'
          renderer.domElement.style.touchAction = 'pan-y'
          renderer.domElement.style.cursor = 'grab'
          container.appendChild(renderer.domElement)
          cleanups.push(() => {
            renderer.dispose()
            renderer.domElement.remove()
          })

          const scene = new THREE.Scene()
          const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50)
          camera.position.set(0, 1.45, 4.4)
          camera.lookAt(0, 0.58, 0)

          // DESIGN.md：室内暖色主光 + 弱霜蓝轮廓光 + 克制环境光
          scene.add(new THREE.HemisphereLight(0xfff5e6, 0x6d665d, 0.55))
          const keyLight = new THREE.DirectionalLight(0xffe2b8, 1.75)
          keyLight.position.set(2.2, 4.2, 2.6)
          keyLight.castShadow = true
          keyLight.shadow.mapSize.set(1024, 1024)
          keyLight.shadow.radius = 4
          scene.add(keyLight)
          const rimLight = new THREE.DirectionalLight(0x8caec2, 0.85)
          rimLight.position.set(-2.4, 2.2, -2.4)
          scene.add(rimLight)

          const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 6),
            new THREE.ShadowMaterial({ color: 0x23201c, opacity: 0.15 }),
          )
          shadowPlane.rotation.x = -Math.PI / 2
          shadowPlane.receiveShadow = true
          scene.add(shadowPlane)

          const gradientCanvas = document.createElement('canvas')
          gradientCanvas.width = 128
          gradientCanvas.height = 128
          const g2d = gradientCanvas.getContext('2d')
          if (g2d) {
            const gradient = g2d.createRadialGradient(64, 64, 6, 64, 64, 64)
            gradient.addColorStop(0, 'rgba(35,32,28,0.18)')
            gradient.addColorStop(1, 'rgba(35,32,28,0)')
            g2d.fillStyle = gradient
            g2d.fillRect(0, 0, 128, 128)
          }
          const contactTexture = new THREE.CanvasTexture(gradientCanvas)
          const contactPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(2.3, 2.3),
            new THREE.MeshBasicMaterial({ map: contactTexture, transparent: true, depthWrite: false }),
          )
          contactPlane.rotation.x = -Math.PI / 2
          contactPlane.position.y = 0.002
          scene.add(contactPlane)
          cleanups.push(() => {
            shadowPlane.geometry.dispose()
            ;(shadowPlane.material as THREE_NS.Material).dispose()
            contactPlane.geometry.dispose()
            ;(contactPlane.material as THREE_NS.Material).dispose()
            contactTexture.dispose()
          })

          const turntable = new THREE.Group()
          scene.add(turntable)

          const loader = new GLTFLoader()

          const modelUrl = options.modelUrl ?? '/christmas/models/music-box.glb'
          const gltf = await loader.loadAsync(modelUrl)
          if (disposed) return

          const box = new THREE.Box3().setFromObject(gltf.scene)
          const size = box.getSize(new THREE.Vector3())
          const center = box.getCenter(new THREE.Vector3())
          const maxDim = Math.max(size.x, size.y, size.z) || 1
          const scale = 1.55 / maxDim
          const modelGroup = new THREE.Group()
          modelGroup.add(gltf.scene)
          modelGroup.scale.setScalar(scale)
          modelGroup.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)

          modelGroup.traverse((obj) => {
            const mesh = obj as THREE_NS.Mesh
            if (!mesh.isMesh) return
            mesh.castShadow = true
            mesh.receiveShadow = true
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            for (const material of materials) {
              if ('roughness' in material && 'metalness' in material) {
                const standard = material as THREE_NS.MeshStandardMaterial
                standard.roughness = Math.min(1, Math.max(0.62, standard.roughness))
                standard.metalness = Math.min(0.65, Math.max(0, standard.metalness))
              }
            }
          })
          turntable.add(modelGroup)
          cleanups.push(() => {
            scene.traverse((obj) => {
              const mesh = obj as THREE_NS.Mesh
              if (!mesh.isMesh) return
              mesh.geometry?.dispose()
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
              mats.forEach((m) => m?.dispose())
            })
          })

          let dragging = false
          let lastX = 0
          let parallaxX = 0
          let lastTime = performance.now()

          const renderFrame = (now: number) => {
            const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000))
            lastTime = now
            if (!paused && !dragging && active && !options.reducedMotion) {
              turntable.rotation.y += dt * 0.32
            }
            turntable.rotation.x = parallaxX * 0.08
            camera.position.x = parallaxX * 0.08
            camera.lookAt(0, 0.58, 0)
            renderer.render(scene, camera)
          }

          const loop = (now: number) => {
            if (disposed || paused) return
            renderFrame(now)
            rafId = requestAnimationFrame(loop)
          }

          const onPointerDown = (event: PointerEvent) => {
            if (!event.isPrimary) return
            dragging = true
            lastX = event.clientX
            renderer.domElement.style.cursor = 'grabbing'
            renderer.domElement.setPointerCapture(event.pointerId)
          }
          const onPointerMove = (event: PointerEvent) => {
            if (!dragging) return
            const dx = event.clientX - lastX
            lastX = event.clientX
            turntable.rotation.y += dx * 0.009
            if (paused || !active) renderFrame(performance.now())
          }
          const endDrag = (event: PointerEvent) => {
            if (!dragging) return
            dragging = false
            renderer.domElement.style.cursor = 'grab'
            if (renderer.domElement.hasPointerCapture(event.pointerId)) {
              renderer.domElement.releasePointerCapture(event.pointerId)
            }
          }
          renderer.domElement.addEventListener('pointerdown', onPointerDown)
          renderer.domElement.addEventListener('pointermove', onPointerMove)
          renderer.domElement.addEventListener('pointerup', endDrag)
          renderer.domElement.addEventListener('pointercancel', endDrag)
          cleanups.push(() => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
            renderer.domElement.removeEventListener('pointermove', onPointerMove)
            renderer.domElement.removeEventListener('pointerup', endDrag)
            renderer.domElement.removeEventListener('pointercancel', endDrag)
          })

          const resizeObserver = new ResizeObserver(() => {
            if (disposed) return
            const w = Math.max(1, container.clientWidth)
            const h = Math.max(1, container.clientHeight)
            camera.aspect = w / h
            camera.updateProjectionMatrix()
            renderer.setSize(w, h)
            renderFrame(performance.now())
          })
          resizeObserver.observe(container)
          cleanups.push(() => resizeObserver.disconnect())

          renderNow = () => renderFrame(performance.now())
          renderNow()
          if (!paused) rafId = requestAnimationFrame(loop)

          activeHook = () => {
            if (paused) renderFrame(performance.now())
          }
          pausedHook = (next) => {
            if (next) {
              if (rafId !== null) cancelAnimationFrame(rafId)
              rafId = null
            } else {
              lastTime = performance.now()
              renderNow?.()
              rafId = requestAnimationFrame(loop)
            }
          }
          parallaxHook = (x) => {
            parallaxX = Math.max(-1, Math.min(1, x))
            if (paused || !active) renderFrame(performance.now())
          }
        } catch (error) {
          const shouldNotify = !disposed
          disposeAll()
          if (shouldNotify) options.onModelError?.(error)
        }
      })()

      return controller
    },
  }
}
