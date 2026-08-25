import { useEffect, useRef, useState, useCallback } from 'react'
import Scene from './three/Scene'
import { scene as store, initScroll, scrollTo, onStage } from './scroll'
import { SECTIONS, MODULES, CAPABILITIES, SPECS } from './content'
import Cursor from './ui/Cursor'
import Reveal from './ui/Reveal'
import Readout from './ui/Readout'
import Reserve from './ui/Reserve'

/* --------------------------------------------------------------- drag ---- */
function useDeviceDrag() {
  useEffect(() => {
    let id = null
    let sx = 0
    let sy = 0
    let lx = 0
    let axis = null
    let last = performance.now()

    const isUI = (t) => !!(t && t.closest && t.closest('a,button,input,textarea,select,[data-ui]'))

    const down = (e) => {
      if (id !== null || isUI(e.target)) return
      id = e.pointerId
      sx = lx = e.clientX
      sy = e.clientY
      axis = e.pointerType === 'mouse' ? 'x' : null
      store.dragVel = 0
      last = performance.now()
    }
    const move = (e) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - sx
      const dy = e.clientY - sy
      if (axis === null) {
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        else return
      }
      if (axis !== 'x') return
      if (!store.dragging && Math.abs(dx) > 4) {
        store.dragging = true
        document.body.classList.add('dragging')
      }
      if (!store.dragging) return
      const now = performance.now()
      const step = (e.clientX - lx) * 0.006
      store.drag += step
      const dt = Math.max(8, now - last)
      store.dragVel = step * (16 / dt)
      lx = e.clientX
      last = now
    }
    const up = (e) => {
      if (e.pointerId !== id) return
      id = null
      axis = null
      store.dragging = false
      document.body.classList.remove('dragging')
    }

    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    window.addEventListener('pointercancel', up, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])
}

/* ---------------------------------------------------------------- nav ---- */
function Nav({ active }) {
  const [open, setOpen] = useState(false)
  const bar = useRef(null)

  useEffect(
    () =>
      onStage((_, p) => {
        if (bar.current) bar.current.style.transform = `scaleX(${p})`
      }),
    []
  )

  const go = useCallback((sel) => {
    setOpen(false)
    requestAnimationFrame(() => scrollTo(sel))
  }, [])

  return (
    <>
      <header className={`nav ${active > 0 ? 'solid' : ''}`}>
        <button className="mark" data-ui onClick={() => go('#hero')} aria-label="AETHER home">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="14" cy="14" r="3.4" fill="currentColor" />
            <path d="M14 1.5v5M14 21.5v5M1.5 14h5M21.5 14h5" stroke="currentColor" strokeWidth="1.1" />
          </svg>
          <span>AETHER</span>
        </button>

        <nav className="links" aria-label="Sections">
          {SECTIONS.filter((s) => s.nav).map((s) => (
            <button key={s.id} data-ui className={active === s.scene ? 'on' : ''} onClick={() => go(`#${s.id}`)}>
              <i>{s.num}</i>
              {s.nav}
            </button>
          ))}
        </nav>

        <div className="navRight">
          <button className="ghost" data-ui onClick={() => go('#reserve')}>
            Reserve
          </button>
          <button
            className={`burger ${open ? 'on' : ''}`}
            data-ui
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
        <div className="navProgress">
          <i ref={bar} />
        </div>
      </header>

      <div className={`sheet ${open ? 'on' : ''}`} data-ui>
        <ul>
          {SECTIONS.filter((s) => s.nav).map((s, i) => (
            <li key={s.id} style={{ transitionDelay: `${60 + i * 45}ms` }}>
              <button data-ui onClick={() => go(`#${s.id}`)}>
                <i>{s.num}</i>
                {s.nav}
              </button>
            </li>
          ))}
        </ul>
        <button className="solidBtn" data-ui onClick={() => go('#reserve')}>
          Reserve AETHER
        </button>
      </div>
    </>
  )
}

/* -------------------------------------------------------------- pages ---- */
export default function App() {
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const [quality] = useState(() => {
    const mobile = window.matchMedia('(max-width: 860px)').matches
    const weak = (navigator.hardwareConcurrency || 4) <= 4
    return mobile || weak ? 1 : 2
  })
  const [moduleIdx, setModuleIdx] = useState(0)

  useDeviceDrag()

  useEffect(() => {
    initScroll()
    return onStage((i) => setActive(i))
  }, [])

  // anatomy module highlight, tied to sub-progress of the anatomy section
  useEffect(() => {
    const el = document.querySelector('#anatomy')
    if (!el) return
    let raf
    const tick = () => {
      const r = el.getBoundingClientRect()
      const t = (window.innerHeight * 0.5 - r.top) / Math.max(r.height, 1)
      const i = Math.max(0, Math.min(MODULES.length - 1, Math.floor(t * MODULES.length * 1.001)))
      setModuleIdx((p) => (p === i ? p : i))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1150)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <Cursor />

      <div className={`loader ${ready ? 'done' : ''}`} aria-hidden={ready}>
        <div className="loaderInner">
          <span className="lmark">AETHER</span>
          <div className="lbar">
            <i />
          </div>
          <span className="lmeta">CALIBRATING SUSPENSION FIELD</span>
        </div>
      </div>

      <div className="canvasHost">
        <Scene quality={quality} />
      </div>
      <div className="grain" aria-hidden="true" />

      <Nav active={active} />

      <main className={ready ? 'lit' : ''}>
        {/* ---------------------------------------------------- 0 · HERO */}
        <section id="hero" data-scene="0" className="hero">
          <div className="heroCopy">
            <p className="eyebrow">
              <i />
              MODEL 01 — SUSPENSION CELL
            </p>
            <h1>
              <span className="l">Personal</span>
              <span className="l">energy,</span>
              <span className="l accentText">suspended.</span>
            </h1>
            <p className="lede">
              A 400 watt-hour argon plasma core, held in a magnetic field so it never touches the
              shell that carries it. No fans. No heat. No sound.
            </p>
            <div className="heroActions">
              <button className="solidBtn" data-ui onClick={() => scrollTo('#anatomy')}>
                Explore the cell
              </button>
              <button className="lineBtn" data-ui onClick={() => scrollTo('#reserve')}>
                Reserve — $1,290
              </button>
            </div>
          </div>

          <div className="heroFoot">
            <div className="ticker">
              {['400 Wh', '890 g', '0 dB', '1,800 W surge', '1,200 cycles', 'IP68'].map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <p className="hint">
              <span className="dot" /> drag to rotate — scroll to disassemble
            </p>
          </div>
        </section>

        {/* ------------------------------------------------- 1 · ANATOMY */}
        <section id="anatomy" data-scene="1" className="chapter anatomy">
          <div className="inner">
            <Reveal className="secHead">
              <p className="eyebrow">
                <i />
                01 — ANATOMY
              </p>
              <h2>Five parts. One field.</h2>
            </Reveal>
            <ol className="modules">
              {MODULES.map((m, i) => (
                <li key={m.name} className={i === moduleIdx ? 'on' : ''}>
                  <span className="mi">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{m.name}</h3>
                    <p>{m.text}</p>
                    <span className="mspec">{m.spec}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------------------------- 2 · CAPABILITY */}
        <section id="capability" data-scene="2" className="chapter capability">
          <div className="inner">
            <Reveal className="secHead wide">
              <p className="eyebrow">
                <i />
                02 — CAPABILITY
              </p>
              <h2>What a suspended core makes possible.</h2>
            </Reveal>
            <div className="cards">
              {CAPABILITIES.map((c, i) => (
                <Reveal as="article" className="card" key={c.title} delay={i * 90}>
                  <span className="cnum">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <div className="cfig">
                    <strong>{c.value}</strong>
                    <em>{c.unit}</em>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------- 3 · TECHNOLOGY */}
        <section id="technology" data-scene="3" className="chapter technology">
          <div className="inner">
            <div className="techGrid">
              <Reveal className="techCopy">
                <p className="eyebrow">
                  <i />
                  03 — TECHNOLOGY
                </p>
                <h2>The core never touches anything.</h2>
                <p className="lede">
                  Twelve field coils in the collar hold the plasma cell in a 1.4&nbsp;mm vacuum gap.
                  Nothing rubs, nothing wears, nothing needs cooling — the only moving part in AETHER
                  is the light inside it.
                </p>
                <ul className="bullets">
                  <li>
                    <b>Zero-contact suspension</b> — no bearings, no degradation path.
                  </li>
                  <li>
                    <b>Adaptive containment</b> — the lattice re-solves 4,000 times a second.
                  </li>
                  <li>
                    <b>Thermal hood</b> — radiant transfer only; the shell stays at 31°C.
                  </li>
                </ul>
              </Reveal>
              <Reveal className="techPanel" delay={120}>
                <Readout />
              </Reveal>
            </div>
          </div>
        </section>

        {/* --------------------------------------------------- 4 · SPECS */}
        <section id="specs" data-scene="4" className="chapter specs">
          <div className="inner">
            <Reveal className="secHead">
              <p className="eyebrow">
                <i />
                04 — SPECIFICATION
              </p>
              <h2>Measured, not marketed.</h2>
            </Reveal>
            <div className="specTable">
              {SPECS.map((group, gi) => (
                <Reveal className="specGroup" key={group.group} delay={gi * 70}>
                  <h4>{group.group}</h4>
                  <dl>
                    {group.rows.map((r) => (
                      <div key={r[0]}>
                        <dt>{r[0]}</dt>
                        <dd>{r[1]}</dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------- 5 · IMMERSIVE */}
        <section id="field" data-scene="5" className="chapter immersive">
          <div className="inner">
            <Reveal className="statement">
              <p className="eyebrow">
                <i />
                05 — THE FIELD
              </p>
              <blockquote>
                We stopped asking how much energy a thing could <em>store</em>, and started asking how{' '}
                <em>still</em> it could hold it.
              </blockquote>
              <p className="attr">Ines Vaher — Principal Physicist, AETHER Labs</p>
            </Reveal>
            <div className="statGrid">
              {[
                ['1.4 mm', 'suspension gap'],
                ['4,000 Hz', 'containment solve rate'],
                ['31 °C', 'maximum shell temperature'],
                ['0 dB', 'measured at 1 metre'],
              ].map(([v, l], i) => (
                <Reveal className="stat" key={l} delay={i * 80}>
                  <strong>{v}</strong>
                  <span>{l}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- 6 · CTA */}
        <section id="reserve" data-scene="6" className="chapter cta">
          <div className="inner">
            <Reveal className="ctaInner">
              <p className="eyebrow">
                <i />
                06 — RESERVE
              </p>
              <h2>First run: 2,400 cells.</h2>
              <p className="lede">
                Hand-finished in Tallinn. Reservations ship in order of placement, beginning Q2. No
                charge until your cell is assigned.
              </p>
              <Reserve />
            </Reveal>
          </div>
        </section>

        <footer className="foot">
          <div className="footTop">
            <span className="mark small">
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <circle cx="14" cy="14" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="14" cy="14" r="3.4" fill="currentColor" />
              </svg>
              AETHER
            </span>
            <p>Suspension cell — Model 01. Designed in Tallinn, assembled in Tallinn.</p>
          </div>
          <div className="footBot">
            <span>© 2026 AETHER LABS OÜ</span>
            <span>A fictional product, built as a rendering study.</span>
          </div>
        </footer>
      </main>
    </>
  )
}
