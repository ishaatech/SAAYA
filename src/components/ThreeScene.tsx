
import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Environment,
  Float,
  Sparkles,
} from '@react-three/drei'
import type { Group, Mesh } from 'three'

function CrystalOrb() {
  const orb = useRef<Group>(null)
  const core = useRef<Mesh>(null)

  useFrame((state, delta) => {
    if (!orb.current) return

    // Gentle mouse-responsive rotation
    orb.current.rotation.y +=
      (state.pointer.x * 0.3 - orb.current.rotation.y) *
      delta * 1.5

    orb.current.rotation.x +=
      (-state.pointer.y * 0.2 - orb.current.rotation.x) *
      delta * 1.5

    if (core.current) {
      core.current.rotation.y += delta * 0.25
    }
  })

  return (
    <Float
      speed={1.2}
      rotationIntensity={0.12}
      floatIntensity={0.3}
    >
      <group ref={orb}>

        {/* Inner energy core */}
        <mesh ref={core}>
          <sphereGeometry args={[0.68, 64, 64]} />
          <meshPhysicalMaterial
            color="#64dcff"
            emissive="#008fc9"
            emissiveIntensity={1.2}
            roughness={0.18}
            metalness={0.35}
            clearcoat={1}
          />
        </mesh>

        {/* Soft inner glow */}
        <mesh scale={0.82}>
          <sphereGeometry args={[0.68, 48, 48]} />
          <meshBasicMaterial
            color="#80eaff"
            transparent
            opacity={0.09}
          />
        </mesh>

        {/* Outer crystal shell */}
        <mesh>
          <sphereGeometry args={[1.05, 96, 96]} />
          <meshPhysicalMaterial
            color="#b5efff"
            metalness={0.12}
            roughness={0.06}
            transmission={0.92}
            thickness={1.5}
            ior={1.25}
            clearcoat={1}
            clearcoatRoughness={0.04}
            transparent
            opacity={0.95}
          />
        </mesh>

        {/* Delicate glass outline */}
        <mesh scale={1.035}>
          <sphereGeometry args={[1.05, 48, 48]} />
          <meshBasicMaterial
            color="#7deaff"
            wireframe
            transparent
            opacity={0.07}
          />
        </mesh>

        {/* Main silver orbital ring */}
        <mesh rotation={[1.1, 0.3, 0.2]}>
          <torusGeometry args={[1.48, 0.009, 16, 160]} />
          <meshStandardMaterial
            color="#d7f4ff"
            metalness={0.95}
            roughness={0.2}
            emissive="#3d9fca"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Cyan orbital ring */}
        <mesh rotation={[0.4, 1.1, 0.8]}>
          <torusGeometry args={[1.62, 0.006, 12, 160]} />
          <meshBasicMaterial
            color="#70e5ff"
            transparent
            opacity={0.7}
          />
        </mesh>

        {/* Small floating light particles */}
        <Sparkles
          count={75}
          scale={4.2}
          size={2.2}
          speed={0.35}
          opacity={0.7}
          color="#8beaff"
        />

      </group>
    </Float>
  )
}

export default function ThreeScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{
        alpha: true,
        antialias: true,
      }}
    >
      <ambientLight intensity={1.2} />

      <pointLight
        position={[3, 3, 4]}
        intensity={35}
        color="#8beaff"
      />

      <pointLight
        position={[-3, -2, 2]}
        intensity={20}
        color="#287dff"
      />

      <pointLight
        position={[0, 3, -3]}
        intensity={15}
        color="#ffffff"
      />

      <Environment preset="studio" />

      <CrystalOrb />
    </Canvas>
  )
}
