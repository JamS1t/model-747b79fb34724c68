export const SECTIONS = [
  { id: 'hero', scene: 0, num: '00', nav: null },
  { id: 'anatomy', scene: 1, num: '01', nav: 'Anatomy' },
  { id: 'capability', scene: 2, num: '02', nav: 'Capability' },
  { id: 'technology', scene: 3, num: '03', nav: 'Technology' },
  { id: 'specs', scene: 4, num: '04', nav: 'Specification' },
  { id: 'field', scene: 5, num: '05', nav: 'The Field' },
  { id: 'reserve', scene: 6, num: '06', nav: null },
]

export const MODULES = [
  {
    name: 'Shell',
    text: 'One billet of 6061-T6 aluminium, turned and knurled in a single setup so the grain never breaks across the grip.',
    spec: '6061-T6 · anodised graphite · 0.02 mm runout',
  },
  {
    name: 'Collar',
    text: 'Twelve field coils sit under the polished band. They read the core 4,000 times a second and correct it before it moves.',
    spec: '12 coils · 4 kHz solve · 1.4 mm gap',
  },
  {
    name: 'Core',
    text: 'An argon plasma cell in a fused-silica torus. It floats free — no bearing, no contact, nothing to wear out.',
    spec: '400 Wh · argon VII · fused silica',
  },
  {
    name: 'Hood',
    text: 'The upper hood lifts on the same magnetic gate. Underneath, a sapphire lens carries light out without carrying heat.',
    spec: 'sapphire lens · radiant transfer only',
  },
  {
    name: 'Lattice',
    text: 'A containment lattice extends 40 cm past the shell. Set a device inside it and the device charges. That is the whole interface.',
    spec: '40 cm radius · 3 devices · 65 W each',
  },
]

export const CAPABILITIES = [
  {
    title: 'Surge without strain',
    text: 'A suspended core has no internal resistance path to heat up, so peak draw is a matter of field strength, not thermal headroom.',
    value: '1,800',
    unit: 'watts peak',
  },
  {
    title: 'Refill in a coffee',
    text: 'Charge is induced straight into the plasma. There is no chemistry to coax, so the curve stays flat until it is nearly full.',
    value: '22',
    unit: 'minutes to 80%',
  },
  {
    title: 'Silence, structurally',
    text: 'Nothing spins and nothing rubs. The only acoustic signature AETHER has is the room it is sitting in.',
    value: '0',
    unit: 'decibels at 1 m',
  },
  {
    title: 'Charge by proximity',
    text: 'The containment lattice doubles as a delivery field. Three devices inside the radius draw at full rate, simultaneously.',
    value: '3×',
    unit: 'devices at 65 W',
  },
]

export const SPECS = [
  {
    group: 'Cell',
    rows: [
      ['Capacity', '400 Wh (nominal)'],
      ['Chemistry', 'Argon VII plasma, fused-silica torus'],
      ['Cycle life', '1,200 cycles to 90% retention'],
      ['Self-discharge', '0.4% / month'],
    ],
  },
  {
    group: 'Output',
    rows: [
      ['Continuous', '900 W'],
      ['Peak surge', '1,800 W for 30 s'],
      ['Wireless field', '3 devices · 65 W each · 40 cm'],
      ['Ports', '2× USB-C 240 W, 1× AETHER rail'],
    ],
  },
  {
    group: 'Physical',
    rows: [
      ['Mass', '890 g'],
      ['Dimensions', '104 × 104 × 214 mm'],
      ['Shell', '6061-T6, anodised graphite'],
      ['Sealing', 'IP68, 1.5 m / 30 min'],
    ],
  },
  {
    group: 'Environment',
    rows: [
      ['Operating range', '−20 °C to 45 °C'],
      ['Shell temperature', '31 °C maximum'],
      ['Acoustic output', '0 dB (below noise floor)'],
      ['Altitude', 'Rated to 5,500 m'],
    ],
  },
]
