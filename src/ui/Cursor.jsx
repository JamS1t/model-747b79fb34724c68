import { useEffect, useRef } from 'react'
import { scene } from '../scroll'

export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) return
    document.body.classList.add('hasCursor')
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let rx = x
    let ry = y
    let raf

    const move = (e) => {
      x = e.clientX
      y = e.clientY
      const ui = e.target && e.target.closest && e.target.closest('a,button,input,[data-ui]')
      if (ring.current) ring.current.classList.toggle('ui', !!ui)
    }
    const tick = () => {
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
        ring.current.classList.toggle('grab', scene.hover && !scene.dragging)
        ring.current.classList.toggle('hold', scene.dragging)
      }
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
      document.body.classList.remove('hasCursor')
    }
  }, [])

  return (
    <>
      <div className="cursorDot" ref={dot} aria-hidden="true" />
      <div className="cursorRing" ref={ring} aria-hidden="true">
        <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" /></svg>
        <span className="clabel">DRAG</span>
      </div>
    </>
  )
}
