import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { RoughNotation } from 'react-rough-notation'

interface HandDrawnProps {
  children: ReactNode
  type: 'underline' | 'circle'
  color: string
  /** 延迟出现，默认 250ms，保证页面布局稳定后再测量绘制 */
  delayMs?: number
}

/**
 * 包裹 react-rough-notation 的 StrictMode 安全层：
 * 初次挂载（含 StrictMode 双重挂载周期）始终以 show=false 渲染，
 * 待挂载完成后置为 true，只触发一次 showAnnotation 定时器；
 * 组件卸载时库内 annotation.remove() 会移除注入的 <svg class="rough-annotation">。
 */
export function HandDrawn({
  children,
  type,
  color,
  delayMs = 250,
}: HandDrawnProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), delayMs)
    return () => window.clearTimeout(timer)
  }, [delayMs])

  return (
    <span className="whitespace-nowrap">
      <RoughNotation
        type={type}
        color={color}
        show={show}
        strokeWidth={1.4}
        iterations={type === 'circle' ? 2 : 1}
        padding={type === 'circle' ? [4, 8, 4, 8] : [1, 2, 3, 2]}
        animationDuration={1100}
      >
        {children}
      </RoughNotation>
    </span>
  )
}
