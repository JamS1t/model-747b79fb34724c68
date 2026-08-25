import Lenis from 'lenis'

// Single mutable store read inside useFrame — no React re-renders per frame.
export const scene = {
  stage: 0,        // continuous float across sections (0 .. N-1)
  progress: 0,     // 0..1 whole document
  velocity: 0,
  pointer: { x: 0, y: 0 },   // -1..1 normalised, damped in the scene
  raw: { x: 0, y: 0 },
  drag: 0,                    // accumulated manual rotation (radians)
  dragVel: 0,
  dragging: false,
  hover: false,
  mobile: false,
  reduced: false,
}

let lenis = null
let sections = []
const listeners = new Set()

export function onStage(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function measure() {
  sections = Array.from(document.querySelectorAll('[data-scene]')).map((el) => ({
    el,
    inner: el.querySelector(':scope > .inner'),
    index: Number(el.dataset.scene),
  }))
}

let lastIndex = -1

function compute() {
  if (!sections.length) return
  const vh = window.innerHeight
  const y = window.scrollY
  let stage = 0
  let found = false

  // Each section owns a scroll track. `stage` walks continuously from one
  // keyframe to the next as that track is consumed. The pinned frame also
  // fades out over the last of its track so neighbouring chapters hand over
  // cleanly instead of overlapping as the sticky releases.
  for (let i = 0; i < sections.length; i++) {
    const el = sections[i].el
    const r = el.getBoundingClientRect()
    const top = r.top + y
    const track = Math.max(r.height - vh, vh * 0.75)
    const t = (y - top) / track

    if (!found && t < 1) {
      stage = sections[i].index + Math.max(0, t)
      found = true
    } else if (!found) {
      stage = sections[i].index + 1
    }

    const inner = sections[i].inner
    if (inner) {
      // soften only the very end of the track so the hand-over reads as a
      // dissolve rather than a hard cut, without leaving a blank stretch
      const o = t > 0.94 ? Math.max(0, (1 - t) / 0.06) : 1
      if (inner._o !== o) {
        inner._o = o
        inner.style.opacity = o
      }
    }
  }

  scene.stage = Math.max(0, Math.min(sections.length - 1, stage))
  const max = document.documentElement.scrollHeight - vh
  scene.progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0

  const idx = Math.max(0, Math.min(sections.length - 1, Math.floor(scene.stage)))
  if (idx !== lastIndex) lastIndex = idx
  listeners.forEach((fn) => fn(idx, scene.progress))
}

let inited = false

export function initScroll() {
  if (inited) return
  inited = true
  scene.mobile = window.matchMedia('(max-width: 860px)').matches
  scene.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  measure()
  compute()

  if (!scene.reduced) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.95 })
    lenis.on('scroll', (e) => {
      scene.velocity = e.velocity || 0
      compute()
    })
    const raf = (time) => {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
  }
  window.addEventListener('scroll', compute, { passive: true })

  window.addEventListener('resize', () => {
    scene.mobile = window.matchMedia('(max-width: 860px)').matches
    measure()
    compute()
  })

  window.addEventListener('pointermove', (e) => {
    scene.raw.x = (e.clientX / window.innerWidth) * 2 - 1
    scene.raw.y = (e.clientY / window.innerHeight) * 2 - 1
  })

  // late measure once fonts/layout settle
  setTimeout(() => { measure(); compute() }, 250)
  setTimeout(() => { measure(); compute() }, 900)
  window.addEventListener('load', () => { measure(); compute() })
}

export function scrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
