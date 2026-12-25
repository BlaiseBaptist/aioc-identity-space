import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Html, Line, Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { AiocCoord, ContextPoint, PRESETS, coordToColor } from '../types/aioc'

interface IdentitySceneProps {
  coord: AiocCoord
  pinnedPoints: ContextPoint[]
  selectedPairIds: [string, string] | null
  showBinaryWall: boolean
  showDropLines: boolean
  showReferenceLandmarks: boolean
  autoRotate: boolean
}

/**
 * Convert AIOC (A, I, O) into Three.js world coordinates (x, y, z):
 * - X: A in [-1, 1] (Masc -1 left, Fem +1 right)
 * - Y: I in [0, 1] (Agender 0 bottom, Full Intensity 1 top)
 * - Z: -O in [0, -1] (On-Spectrum O=0 at front plane z=0, Abinary O=1 at back z=-1)
 */
function toWorld(coord: Pick<AiocCoord, 'a' | 'i' | 'o'>): [number, number, number] {
  return [coord.a, coord.i, -coord.o]
}

function createRadialGlowTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  )
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.7)')
  gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.2)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function CertaintyPoint({
  coord,
  color,
  label,
  isPrimary = true,
}: {
  coord: AiocCoord
  color: string
  label?: string
  isPrimary?: boolean
}) {
  const pos = toWorld(coord)
  const glowTex = useMemo(() => createRadialGlowTexture(), [])

  // C = 1 -> crisp solid sphere, minimal halo
  // C -> 0 -> low opacity core, larger diffuse translucent cloud
  const c = coord.c
  const coreRadius = isPrimary ? 0.042 : 0.032
  const coreOpacity = 0.22 + 0.78 * c
  const innerHaloRadius = coreRadius + (1 - c) * 0.11
  const outerHaloRadius = coreRadius + (1 - c) * 0.24
  const haloOpacity = (1 - c) * 0.28 + 0.04
  const spriteScale = (isPrimary ? 0.22 : 0.16) + (1 - c) * 0.45

  return (
    <group position={pos}>
      {/* Core coordinate sphere */}
      <mesh>
        <sphereGeometry args={[coreRadius, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45 + c * 0.55}
          roughness={0.25}
          metalness={0.1}
          transparent
          opacity={coreOpacity}
        />
      </mesh>

      {/* Inner uncertainty cloud */}
      <mesh>
        <sphereGeometry args={[innerHaloRadius, 24, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={haloOpacity * 1.15}
          depthWrite={false}
        />
      </mesh>

      {/* Outer uncertainty cloud */}
      {c < 0.96 && (
        <mesh>
          <sphereGeometry args={[outerHaloRadius, 24, 24]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={haloOpacity * 0.55}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Soft radial glow sprite */}
      <Billboard>
        <mesh>
          <planeGeometry args={[spriteScale, spriteScale]} />
          <meshBasicMaterial
            map={glowTex}
            color={color}
            transparent
            opacity={0.3 + (1 - c) * 0.45}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </Billboard>

      {label && (
        <Html
          position={[0, outerHaloRadius + 0.06, 0]}
          center
          distanceFactor={4}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-md border border-slate-700/80 bg-slate-900/90 px-2 py-0.5 text-[11px] font-medium text-slate-100 shadow-lg backdrop-blur">
            {label}
          </div>
        </Html>
      )}
    </group>
  )
}

function SpaceLandmarks({
  showBinaryWall,
  isNearAgender,
}: {
  showBinaryWall: boolean
  isNearAgender: boolean
}) {
  // Wireframe bounding box for [-1, 1] x [0, 1] x [0, -1]
  const boxEdges = useMemo(() => {
    const corners: [number, number, number][] = [
      [-1, 0, 0],
      [1, 0, 0],
      [1, 1, 0],
      [-1, 1, 0],
      [-1, 0, -1],
      [1, 0, -1],
      [1, 1, -1],
      [-1, 1, -1],
    ]
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]
    return pairs.map(([i, j]) => [corners[i], corners[j]] as [[number, number, number], [number, number, number]])
  }, [])

  // Floor grid lines at I = 0
  const floorGrid = useMemo(() => {
    const lines: [[number, number, number], [number, number, number]][] = []
    for (let x = -1; x <= 1.001; x += 0.25) {
      lines.push([
        [x, 0, 0],
        [x, 0, -1],
      ])
    }
    for (let z = 0; z >= -1.001; z -= 0.25) {
      lines.push([
        [-1, 0, z],
        [1, 0, z],
      ])
    }
    return lines
  }, [])

  return (
    <group>
      {/* Bounding Box Wireframe */}
      {boxEdges.map((pts, idx) => (
        <Line
          key={`box-${idx}`}
          points={pts}
          color="#475569"
          lineWidth={1}
          transparent
          opacity={0.45}
        />
      ))}

      {/* Highlighted Agender Floor (I = 0) */}
      <mesh position={[0, -0.002, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2, 1]} />
        <meshBasicMaterial
          color={isNearAgender ? '#94a3b8' : '#1e293b'}
          transparent
          opacity={isNearAgender ? 0.35 : 0.45}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {floorGrid.map((pts, idx) => (
        <Line
          key={`grid-${idx}`}
          points={pts}
          color={idx === 4 || idx === 9 ? '#64748b' : '#334155'}
          lineWidth={idx === 4 || idx === 9 ? 1.2 : 0.75}
          transparent
          opacity={0.55}
        />
      ))}

      {/* Agender Singularity origin marker at (0, 0, 0) */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.035, 0.055, 32]} />
        <meshBasicMaterial
          color={isNearAgender ? '#f8fafc' : '#94a3b8'}
          transparent
          opacity={isNearAgender ? 0.9 : 0.45}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Binary-Spectrum Wall (O = 0, front plane z = 0) */}
      {showBinaryWall && (
        <group position={[0, 0.5, 0]}>
          <mesh>
            <planeGeometry args={[2, 1]} />
            <meshBasicMaterial
              color="#8b5cf6"
              transparent
              opacity={0.08}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <Line
            points={[
              [-1, -0.5, 0],
              [1, -0.5, 0],
              [1, 0.5, 0],
              [-1, 0.5, 0],
              [-1, -0.5, 0],
            ]}
            color="#a78bfa"
            lineWidth={1.5}
            transparent
            opacity={0.55}
          />
        </group>
      )}

      {/* Primary Axis Highlights */}
      {/* A-Axis (X) */}
      <Line points={[[-1, 0, 0], [1, 0, 0]]} color="#e2e8f0" lineWidth={1.75} transparent opacity={0.75} />
      {/* I-Axis (Y) at origin */}
      <Line points={[[0, 0, 0], [0, 1, 0]]} color="#cbd5e1" lineWidth={1.5} transparent opacity={0.65} />
      {/* O-Axis (Z) at origin */}
      <Line points={[[0, 0, 0], [0, 0, -1]]} color="#2dd4bf" lineWidth={1.5} transparent opacity={0.65} />

      {/* Axis Labels */}
      <Html position={[-1.14, 0, 0.04]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded bg-sky-950/80 px-1.5 py-0.5 text-[11px] font-semibold text-sky-300 ring-1 ring-sky-500/30">
          Masc (-1)
        </div>
      </Html>
      <Html position={[1.14, 0, 0.04]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded bg-pink-950/80 px-1.5 py-0.5 text-[11px] font-semibold text-pink-300 ring-1 ring-pink-500/30">
          Fem (+1)
        </div>
      </Html>
      <Html position={[0, 1.09, 0]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded bg-slate-900/85 px-1.5 py-0.5 text-[11px] font-semibold text-slate-200 ring-1 ring-slate-600/50">
          Full Intensity (I = 1)
        </div>
      </Html>
      <Html position={[0, -0.09, 0.08]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-slate-700/60">
          Agender Floor (I = 0)
        </div>
      </Html>
      <Html position={[0, 0.02, -1.14]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded bg-teal-950/85 px-1.5 py-0.5 text-[11px] font-semibold text-teal-300 ring-1 ring-teal-500/30">
          Abinary / Off-Spectrum (O = 1)
        </div>
      </Html>
      {showBinaryWall && (
        <Html position={[-0.78, 0.92, 0.02]} center style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded bg-violet-950/70 px-1.5 py-0.5 text-[10px] font-medium text-violet-300 ring-1 ring-violet-500/30">
            Binary-Spectrum Wall (O = 0)
          </div>
        </Html>
      )}
    </group>
  )
}

function DropLines({ coord, color }: { coord: AiocCoord; color: string }) {
  const [x, y, z] = toWorld(coord)

  return (
    <group>
      {/* Vertical drop line to A-O floor (I = 0) */}
      <Line
        points={[
          [x, y, z],
          [x, 0, z],
        ]}
        color={color}
        lineWidth={1.25}
        dashed
        dashSize={0.03}
        gapSize={0.02}
        transparent
        opacity={0.75}
      />
      {/* Floor projection to A-axis (O = 0) */}
      <Line
        points={[
          [x, 0, z],
          [x, 0, 0],
        ]}
        color="#64748b"
        lineWidth={1}
        dashed
        dashSize={0.03}
        gapSize={0.02}
        transparent
        opacity={0.6}
      />
      {/* Floor projection to O-axis (A = 0) */}
      <Line
        points={[
          [x, 0, z],
          [0, 0, z],
        ]}
        color="#64748b"
        lineWidth={1}
        dashed
        dashSize={0.03}
        gapSize={0.02}
        transparent
        opacity={0.6}
      />
      {/* Small floor shadow dot */}
      <mesh position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.022, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} />
      </mesh>
    </group>
  )
}

function ReferenceLandmarks() {
  const landmarks = PRESETS.slice(0, 5)
  return (
    <group>
      {landmarks.map((preset) => {
        const pos = toWorld(preset.coord)
        const color = coordToColor(preset.coord)
        return (
          <group key={preset.id} position={pos}>
            <mesh>
              <sphereGeometry args={[0.018, 16, 16]} />
              <meshBasicMaterial color={color} transparent opacity={0.5} />
            </mesh>
            <Html position={[0, 0.045, 0]} center style={{ pointerEvents: 'none' }}>
              <div className="whitespace-nowrap rounded bg-slate-950/75 px-1.5 py-0.5 text-[10px] text-slate-400 ring-1 ring-slate-800">
                {preset.name}
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

export function IdentityScene({
  coord,
  pinnedPoints,
  selectedPairIds,
  showBinaryWall,
  showDropLines,
  showReferenceLandmarks,
  autoRotate,
}: IdentitySceneProps) {
  const activeColor = coordToColor(coord)

  const pairPoints = useMemo(() => {
    if (!selectedPairIds) return null
    const p1 = pinnedPoints.find((p) => p.id === selectedPairIds[0])
    const p2 = pinnedPoints.find((p) => p.id === selectedPairIds[1])
    if (!p1 || !p2) return null
    return [toWorld(p1.coord), toWorld(p2.coord)] as [[number, number, number], [number, number, number]]
  }, [pinnedPoints, selectedPairIds])

  return (
    <Canvas
      camera={{ position: [1.85, 1.35, 1.75], fov: 42, near: 0.05, far: 50 }}
      dpr={[1, 2]}
      className="h-full w-full"
    >
      <color attach="background" args={['#020617']} />
      <ambientLight intensity={0.7} />
      <pointLight position={[2.5, 3, 2.5]} intensity={1.2} />
      <pointLight position={[-2.5, 1, -2]} intensity={0.5} color="#a78bfa" />

      <group position={[0, -0.35, 0.45]}>
        <SpaceLandmarks
          showBinaryWall={showBinaryWall}
          isNearAgender={coord.i <= 0.05}
        />

        {showReferenceLandmarks && <ReferenceLandmarks />}
        {showDropLines && <DropLines coord={coord} color={activeColor} />}

        {/* Pinned Context Points */}
        {pinnedPoints.map((pt) => (
          <CertaintyPoint
            key={pt.id}
            coord={pt.coord}
            color={pt.color}
            label={pt.label}
            isPrimary={false}
          />
        ))}

        {/* Context Shift Vector Line */}
        {pairPoints && (
          <Line
            points={pairPoints}
            color="#fbbf24"
            lineWidth={2}
            dashed
            dashSize={0.04}
            gapSize={0.025}
          />
        )}

        {/* Active Coordinate */}
        <CertaintyPoint coord={coord} color={activeColor} isPrimary />
      </group>

      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        minDistance={1.2}
        maxDistance={6}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        target={[0, 0.1, -0.05]}
      />
    </Canvas>
  )
}
