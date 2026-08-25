import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, ContactShadows, AdaptiveDpr } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import Device from './Device'
import { scene as store } from '../scroll'
import { sample } from './keyframes'

/* ---------- drifting dust field ---------- */
function Dust({ count }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.pow(Math.random(), 0.6) * 16
      const a = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(a) * r * (0.6 + Math.random() * 0.6)
      pos[i * 3 + 1] = (Math.random() - 0.45) * 14
      pos[i * 3 + 2] = Math.sin(a) * r * (0.6 + Math.random() * 0.6) - 2
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [count])

  const sprite = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d')
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grd.addColorStop(0, 'rgba(255,255,255,1)')
    grd.addColorStop(0.35, 'rgba(180,225,255,0.5)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, 64, 64)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.rotation.y = t * 0.012
    ref.current.position.y = Math.sin(t * 0.15) * 0.3
    const s = state.scene.userData.aether
    ref.current.material.opacity = 0.16 + (s ? s.field * 0.4 : 0)
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        map={sprite}
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.2}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#9fd2ff"
        toneMapped={false}
      />
    </points>
  )
}

/* ---------- camera + device transform driven by scroll ---------- */
function Rig({ children }) {
  const group = useRef()
  const { camera } = useThree()
  const cur = useRef({
    px: 0, py: 0, cx: 0.9, cy: 0.32, cz: 5, tx: 0, ty: 0,
    ox: 0.62, oy: -0.12, rot: 0.55, tilt: 0.02, fov: 30, first: true,
  })

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    const k = sample(store.stage, store.mobile)
    const c = cur.current

    const px = store.mobile ? 0 : store.raw.x
    const py = store.mobile ? 0 : store.raw.y
    c.px += (px - c.px) * d * 3.2
    c.py += (py - c.py) * d * 3.2

    const ease = c.first ? 1 : Math.min(1, d * 4.2)
    c.first = false

    c.cx += (k.camX - c.cx) * ease
    c.cy += (k.camY - c.cy) * ease
    c.cz += (k.camZ - c.cz) * ease
    c.tx += (k.tgtX - c.tx) * ease
    c.ty += (k.tgtY - c.ty) * ease
    c.ox += (k.objX - c.ox) * ease
    c.oy += (k.objY - c.oy) * ease
    c.rot += (k.rot - c.rot) * ease
    c.tilt += (k.tilt - c.tilt) * ease
    c.fov += (k.fov - c.fov) * ease

    camera.position.set(c.cx + c.px * 0.55, c.cy - c.py * 0.32, c.cz + Math.abs(c.px) * 0.1)
    camera.lookAt(c.tx + c.px * 0.06, c.ty - c.py * 0.05, 0)
    if (Math.abs(camera.fov - c.fov) > 0.01) {
      camera.fov = c.fov
      camera.updateProjectionMatrix()
    }

    if (!store.dragging) {
      store.dragVel *= Math.pow(0.94, d * 60)
      store.drag += store.dragVel * d * 60
      store.drag *= Math.pow(0.988, d * 60)
    }

    if (group.current) {
      const t = state.clock.elapsedTime
      group.current.position.set(c.ox, c.oy, 0)
      group.current.rotation.y = c.rot + store.drag + Math.sin(t * 0.25) * 0.02
      group.current.rotation.z = c.tilt + Math.sin(t * 0.18) * 0.008
      group.current.rotation.x = Math.sin(t * 0.21) * 0.01 - store.raw.y * 0.02
    }

    const prev = state.scene.userData.aether || {}
    state.scene.userData.aether = {
      open: k.open,
      glow: k.glow,
      field: k.field,
      hoverAmt: prev.hoverAmt || 0,
    }

    if (!store.mobile && group.current) {
      const v = group.current.position.clone().project(camera)
      const dx = (store.raw.x - v.x) * (state.size.width / 2)
      const dy = (store.raw.y + v.y) * (state.size.height / 2)
      store.hover = Math.hypot(dx, dy) < Math.min(state.size.width, state.size.height) * 0.3
    }
  })

  return <group ref={group}>{children}</group>
}

function Lighting({ quality }) {
  return (
    <Environment resolution={quality > 1 ? 256 : 128} frames={1}>
      <color attach="background" args={['#05060a']} />
      <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[0, 6, -2]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 8, 1]} />
      <Lightformer form="rect" intensity={5} color="#78d9ff" position={[-5, 1.5, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 9, 1]} />
      <Lightformer form="rect" intensity={2.3} color="#ffb271" position={[5, 0.2, 1.5]} rotation={[0, -Math.PI / 2, 0]} scale={[5, 8, 1]} />
      <Lightformer form="rect" intensity={7} color="#ffffff" position={[-1.6, 2.6, 3.5]} rotation={[0, 0, Math.PI / 5]} scale={[0.4, 7, 1]} />
      <Lightformer form="rect" intensity={3} color="#cfe6ff" position={[2.2, 1.2, 3]} rotation={[0, 0, -Math.PI / 6]} scale={[0.25, 6, 1]} />
      <Lightformer form="ring" intensity={1.1} color="#8f9ec2" position={[0, -3.4, 3]} scale={5} />
    </Environment>
  )
}

export default function Scene({ quality }) {
  const dpr = quality > 1 ? [1, 1.85] : [1, 1.4]
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 30, near: 0.1, far: 90, position: [0.9, 0.32, 5] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = quality > 1 ? 1.05 : 1.22
        gl.setClearColor('#05060a', 1)
      }}
    >
      <fog attach="fog" args={['#05060a', 9, 26]} />
      <Suspense fallback={null}>
        <Lighting quality={quality} />
        <Rig>
          <Device quality={quality} />
        </Rig>
        <Dust count={quality > 1 ? 1400 : 500} />
        {quality > 1 && (
          <ContactShadows position={[0, -0.9, 0]} opacity={0.55} scale={9} blur={2.6} far={3.2} resolution={512} color="#000000" />
        )}
        <EffectComposer multisampling={quality > 1 ? 2 : 0} disableNormalPass>
          <Bloom intensity={quality > 1 ? 0.85 : 0.7} luminanceThreshold={0.36} luminanceSmoothing={0.5} mipmapBlur radius={0.72} />
          {quality > 1 ? (
            <ChromaticAberration offset={[0.0006, 0.0009]} radialModulation modulationOffset={0.35} blendFunction={BlendFunction.NORMAL} />
          ) : null}
          <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
          <Vignette eskil={false} offset={0.16} darkness={0.92} />
        </EffectComposer>
      </Suspense>
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
