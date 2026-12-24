import type { ReactNode } from 'react'
import { createThreeModelFactory } from './threeModelFactory'

/** placeholder：内置 SVG 线稿占位；model：第 3 轮 .glb 模型；parallax：2.5D 图层视差兜底 */
export type MusicBoxStageMode = 'placeholder' | 'model' | 'parallax'

export interface ParallaxLayerConfig {
  src: string
  /** 视差位移系数，数值越大越靠近镜头（建议 0.03 ~ 0.15） */
  depth: number
  alt?: string
}

export interface MusicBoxSceneOptions {
  /** 发条是否已触发 */
  active: boolean
  /** 抽屉打开或页面切后台时暂停旋转与渲染 */
  paused: boolean
  modelUrl?: string
  parallaxLayers?: ParallaxLayerConfig[]
  reducedMotion?: boolean
  /** 模型或渲染器加载失败时回调，由 MusicBoxStage 回退到占位线稿 */
  onModelError?: (error: unknown) => void
}

/** 第 3 轮 Three.js / 2.5D 控制器契约：挂载后由 MusicBoxStage 统一驱动状态与销毁 */
export interface MusicBoxSceneController {
  setActive(active: boolean): void
  setPaused(paused: boolean): void
  /** 可选：外部传入归一化视差偏移（-1 ~ 1），例如陀螺仪或拖动 */
  setParallaxOffset?(x: number, y: number): void
  dispose(): void
}

export interface MusicBoxSceneFactory {
  mount(container: HTMLElement, options: MusicBoxSceneOptions): MusicBoxSceneController
}

export interface MusicBoxStageProps {
  active: boolean
  paused?: boolean
  mode?: MusicBoxStageMode
  /** 第三幕顶部的静态缩小预览 */
  compact?: boolean
  /** 默认 /christmas/models/music-box.glb，仅在 mode === 'model' 时读取 */
  modelUrl?: string
  /** mode === 'parallax' 时的图层列表，缺省使用容器内已有的子元素做视差 */
  parallaxLayers?: ParallaxLayerConfig[]
  /** 圣诞树上已挂起的心愿挂球颜色，仅绘制内置 SVG 插画模式 */
  wishColors?: string[]
  className?: string
  /** 占位模式下叠加在舞台中央的附加内容 */
  children?: ReactNode
}

/** 第 3 轮模型文件约定路径（本轮不请求、不加载任何 .glb） */
export const DEFAULT_MUSIC_BOX_MODEL_URL = '/christmas/models/music-box.glb'

let registeredModelFactory: MusicBoxSceneFactory | null = null

/** 第 3 轮在入口处调用一次注册 Three.js 模型工厂，业务组件无需改动 */
export function registerMusicBoxModelFactory(factory: MusicBoxSceneFactory | null): void {
  registeredModelFactory = factory
}

export function getRegisteredMusicBoxModelFactory(): MusicBoxSceneFactory | null {
  return registeredModelFactory
}

// 默认注册 Three.js 工厂；业务组件未显式传入 mode="model" 时不会触发 three 与 .glb 加载
registerMusicBoxModelFactory(createThreeModelFactory())
