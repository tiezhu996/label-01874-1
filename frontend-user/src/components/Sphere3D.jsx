import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/* ─── 单个名字砖块 ─── */
function NameBrick({ name, position, normal, isHighlighted, accentColor, scale, index, total }) {
  const groupRef = useRef()
  const innerRef = useRef()
  const timeRef = useRef(Math.random() * Math.PI * 2)
  const basePos = useMemo(() => new THREE.Vector3(...position), [position])

  // 砖块朝外的四元数
  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 0, 1)
    const dir = new THREE.Vector3(...normal)
    q.setFromUnitVectors(up, dir)
    return q
  }, [normal])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    timeRef.current += delta
    // 呼吸浮动 — 每个砖块相位不同
    const breathe = Math.sin(timeRef.current * 0.8 + index * 0.3) * 0.02
    groupRef.current.position.set(
      basePos.x + normal[0] * breathe,
      basePos.y + normal[1] * breathe,
      basePos.z + normal[2] * breathe,
    )
    // 高亮砖块脉冲
    if (innerRef.current && isHighlighted) {
      const pulse = 1 + Math.sin(timeRef.current * 4) * 0.08
      innerRef.current.scale.set(pulse, pulse, pulse)
    }
  })

  const w = Math.max(name.length * 0.19 * scale + 0.22, 0.72 * scale)
  const h = 0.34 * scale
  const d = 0.07 * scale

  // 根据在球面的位置微调色相，让球体有渐变色彩感
  const hueShift = (index / (total || 1)) * 0.15
  const baseColor = useMemo(() => {
    const c = new THREE.Color(accentColor)
    const hsl = {}
    c.getHSL(hsl)
    c.setHSL((hsl.h + hueShift) % 1, hsl.s * 0.85, hsl.l * 0.7)
    return '#' + c.getHexString()
  }, [accentColor, hueShift])

  const glowColor = useMemo(() => {
    const c = new THREE.Color(accentColor)
    const hsl = {}
    c.getHSL(hsl)
    c.setHSL((hsl.h + hueShift) % 1, Math.min(1, hsl.s * 1.2), Math.min(1, hsl.l * 1.3))
    return '#' + c.getHexString()
  }, [accentColor, hueShift])

  return (
    <group ref={groupRef} position={position}>
      <group quaternion={quaternion} ref={innerRef}>
        {/* 外层发光壳 */}
        <RoundedBox args={[w + 0.06, h + 0.06, d * 0.3]} radius={0.04 * scale} smoothness={4} position={[0, 0, -0.015]}>
          <meshBasicMaterial
            color={isHighlighted ? '#ffffff' : glowColor}
            transparent
            opacity={isHighlighted ? 0.5 : 0.12}
          />
        </RoundedBox>
        {/* 主砖块 */}
        <RoundedBox args={[w, h, d]} radius={0.035 * scale} smoothness={4}>
          <meshPhysicalMaterial
            color={isHighlighted ? '#ffffff' : baseColor}
            emissive={isHighlighted ? accentColor : glowColor}
            emissiveIntensity={isHighlighted ? 1.0 : 0.25}
            metalness={0.15}
            roughness={0.3}
            transparent
            opacity={isHighlighted ? 0.95 : 0.5}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
            side={THREE.DoubleSide}
          />
        </RoundedBox>
        {/* 顶部高光条 */}
        <mesh position={[0, h * 0.38, d / 2 + 0.002]}>
          <planeGeometry args={[w * 0.7, 0.015 * scale]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={isHighlighted ? 0.6 : 0.15} />
        </mesh>
        {/* 文字 */}
        <Text
          position={[0, 0, d / 2 + 0.004]}
          fontSize={0.155 * scale}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.006}
          outlineColor="rgba(0,0,0,0.6)"
        >
          {name}
        </Text>
      </group>
    </group>
  )
}

/* ─── 内部微光粒子环 ─── */
function InnerGlow({ radius, accentColor }) {
  const ring1 = useRef()
  const ring2 = useRef()

  useFrame((_, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.2
    if (ring2.current) ring2.current.rotation.x += delta * 0.15
  })

  return (
    <group>
      <mesh ref={ring1} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.6, 0.008, 8, 80]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.15} />
      </mesh>
      <mesh ref={ring2} rotation={[0.6, 0.4, Math.PI / 3]}>
        <torusGeometry args={[radius * 0.45, 0.006, 8, 80]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.1} />
      </mesh>
      {/* 中心微光球 */}
      <mesh>
        <sphereGeometry args={[radius * 0.15, 24, 24]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.08} />
      </mesh>
    </group>
  )
}

/* ─── 主球体组 ─── */
function NameSphere({ names, isSpinning, speed, scale, highlightNames, accentColor = '#FFD700' }) {
  const groupRef = useRef()
  const targetSpeed = useRef(speed)
  const currentSpeed = useRef(speed)

  useEffect(() => {
    targetSpeed.current = isSpinning ? speed : 0
  }, [isSpinning, speed])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    currentSpeed.current += (targetSpeed.current - currentSpeed.current) * 0.03
    groupRef.current.rotation.y += currentSpeed.current * delta
    groupRef.current.rotation.x += currentSpeed.current * delta * 0.1
  })

  const sphereRadius = 2.8 * scale

  const bricks = useMemo(() => {
    const count = names.length || 1
    const phi = Math.PI * (3 - Math.sqrt(5))
    const pts = []
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1 || 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = phi * i
      const nx = Math.cos(theta) * r
      const ny = y
      const nz = Math.sin(theta) * r
      pts.push({
        position: [nx * sphereRadius, ny * sphereRadius, nz * sphereRadius],
        normal: [nx, ny, nz],
      })
    }
    return pts
  }, [names.length, sphereRadius])

  const highlightSet = useMemo(() => new Set(highlightNames || []), [highlightNames])

  return (
    <group ref={groupRef}>
      <InnerGlow radius={sphereRadius} accentColor={accentColor} />
      {names.map((name, i) => {
        const brick = bricks[i]
        if (!brick) return null
        return (
          <NameBrick
            key={`${name}-${i}`}
            name={name}
            position={brick.position}
            normal={brick.normal}
            isHighlighted={highlightSet.has(name)}
            accentColor={accentColor}
            scale={scale}
            index={i}
            total={names.length}
          />
        )
      })}
    </group>
  )
}

/* ─── 星空粒子 ─── */
function StarField({ color = '#4488ff' }) {
  const count = 500
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40
      arr[i * 3 + 1] = (Math.random() - 0.5) * 40
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40
    }
    return arr
  }, [])

  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.01
      ref.current.rotation.x += delta * 0.003
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color={color} transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

export default function Sphere3D({ names, isSpinning, speed, scale, highlightNames, accentColor, particleColor }) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color={accentColor || '#FFD700'} />
        <pointLight position={[-10, -6, -10]} intensity={0.8} color={particleColor || '#4488ff'} />
        <pointLight position={[0, 10, 0]} intensity={0.5} color="#ffffff" />
        <pointLight position={[0, -8, 5]} intensity={0.4} color={accentColor || '#FFD700'} />

        <NameSphere
          names={names}
          isSpinning={isSpinning}
          speed={speed}
          scale={scale}
          highlightNames={highlightNames}
          accentColor={accentColor}
        />
        <StarField color={particleColor} />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={5}
          maxDistance={18}
          autoRotate={false}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  )
}
