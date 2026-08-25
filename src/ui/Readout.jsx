import { useEffect, useRef } from 'react'
import { scene } from '../scroll'

const FIELDS = [
  { key: 'flux', label: 'CORE FLUX', unit: 'kW', base: 0.4, span: 1.42, dp: 2 },
  { key: 'gap', label: 'GAP', unit: 'mm', base: 1.4, span: -0.06, dp: 3 },
  { key: 'temp', label: 'SHELL', unit: '°C', base: 24.0, span: 7.0, dp: 1 },
  { key: 'integrity', label: 'INTEGRITY', unit: '%', base: 99.1, span: 0.85, dp: 2 },
]

export default function Readout() {
  const cvs = useRef(null)
  const vals = useRef({})

  useEffect(() => {
    const c = cvs.current
    if (!c) return
    const ctx = c.getContext('2d')
    const hist = new Array(140).fill(0.5)
    let raf
    let last = 0

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const r = c.getBoundingClientRect()
      c.width = Math.max(1, r.width * dpr)
      c.height = Math.max(1, r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      if (t - last < 33) return
      last = t

      const a = scene.stage
      // section 3 is the technology panel; energy ramps with proximity to the core section
      const load = Math.max(0.08, Math.min(1, 1 - Math.abs(a - 2.6) / 2.6))
      const time = t / 1000

      const v =
        0.5 +
        Math.sin(time * 2.1) * 0.14 * load +
        Math.sin(time * 5.7 + 1.2) * 0.07 * load +
        Math.sin(time * 13.3) * 0.03 * load +
        (Math.random() - 0.5) * 0.02
      hist.push(v)
      hist.shift()

      const r = c.getBoundingClientRect()
      const w = r.width
      const h = r.height
      ctx.clearRect(0, 0, w, h)

      // grid
      ctx.strokeStyle = 'rgba(140,170,200,0.10)'
      ctx.lineWidth = 1
      for (let i = 1; i < 4; i++) {
        const y = (h / 4) * i
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // trace
      const grad = ctx.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0, 'rgba(95,217,255,0.12)')
      grad.addColorStop(0.55, 'rgba(95,217,255,0.85)')
      grad.addColorStop(1, 'rgba(255,178,113,0.95)')
      ctx.strokeStyle = grad
      ctx.lineWidth = 1.4
      ctx.beginPath()
      for (let i = 0; i < hist.length; i++) {
        const x = (i / (hist.length - 1)) * w
        const y = h - hist[i] * h
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
      }
      ctx.stroke()

      // fill
      ctx.lineTo(w, h)
      ctx.lineTo(0, h)
      ctx.closePath()
      const fg = ctx.createLinearGradient(0, 0, 0, h)
      fg.addColorStop(0, 'rgba(95,217,255,0.16)')
      fg.addColorStop(1, 'rgba(95,217,255,0)')
      ctx.fillStyle = fg
      ctx.fill()

      // head marker
      const hx = w
      const hy = h - hist[hist.length - 1] * h
      ctx.fillStyle = '#FFB271'
      ctx.beginPath()
      ctx.arc(hx - 2, hy, 2.4, 0, Math.PI * 2)
      ctx.fill()

      for (const f of FIELDS) {
        const el = vals.current[f.key]
        if (!el) continue
        const jitter = (Math.sin(time * 3.3 + f.base) + Math.random() * 0.4) * 0.006
        const n = f.base + f.span * load + jitter * (f.span || 1)
        el.textContent = n.toFixed(f.dp)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="readout">
      <div className="roHead">
        <span className="roTitle">CONTAINMENT TELEMETRY</span>
        <span className="roLive"><i />LIVE</span>
      </div>
      <canvas ref={cvs} className="roCanvas" />
      <div className="roGrid">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <span className="roLabel">{f.label}</span>
            <span className="roVal">
              <b ref={(el) => (vals.current[f.key] = el)}>—</b>
              <em>{f.unit}</em>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
