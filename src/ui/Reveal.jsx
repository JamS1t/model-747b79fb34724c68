import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onStage } from '../scroll'

/**
 * Entrance reveal driven by the same scroll loop as the 3D scene.
 * Deterministic (and prompt) even when the main thread is busy rendering,
 * which IntersectionObserver callbacks are not.
 */
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)

  const check = () => {
    const el = ref.current
    if (!el) return false
    const r = el.getBoundingClientRect()
    return r.top < window.innerHeight * 0.92 && r.bottom > window.innerHeight * 0.04
  }

  useLayoutEffect(() => {
    if (check()) setOn(true)
  }, [])

  useEffect(() => {
    if (on) return undefined
    return onStage(() => {
      if (check()) setOn(true)
    })
  }, [on])

  return (
    <Tag
      ref={ref}
      className={`rv ${className} ${on ? 'in' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
