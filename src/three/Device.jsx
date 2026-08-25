import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bodyProfile, capProfile, collarProfile, lathe } from './profiles'
import { scene } from '../scroll'

const CY = new THREE.Color('#5FD9FF')
const AM = new THREE.Color('#FFB271')
const VI = new THREE.Color('#9A8CFF')

/* merged detail geometry: knurl teeth, milled vents, machined feet */
function detailGeometry() {
  const parts = []

  const tooth = new THREE.BoxGeometry(0.014, 0.128, 0.026)
  for (let i = 0; i < 88; i++) {
    const a = (i / 88) * Math.PI * 2
    const g = tooth.clone()
    g.rotateY(-a)
    g.translate(Math.sin(a) * 0.503, 0.402, Math.cos(a) * 0.503)
    parts.push(g)
  }

  const pad = new THREE.CylinderGeometry(0.055, 0.05, 0.022, 20)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4
    const g = pad.clone()
    g.translate(Math.sin(a) * 0.33, -0.011, Math.cos(a) * 0.33)
    parts.push(g)
  }
  return mergeGeometries(parts, false)
}

/* recessed cooling slots */
function ventGeometry() {
  const parts = []
  const vent = new THREE.BoxGeometry(0.028, 0.235, 0.03)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    const g = vent.clone()
    g.rotateY(-a)
    g.translate(Math.sin(a) * 0.5, 0.7, Math.cos(a) * 0.5)
    parts.push(g)
  }
  return mergeGeometries(parts, false)
}

/* suspension cage: three polished arcs cradling the core */
function cageGeometry() {
  const parts = []
  for (let i = 0; i < 3; i++) {
    const g = new THREE.TorusGeometry(0.415, 0.011, 8, 48, Math.PI * 0.62)
    g.rotateZ(-Math.PI * 0.31)
    g.rotateY((i / 3) * Math.PI * 2)
    parts.push(g)
  }
  return mergeGeometries(parts, false)
}

/* orbiting shards */
function shardGeometry() {
  const parts = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const g = new THREE.BoxGeometry(0.098, 0.006, 0.028)
    g.rotateZ(0.35)
    g.rotateY(-a)
    g.translate(Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6)
    parts.push(g)
  }
  return mergeGeometries(parts, false)
}

export default function Device({ quality }) {
  const capG = useRef()
  const coreG = useRef()
  const plasma = useRef()
  const halo = useRef()
  const glowShell = useRef()
  const seam = useRef()
  const shards = useRef()
  const fieldA = useRef()
  const fieldB = useRef()
  const lensRing = useRef()
  const statusBar = useRef()

  const geos = useMemo(
    () => ({
      body: lathe(bodyProfile, quality > 1 ? 160 : 96),
      cap: lathe(capProfile, quality > 1 ? 160 : 96),
      collar: lathe(collarProfile, quality > 1 ? 128 : 80),
      detail: detailGeometry(),
      vents: ventGeometry(),
      cage: cageGeometry(),
      shard: shardGeometry(),
    }),
    [quality]
  )

  const mats = useMemo(() => {
    const shell = new THREE.MeshPhysicalMaterial({
      color: '#191c22',
      metalness: 1,
      roughness: 0.3,
      clearcoat: 0.7,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.25,
      anisotropy: 0.6,
      anisotropyRotation: Math.PI / 2,
    })
    const polish = new THREE.MeshPhysicalMaterial({
      color: '#c3ccd6',
      metalness: 1,
      roughness: 0.13,
      envMapIntensity: 1.6,
      clearcoat: 1,
    })
    const satin = new THREE.MeshPhysicalMaterial({
      color: '#252a32',
      metalness: 1,
      roughness: 0.46,
      envMapIntensity: 0.75,
    })
    const dark = new THREE.MeshStandardMaterial({ color: '#07090d', metalness: 0.75, roughness: 0.7 })
    const glass =
      quality > 1
        ? new THREE.MeshPhysicalMaterial({
            color: '#dff3ff',
            metalness: 0,
            roughness: 0.04,
            transmission: 1,
            thickness: 0.55,
            ior: 1.62,
            envMapIntensity: 1.4,
            transparent: true,
            iridescence: 0.7,
            iridescenceIOR: 1.9,
            clearcoat: 1,
            attenuationColor: new THREE.Color('#5FD9FF'),
            attenuationDistance: 1.2,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#9fd8ee',
            metalness: 0.15,
            roughness: 0.12,
            transparent: true,
            opacity: 0.42,
            envMapIntensity: 1.4,
          })
    const emissive = new THREE.MeshBasicMaterial({ color: CY.clone(), toneMapped: false })
    const glow = new THREE.MeshBasicMaterial({
      color: CY.clone(),
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
    })
    const line = new THREE.MeshBasicMaterial({
      color: CY.clone(),
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
    return { shell, polish, satin, dark, glass, emissive, glow, line }
  }, [quality])

  const tmp = useMemo(() => new THREE.Color(), [])

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    const s = state.scene.userData.aether
    if (!s) return
    const { open, glow } = s
    const t = state.clock.elapsedTime

    if (capG.current) {
      capG.current.position.y = 1.124 + open * 0.44
      capG.current.rotation.y = open * 0.42 + Math.sin(t * 0.4) * 0.01
    }
    if (coreG.current) {
      coreG.current.position.y = 1.3 + open * 0.075 + Math.sin(t * 1.15) * (0.012 + open * 0.022)
      coreG.current.rotation.y = t * (0.22 + open * 0.45)
      coreG.current.rotation.z = Math.sin(t * 0.6) * 0.05 * open
    }
    if (shards.current) {
      shards.current.rotation.y = -t * 0.55
      shards.current.rotation.x = Math.sin(t * 0.4) * 0.25
      const o = open * 0.9
      shards.current.scale.setScalar(0.55 + o * 0.5)
      shards.current.material.opacity = 0.15 + o * 0.55
    }

    const heat = Math.min(1, glow * 1.05)
    tmp.copy(CY).lerp(AM, Math.pow(heat, 1.6) * 0.75)
    const pulse = 0.86 + Math.sin(t * 2.1) * 0.07 + Math.sin(t * 5.3) * 0.03

    if (plasma.current) {
      plasma.current.material.color.copy(tmp).multiplyScalar(0.55 + glow * 1.25 * pulse)
      plasma.current.scale.setScalar(0.9 + glow * 0.22 + Math.sin(t * 3.1) * 0.015)
    }
    if (glowShell.current) {
      glowShell.current.material.color.copy(tmp)
      glowShell.current.material.opacity = 0.05 + glow * 0.17 * pulse
      glowShell.current.scale.setScalar(1 + glow * 0.28)
    }
    if (halo.current) {
      halo.current.material.color.copy(tmp)
      halo.current.material.opacity = 0.14 + glow * 0.5
      halo.current.rotation.z = t * 0.7
    }
    if (seam.current) {
      seam.current.material.color.copy(tmp)
      seam.current.material.opacity = 0.25 + glow * 0.55
    }
    if (lensRing.current) {
      lensRing.current.material.color.copy(tmp)
      lensRing.current.material.opacity = 0.3 + glow * 0.6
    }
    if (statusBar.current) {
      statusBar.current.material.color.copy(tmp).multiplyScalar(0.6 + glow)
    }

    const f = s.field
    const rings = [
      [fieldA, 1],
      [fieldB, -1.4],
    ]
    for (let i = 0; i < rings.length; i++) {
      const m = rings[i][0].current
      const dir = rings[i][1]
      if (!m) continue
      m.visible = f > 0.01
      m.material.opacity = f * 0.16
      m.material.color.copy(tmp)
      m.rotation.x = Math.PI / 2 + Math.sin(t * 0.22 * dir) * 0.2
      m.rotation.y = t * 0.18 * dir
      m.scale.setScalar(1 + Math.sin(t * 0.9 + dir) * 0.02)
    }

    const target = scene.hover ? 1 : 0
    s.hoverAmt = (s.hoverAmt || 0) + (target - (s.hoverAmt || 0)) * d * 5
    mats.shell.envMapIntensity = 1.25 + s.hoverAmt * 0.5
  })

  return (
    <group position={[0, -0.94, 0]} scale={[0.78, 1.12, 0.78]}>
      <mesh geometry={geos.body} material={mats.shell} castShadow receiveShadow />
      <mesh geometry={geos.detail} material={mats.satin} />
      <mesh geometry={geos.vents} material={mats.dark} />
      <mesh geometry={geos.collar} material={mats.polish} position={[0, 1.05, 0]} />

      <mesh ref={seam} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.4735, 0.0075, 8, 96]} />
        <primitive object={mats.line.clone()} attach="material" />
      </mesh>

      <mesh material={mats.polish} position={[0, 0.2, 0.505]}>
        <boxGeometry args={[0.16, 0.052, 0.016]} />
      </mesh>
      <mesh ref={statusBar} position={[0, 0.2, 0.516]}>
        <boxGeometry args={[0.1, 0.008, 0.014]} />
        <meshBasicMaterial color={CY} toneMapped={false} />
      </mesh>

      <group ref={coreG} position={[0, 1.3, 0]}>
        <mesh geometry={geos.cage} material={mats.polish} />
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.glass}>
          <torusGeometry args={[0.335, 0.078, 24, 96]} />
        </mesh>
        <mesh ref={plasma}>
          <icosahedronGeometry args={[0.135, 4]} />
          <primitive object={mats.emissive} attach="material" />
        </mesh>
        <mesh ref={glowShell}>
          <sphereGeometry args={[0.3, 24, 24]} />
          <primitive object={mats.glow} attach="material" />
        </mesh>
        <mesh ref={halo} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.245, 0.0045, 6, 96]} />
          <primitive object={mats.line.clone()} attach="material" />
        </mesh>
        <mesh ref={shards} geometry={geos.shard}>
          <meshBasicMaterial
            color={VI}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      <group ref={capG} position={[0, 1.124, 0]}>
        <mesh geometry={geos.cap} material={mats.shell} castShadow />
        <mesh material={mats.glass} position={[0, 0.578, 0]}>
          <cylinderGeometry args={[0.135, 0.15, 0.026, 48]} />
        </mesh>
        <mesh ref={lensRing} position={[0, 0.586, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.152, 0.006, 8, 64]} />
          <primitive object={mats.line.clone()} attach="material" />
        </mesh>
        <mesh material={mats.dark} position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.415, 0.415, 0.02, 48]} />
        </mesh>
      </group>

      <mesh ref={fieldA} position={[0, 1.28, 0]}>
        <torusGeometry args={[0.86, 0.0032, 6, 140]} />
        <meshBasicMaterial transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={fieldB} position={[0, 1.28, 0]}>
        <torusGeometry args={[0.66, 0.0028, 6, 140]} />
        <meshBasicMaterial transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}
