# AETHER — Model 01 Suspension Cell

A launch experience for a fictional personal energy device, built as a scroll-driven
3D product story. The device is generated procedurally in the browser — lathe profiles,
merged detail geometry, and lightformer-based studio lighting. No external 3D assets.

## Run

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production bundle in dist/
npm run preview  # serve the production build
```

## How it is put together

- **`src/three/profiles.js`** — 2D lathe profiles (body, hood, collar) with explicit
  chamfers and fillets, so the silhouette reads as machined rather than primitive.
- **`src/three/Device.jsx`** — the AETHER cell: shell, knurled grip band, recessed
  vents, polished suspension cage, transmissive fused-silica torus, plasma core,
  containment rings. Materials are physical (metalness / clearcoat / anisotropy /
  transmission); the glass falls back to a cheap translucent material on low-power devices.
- **`src/three/Scene.jsx`** — canvas, procedural environment lighting (six lightformers,
  baked once), dust field, contact shadows, and the post chain (bloom, subtle chromatic
  aberration, noise, vignette).
- **`src/three/keyframes.js`** — one camera/device keyframe per page chapter. The scroll
  store produces a continuous `stage` float; the rig interpolates between neighbours.
- **`src/scroll.js`** — Lenis smooth scroll plus a mutable store read inside `useFrame`,
  so nothing in the 3D loop triggers React renders.

## Interaction

- **Scroll** drives camera position, target, lens, device placement, hood opening,
  core intensity, and the containment field — seven distinct compositions.
- **Drag** (mouse or touch) rotates the device with inertia that decays back into the
  scripted rotation. On touch the gesture only claims horizontal movement, so vertical
  scrolling is never blocked.
- **Pointer** parallaxes the camera and lifts the shell's reflectivity near the device.

## Performance notes

- Quality tier is chosen once at boot (viewport + core count). Tier 1 drops transmission,
  contact shadows, chromatic aberration, MSAA, DPR ceiling, and dust count.
- All repeated detail geometry (88 knurl teeth, 20 vents, feet, cage, shards) is merged
  into single buffers at startup.
- `prefers-reduced-motion` disables smooth scroll and entrance animation.
