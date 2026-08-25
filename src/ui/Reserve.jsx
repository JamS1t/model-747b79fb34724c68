import { useState } from 'react'

const FINISHES = [
  { id: 'graphite', name: 'Graphite', swatch: '#20242b', note: 'Anodised, matte' },
  { id: 'bone', name: 'Bone', swatch: '#cdc9c0', note: 'Bead-blasted' },
  { id: 'flux', name: 'Flux', swatch: '#5FD9FF', note: 'Limited — 300 cells' },
]

const valid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export default function Reserve() {
  const [email, setEmail] = useState('')
  const [finish, setFinish] = useState('graphite')
  const [state, setState] = useState('idle') // idle | error | sending | done
  const [slot, setSlot] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    if (!valid(email)) {
      setState('error')
      return
    }
    setState('sending')
    setTimeout(() => {
      // deterministic-looking allocation from the address
      let h = 0
      for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) >>> 0
      setSlot(String(400 + (h % 1900)).padStart(4, '0'))
      setState('done')
    }, 900)
  }

  if (state === 'done') {
    return (
      <div className="reserve done" role="status">
        <div className="tick">
          <svg viewBox="0 0 24 24"><path d="M4 12.5l5.2 5.2L20 7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
        </div>
        <h3>Cell #{slot} is held for you.</h3>
        <p>
          A confirmation is on its way to <b>{email}</b>. Finish: <b>{FINISHES.find((f) => f.id === finish).name}</b>.
          Nothing is charged until your cell leaves the bench.
        </p>
        <button className="lineBtn" data-ui onClick={() => { setState('idle'); setEmail('') }}>
          Reserve another
        </button>
      </div>
    )
  }

  return (
    <form className="reserve" onSubmit={submit} noValidate>
      <fieldset className="finishes">
        <legend>Finish</legend>
        {FINISHES.map((f) => (
          <button
            type="button"
            key={f.id}
            data-ui
            className={`finish ${finish === f.id ? 'on' : ''}`}
            aria-pressed={finish === f.id}
            onClick={() => setFinish(f.id)}
          >
            <span className="sw" style={{ background: f.swatch }} />
            <span className="fn">{f.name}</span>
            <span className="fnote">{f.note}</span>
          </button>
        ))}
      </fieldset>

      <div className={`field ${state === 'error' ? 'bad' : ''}`}>
        <input
          data-ui
          type="email"
          inputMode="email"
          placeholder="you@domain.com"
          aria-label="Email address"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle') }}
        />
        <button className="solidBtn" data-ui type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Holding…' : 'Reserve'}
        </button>
      </div>
      <p className="fmeta">
        {state === 'error'
          ? 'That address does not look right — check it and try again.'
          : '$1,290 · refundable · 2,400 cells in the first run'}
      </p>
    </form>
  )
}
