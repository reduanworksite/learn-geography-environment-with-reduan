import { useMemo, useRef, useState } from 'react' ;
import type { ReactNode } from 'react' ;
import { Canvas, useFrame } from '@react-three/fiber' ;
import { OrbitControls, Html, Bounds } from '@react-three/drei' ;
import * as THREE from 'three' ;
import { makeEarthTexture, useRealEarthTextures } from './Earth' ;
import type { ModelKind } from '../data/topicModels' ;

const PALETTE = ['#059669' , '#0284c7' , '#d97706' , '#dc2626' , '#7c3aed' , '#0891b2' , '#65a30d' , '#db2777' ];

/* ---------- Shared helpers ---------- */
function Lbl({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  return (
    <Html position={position} center>
      <span className="whitespace-nowrap rounded bg-emerald-900/80 px-2 py-0.5 text-[11px] text-white" >{children}</span>
    </Html>
  );
}

function Node({ position, color, label, size = 0.28 }: { position: [number, number, number]; color: string; label?: string; size?: number }) {
  return (
    <group position={position}>
      <mesh><sphereGeometry args={[size, 24, 24]} /><meshStandardMaterial color={color} /></mesh>
      {label ? <Lbl position={[0, size + 0.4, 0]}>{label}</Lbl> : null}
    </group>
  );
}

/** Thin cylinder connecting two points. */
function Link({ a, b, color = '#94a3b8' }: { a: [number, number, number]; b: [number, number, number]; color?: string }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const pos = va.clone().add(vb).multiplyScalar(0.5);
    return { pos, quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[0.03, 0.03, len, 6]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

/** Cone arrow pointing horizontally; yaw rotates it around Y (yaw=PI/2 points +X). */
function Arrow({ position, yaw = 0, color = '#f59e0b' }: { position: [number, number, number]; yaw?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.5, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

/* ---------- River valley / meander / delta model ---------- */
function RiverTerrain() {
  const group = useRef<THREE.Group>(null);
  useFrame((s) => { if (group.current) group.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.08) * 0.15; });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.4, 0.55, -1.6),
    new THREE.Vector3(-1.8, 0.42, -0.6),
    new THREE.Vector3(-0.6, 0.3, 0.7),
    new THREE.Vector3(0.8, 0.22, -0.5),
    new THREE.Vector3(2.0, 0.15, 0.8),
    new THREE.Vector3(3.4, 0.1, 0.2),
  ]);
  return (
    <group ref={group}>
      {/* terrain base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[8, 5, 1, 1]} />
        <meshStandardMaterial color="#86efac"/>
      </mesh>
      {/* mountain (upper course) */}
      <mesh position={[-3.2, 0.45, -1.4]}>
        <coneGeometry args={[1.1, 1.6, 6]} />
        <meshStandardMaterial color="#166534"flatShading />
      </mesh>
      <mesh position={[-3.2, 1.15, -1.4]}>
        <coneGeometry args={[0.35, 0.5, 6]} />
        <meshStandardMaterial color="#f0fdf4"flatShading />
      </mesh>
      {/* river tube */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.16, 10, false]} />
        <meshStandardMaterial color="#0284c7"roughness={0.2} />
      </mesh>
      {/* delta fan */}
      <mesh position={[3.6, 0.06, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.9, 24, 0, Math.PI]} />
        <meshStandardMaterial color="#d4af37"/>
      </mesh>
      <Html position={[-3.2, 1.9, -1.4]} center><span className="rounded bg-emerald-900/80 px-2 py-0.5 text-[11px] text-white" >উৎস • Source</span></Html>
      <Html position={[0.8, 0.7, -0.5]} center><span className="rounded bg-emerald-900/80 px-2 py-0.5 text-[11px] text-white" >মিয়ান্ডার • Meander</span></Html>
      <Html position={[3.6, 0.5, 0.3]} center><span className="rounded bg-emerald-900/80 px-2 py-0.5 text-[11px] text-white" >বদ্বীপ • Delta</span></Html>
    </group>
  );
}

/* ---------- Monsoon circulation model ---------- */
function MonsoonGlobe() {
  const real = useRealEarthTextures();
  const fallback = useMemo(() => makeEarthTexture(), []);
  const arrows = useRef<THREE.Group>(null);
  useFrame((s) => { if (arrows.current) arrows.current.rotation.y = s.clock.elapsedTime * 0.1; });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1.5, 48, 48]} />
        <meshStandardMaterial map={real ? real.day : fallback} roughness={0.9} />
      </mesh>
      <group ref={arrows}>
        {/* SW monsoon arrows (cones pointing NE) */}
        {[-0.7, 0, 0.7].map((z, i) => (
          <mesh key={i} position={[-0.4, -0.9 + i * 0.15, z]} rotation={[0, 0, -0.9]}>
            <coneGeometry args={[0.09, 0.55, 10]} />
            <meshStandardMaterial color="#fbbf24"emissive="#b45309"emissiveIntensity={0.4} />
          </mesh>
        ))}
        {/* clouds */}
        {[[0.9, 0.9, 0.4], [1.2, 0.6, -0.5], [0.6, 1.1, -0.9]].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <sphereGeometry args={[0.28, 16, 16]} />
            <meshStandardMaterial color="#ffffff"transparent opacity={0.92} />
          </mesh>
        ))}
        {/* rain drops */}
        {[[0.9, 0.35, 0.4], [1.2, 0.1, -0.5]].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.02, 0.02, 0.4, 6]} />
            <meshStandardMaterial color="#38bdf8"/>
          </mesh>
        ))}
        <Html position={[0.9, 1.5, 0.4]} center><span className="rounded bg-sky-900/80 px-2 py-0.5 text-[11px] text-white" >মেঘ • Cloud</span></Html>
        <Html position={[-0.4, -1.5, 0]} center><span className="rounded bg-amber-700/80 px-2 py-0.5 text-[11px] text-white" >দক্ষিণ-পশ্চিম মৌসুমি • SW Monsoon</span></Html>
        <Html position={[1.2, -0.4, -0.5]} center><span className="rounded bg-sky-900/80 px-2 py-0.5 text-[11px] text-white" >বৃষ্টি • Rain</span></Html>
      </group>
    </group>
  );
}

/* ---------- Generic model library (one component per kind) ---------- */
type Labels = { labels: string[] };

/* Globe with labelled pins (real NASA texture, fallback procedural) */
function GlobeModel({ labels }: Labels) {
  const real = useRealEarthTextures();
  const fallback = useMemo(() => makeEarthTexture(), []);
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.1; });
  const pins: [number, number, number][] = [[1.1, 0.9, 0.9], [-1.2, 0.5, 1.0], [0.2, -1.2, 0.9], [1.3, -0.4, -0.8], [-0.6, 1.1, -0.9]];
  return (
    <group ref={ref}>
      <mesh><sphereGeometry args={[1.5, 48, 48]} /><meshStandardMaterial map={real ? real.day : fallback} roughness={0.9} /></mesh>
      {pins.slice(0, Math.max(1, labels.length)).map((p, i) => (
        <group key={i}>
          <mesh position={p}><sphereGeometry args={[0.09, 12, 12]} /><meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.5} /></mesh>
          <Lbl position={[p[0] * 1.25, p[1] * 1.25 + 0.25, p[2] * 1.25]}>{labels[i] ?? ''}</Lbl>
        </group>
      ))}
    </group>
  );
}

/* Stacked strata / layers */
function LayersModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.15) * 0.25; });
  const layers = labels.slice(0, 5);
  return (
    <group ref={ref}>
      {layers.map((l, i) => {
        const y = 1.2 - i * 0.6;
        const w = 3.0 - i * 0.25;
        return (
          <group key={i}>
            <mesh position={[0, y, 0]}><boxGeometry args={[w, 0.5, 1.8]} /><meshStandardMaterial color={PALETTE[i % PALETTE.length]} /></mesh>
            <Lbl position={[w / 2 + 0.7, y, 0]}>{l}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Rotating cycle of stages */
function CycleModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.25; });
  const n = Math.max(3, Math.min(5, labels.length));
  const pts: [number, number, number][] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7];
  });
  return (
    <group ref={ref}>
      {pts.map((p, i) => (
        <Node key={i} position={p} color={PALETTE[i % PALETTE.length]} label={labels[i]} />
      ))}
      {pts.map((p, i) => {
        const q = pts[(i + 1) % n];
        const mid: [number, number, number] = [(p[0] + q[0]) / 2, 0.1, (p[2] + q[2]) / 2];
        const yaw = Math.atan2(q[0] - p[0], q[2] - p[2]);
        return <Arrow key={`a${i}`} position={mid} yaw={yaw} />;
      })}
    </group>
  );
}

/* Ascending staircase of stages */
function StepsModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.05; });
  const n = labels.length || 3;
  return (
    <group ref={ref}>
      {labels.map((l, i) => {
        const x = -2.2 + i * (4.4 / Math.max(1, n - 1));
        const y = -1 + i * (2 / Math.max(1, n - 1));
        return (
          <group key={i}>
            <mesh position={[x, y, 0]}><boxGeometry args={[1.0, 0.45, 1.0]} /><meshStandardMaterial color={PALETTE[i % PALETTE.length]} /></mesh>
            <Lbl position={[x, y + 0.55, 0]}>{l}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Pyramid of levels */
function PyramidModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.3; });
  const layers = labels.slice(0, 4);
  return (
    <group ref={ref}>
      {layers.map((l, i) => {
        const w = 3.2 - i * 0.8;
        const y = -0.9 + i * 0.6;
        return (
          <group key={i}>
            <mesh position={[0, y, 0]}><boxGeometry args={[w, 0.55, 1.6]} /><meshStandardMaterial color={PALETTE[i % PALETTE.length]} /></mesh>
            <Lbl position={[w / 2 + 0.7, y, 0]}>{l}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Bar chart — heights are RELATIVE/illustrative only, never statistics */
function BarsModel({ labels }: Labels) {
  const bars = [1.1, 1.8, 0.9, 1.5, 1.3].slice(0, Math.max(2, labels.length));
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    refs.current.forEach((m, i) => { if (m) m.scale.y = 1 + Math.sin(t * 1.2 + i) * 0.06; });
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, 0]}><planeGeometry args={[5.5, 2.5]} /><meshStandardMaterial color="#d1fae5" /></mesh>
      {bars.map((h, i) => {
        const x = -2 + i * (4 / Math.max(1, bars.length - 1));
        return (
          <group key={i}>
            <mesh ref={(m) => { refs.current[i] = m; }} position={[x, -1.4 + h / 2, 0]}>
              <boxGeometry args={[0.7, h, 0.7]} />
              <meshStandardMaterial color={PALETTE[i % PALETTE.length]} />
            </mesh>
            <Lbl position={[x, -1.4 + h + 0.35, 0]}>{labels[i] ?? ''}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Left-to-right flow with a moving pulse dot */
function FlowModel({ labels }: Labels) {
  const dot = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime * 0.5;
    if (dot.current) {
      dot.current.position.x = -2 + ((t % 1) * 4);
      dot.current.position.y = 0.35 + Math.sin(t * Math.PI * 2) * 0.05;
    }
  });
  const n = labels.length || 3;
  const xs = labels.map((_, i) => -2 + i * (4 / Math.max(1, n - 1)));
  return (
    <group>
      {xs.map((x, i) => (
        <Node key={i} position={[x, 0, 0]} color={PALETTE[i % PALETTE.length]} label={labels[i]} />
      ))}
      {xs.slice(0, -1).map((x, i) => (
        <Arrow key={`a${i}`} position={[(x + xs[i + 1]) / 2, 0, 0]} yaw={Math.PI / 2} />
      ))}
      <mesh ref={dot}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} /></mesh>
    </group>
  );
}

/* Branching tree diagram */
function TreeModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.15) * 0.2; });
  const branches = labels.slice(1);
  const spots: [number, number, number][] = [[-1.5, 1.0, 0], [0, 1.5, 0], [1.5, 1.0, 0], [-0.8, 0.4, 0.9], [0.8, 0.4, -0.9]];
  return (
    <group ref={ref}>
      <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.18, 0.25, 2.2, 8]} /><meshStandardMaterial color="#92400e" /></mesh>
      {labels[0] ? <Lbl position={[0, -1.8, 0]}>{labels[0]}</Lbl> : null}
      {branches.map((l, i) => (
        <group key={i}>
          <Link a={[0, 0.4, 0]} b={spots[i % spots.length]} color="#65a30d" />
          <Node position={spots[i % spots.length]} color={PALETTE[(i + 1) % PALETTE.length]} label={l} size={0.3} />
        </group>
      ))}
    </group>
  );
}

/* Two side-by-side comparison columns */
function CompareModel({ labels }: Labels) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    refs.current.forEach((m, i) => { if (m) m.scale.y = 1 + Math.sin(t + i * 1.5) * 0.04; });
  });
  const cols = labels.slice(0, 2);
  return (
    <group>
      {cols.map((l, i) => {
        const x = i === 0 ? -1.3 : 1.3;
        return (
          <group key={i}>
            <mesh ref={(m) => { refs.current[i] = m; }} position={[x, 0, 0]}>
              <boxGeometry args={[1.6, 2.6, 1.0]} />
              <meshStandardMaterial color={PALETTE[i % PALETTE.length]} />
            </mesh>
            <Lbl position={[x, 1.7, 0]}>{l}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Events on a timeline */
function TimelineModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.6) * 0.05; });
  const n = labels.length || 3;
  const xs = labels.map((_, i) => -2.2 + i * (4.4 / Math.max(1, n - 1)));
  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 5.2, 8]} /><meshStandardMaterial color="#94a3b8" /></mesh>
      {xs.map((x, i) => (
        <Node key={i} position={[x, 0, 0]} color={PALETTE[i % PALETTE.length]} label={labels[i]} size={0.24} />
      ))}
    </group>
  );
}

/* Concentric zones (e.g. Von Thünen rings) */
function RingsModel({ labels }: Labels) {
  // No auto-rotation: labels are fixed at four compass points so they can
  // never swing into each other (rotating Html labels orbit and collide).
  const rings = labels.slice(0, 4);
  const angles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return (
    <group>
      {rings.map((l, i) => {
        const inner = i * 0.55;
        const outer = inner + 0.5;
        const r = outer + 0.55;
        const a = angles[i % 4];
        return (
          <group key={i}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
              <ringGeometry args={[inner, outer, 40]} />
              <meshStandardMaterial color={PALETTE[i % PALETTE.length]} side={THREE.DoubleSide} transparent opacity={0.9} />
            </mesh>
            <Lbl position={[Math.cos(a) * r, 0.35, Math.sin(a) * r]}>{l}</Lbl>
          </group>
        );
      })}
      <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.18, 12, 12]} /><meshStandardMaterial color="#dc2626" /></mesh>
    </group>
  );
}

/* Hexagonal grid (e.g. Christaller central places) */
function HexGridModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.25; });
  const cells: [number, number][] = [[0, 0], [1.15, 0], [-1.15, 0], [0.58, 1.0], [-0.58, 1.0], [0.58, -1.0], [-0.58, -1.0]];
  return (
    <group ref={ref}>
      {cells.map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0, z]}>
            <cylinderGeometry args={[0.62, 0.62, i === 0 ? 0.9 : 0.45, 6]} />
            <meshStandardMaterial color={i === 0 ? '#d97706' : PALETTE[i % PALETTE.length]} />
          </mesh>
          {labels[i] ? <Lbl position={[x, i === 0 ? 0.85 : 0.6, z]}>{labels[i]}</Lbl> : null}
        </group>
      ))}
    </group>
  );
}

/* Generic terrain: mountain + hill + water */
function TerrainModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.1) * 0.12; });
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}><planeGeometry args={[7, 4.5]} /><meshStandardMaterial color="#86efac" /></mesh>
      <mesh position={[-2.2, 0.2, -0.8]}><coneGeometry args={[1.2, 1.9, 6]} /><meshStandardMaterial color="#166534" flatShading /></mesh>
      <mesh position={[-2.2, 0.95, -0.8]}><coneGeometry args={[0.4, 0.5, 6]} /><meshStandardMaterial color="#f0fdf4" flatShading /></mesh>
      <mesh position={[0, -0.1, 0.3]}><coneGeometry args={[0.9, 1.0, 6]} /><meshStandardMaterial color="#15803d" flatShading /></mesh>
      <mesh position={[2.2, -0.45, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.1, 24]} /><meshStandardMaterial color="#0284c7" /></mesh>
      <Lbl position={[-2.2, 1.6, -0.8]}>{labels[0] ?? 'পাহাড়'}</Lbl>
      <Lbl position={[0, 0.8, 0.3]}>{labels[1] ?? 'সমভূমি'}</Lbl>
      <Lbl position={[2.2, 0.1, 0.6]}>{labels[2] ?? 'উপকূল'}</Lbl>
    </group>
  );
}

/* Volcano cross-section with rising ash */
function VolcanoModel({ labels }: Labels) {
  const ash = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (ash.current) {
      ash.current.children.forEach((c, i) => {
        const frac = (t * 0.4 + i * 0.33) % 1;
        c.position.y = 1.5 + frac * 1.3;
        c.scale.setScalar(0.6 + frac);
      });
    }
  });
  return (
    <group>
      <mesh position={[0, -0.3, 0]}><coneGeometry args={[1.9, 2.4, 24]} /><meshStandardMaterial color="#78350f" flatShading /></mesh>
      <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.5, 1.2, 2.0, 16]} /><meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.4} /></mesh>
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.45, 0.6, 0.3, 16]} /><meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.6} /></mesh>
      <group ref={ash}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 1.6, 0]}><sphereGeometry args={[0.15, 10, 10]} /><meshStandardMaterial color="#9ca3af" transparent opacity={0.8} /></mesh>
        ))}
      </group>
      <Lbl position={[0, 2.3, 0]}>{labels[1] ?? 'আগ্নেয়গিরি'}</Lbl>
      <Lbl position={[-2.2, 0.3, 0]}>{labels[0] ?? 'অন্তর্জাত'}</Lbl>
      <Lbl position={[2.2, 0.3, 0]}>{labels[2] ?? 'বহির্জাত'}</Lbl>
    </group>
  );
}

/* Water cycle: sun, clouds, falling rain, sea */
function WaterCycleModel({ labels }: Labels) {
  const rain = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (rain.current) {
      rain.current.children.forEach((c, i) => {
        c.position.y = 0.9 - ((t * 0.5 + i * 0.25) % 1) * 1.1;
      });
    }
  });
  return (
    <group>
      <mesh position={[-2.0, 1.6, -0.5]}><sphereGeometry args={[0.35, 20, 20]} /><meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.7} /></mesh>
      <mesh position={[0.6, 1.2, 0]}><sphereGeometry args={[0.4, 16, 16]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.95} /></mesh>
      <mesh position={[1.2, 1.0, 0.3]}><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.95} /></mesh>
      <group ref={rain}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0.4 + i * 0.35, 0.9, 0]}><cylinderGeometry args={[0.03, 0.03, 0.35, 6]} /><meshStandardMaterial color="#38bdf8" /></mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}><planeGeometry args={[6, 2.2]} /><meshStandardMaterial color="#0284c7" /></mesh>
      <Lbl position={[-2.0, 2.15, -0.5]}>{labels[0] ?? 'বাষ্পীভবন'}</Lbl>
      <Lbl position={[0.9, 1.85, 0]}>{labels[1] ?? 'বৃষ্টি'}</Lbl>
      <Lbl position={[2.3, -0.5, 0]}>{labels[2] ?? 'প্রভাব'}</Lbl>
      <Lbl position={[-2.3, -0.5, 0]}>{labels[3] ?? 'অভিযোজন'}</Lbl>
    </group>
  );
}

/* Globe with rotating pressure belts */
function PressureBeltsModel({ labels }: Labels) {
  const real = useRealEarthTextures();
  const fallback = useMemo(() => makeEarthTexture(), []);
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.2; });
  return (
    <group>
      <mesh><sphereGeometry args={[1.4, 48, 48]} /><meshStandardMaterial map={real ? real.day : fallback} roughness={0.9} /></mesh>
      <group ref={ref}>
        <mesh rotation={[Math.PI / 2 - 0.2, 0, 0]}><torusGeometry args={[1.9, 0.05, 8, 60]} /><meshStandardMaterial color="#dc2626" /></mesh>
        <mesh rotation={[Math.PI / 2 + 0.5, 0, 0]}><torusGeometry args={[2.15, 0.05, 8, 60]} /><meshStandardMaterial color="#0284c7" /></mesh>
        <mesh rotation={[Math.PI / 2 - 0.9, 0, 0]}><torusGeometry args={[2.4, 0.05, 8, 60]} /><meshStandardMaterial color="#059669" /></mesh>
        <Lbl position={[1.9, 0.6, 0]}>{labels[0] ?? 'নিরক্ষীয় নিম্নচাপ'}</Lbl>
        <Lbl position={[-2.15, -0.4, 0]}>{labels[1] ?? 'উপক্রান্তীয় উচ্চচাপ'}</Lbl>
        <Lbl position={[0, 2.3, 0]}>{labels[2] ?? 'মেরু'}</Lbl>
      </group>
    </group>
  );
}

/* Rising spiral (cyclone) */
function CycloneModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.9; });
  const pts: [number, number, number][] = Array.from({ length: 26 }, (_, i) => {
    const f = i / 25;
    const a = f * Math.PI * 5;
    const r = 0.25 + f * 1.5;
    return [Math.cos(a) * r, -1 + f * 2.2, Math.sin(a) * r];
  });
  return (
    <group>
      <group ref={ref}>
        {pts.map((p, i) => (
          <mesh key={i} position={p}><sphereGeometry args={[0.11, 8, 8]} /><meshStandardMaterial color={i % 2 ? '#e0f2fe' : '#38bdf8'} /></mesh>
        ))}
      </group>
      <Lbl position={[0, 1.6, 0]}>{labels[2] ?? 'ঘূর্ণিঝড়'}</Lbl>
      <Lbl position={[-2.0, 0.4, 0]}>{labels[0] ?? 'বায়ুপুঞ্জ'}</Lbl>
      <Lbl position={[2.0, -0.4, 0]}>{labels[1] ?? 'সীমান্ত'}</Lbl>
    </group>
  );
}

/* Rock / mineral specimens */
function RockModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.25) * 0.35; });
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]}><planeGeometry args={[5.5, 2.5]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
      <mesh position={[-1.6, -0.4, 0]}><octahedronGeometry args={[0.7]} /><meshStandardMaterial color="#7c3aed" flatShading /></mesh>
      <mesh position={[0, -0.3, 0]}><dodecahedronGeometry args={[0.65]} /><meshStandardMaterial color="#0284c7" flatShading /></mesh>
      <mesh position={[1.6, -0.4, 0]} rotation={[0.4, 0.4, 0]}><boxGeometry args={[0.9, 0.9, 0.9]} /><meshStandardMaterial color="#b45309" flatShading /></mesh>
      <Lbl position={[-1.6, 0.6, 0]}>{labels[0] ?? 'শিলা'}</Lbl>
      <Lbl position={[0, 0.7, 0]}>{labels[1] ?? 'খনিজ'}</Lbl>
      <Lbl position={[1.6, 0.6, 0]}>{labels[2] ?? 'নমুনা'}</Lbl>
    </group>
  );
}

/* Survey scene: tripod + plane table + compass + chain */
function SurveyModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.15) * 0.2; });
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}><planeGeometry args={[6, 3.5]} /><meshStandardMaterial color="#a7f3d0" /></mesh>
      {[[-0.5, 0.4], [0.5, 0.4], [0, -0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x / 2, -0.5, z / 2]} rotation={[z * 0.5, 0, -x * 0.5]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 6]} />
          <meshStandardMaterial color="#92400e" />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0]}><boxGeometry args={[1.6, 0.08, 1.1]} /><meshStandardMaterial color="#d97706" /></mesh>
      <mesh position={[1.8, -0.9, 0.6]}><cylinderGeometry args={[0.45, 0.45, 0.12, 24]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[1.8, -0.8, 0.6]} rotation={[0, 0.6, 0]}><boxGeometry args={[0.7, 0.04, 0.12]} /><meshStandardMaterial color="#dc2626" /></mesh>
      {[-1.8, -1.4, -1.0, -0.6].map((x, i) => (
        <mesh key={i} position={[x, -1.1, -1.0]}><boxGeometry args={[0.32, 0.08, 0.08]} /><meshStandardMaterial color="#64748b" /></mesh>
      ))}
      <Lbl position={[0, 0.9, 0]}>{labels[0] ?? 'জরিপ'}</Lbl>
      <Lbl position={[1.8, -0.3, 0.6]}>{labels[1] ?? 'কম্পাস'}</Lbl>
      <Lbl position={[-1.2, -0.7, -1.0]}>{labels[2] ?? 'চেইন'}</Lbl>
    </group>
  );
}

/* Globe inside a translucent projection cylinder */
function ProjectionModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.15; });
  return (
    <group>
      <group ref={ref}>
        <mesh><sphereGeometry args={[1.2, 40, 40]} /><meshStandardMaterial color="#0284c7" roughness={0.7} /></mesh>
        <mesh><cylinderGeometry args={[1.7, 1.7, 2.6, 40, 1, true]} /><meshStandardMaterial color="#93c5fd" transparent opacity={0.25} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0, 2.6]}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.8} /></mesh>
      </group>
      <Lbl position={[0, 1.9, 0]}>{labels[0] ?? 'গোলক'}</Lbl>
      <Lbl position={[1.9, 0.8, 0]}>{labels[1] ?? 'অভিক্ষেপ'}</Lbl>
      <Lbl position={[0, -1.9, 0]}>{labels[2] ?? 'মানচিত্র'}</Lbl>
    </group>
  );
}

/* Building with three pillars (e.g. three organs of government) */
/* Three separate government buildings side by side (e.g. White House, Capitol, Supreme Court) */
function BuildingModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.15) * 0.2; });
  const buildings = labels.slice(0, 3);
  return (
    <group ref={ref}>
      <mesh position={[0, -1.1, 0]}><boxGeometry args={[5.4, 0.25, 1.6]} /><meshStandardMaterial color="#94a3b8" /></mesh>
      {buildings.map((l, i) => {
        const x = -1.8 + i * 1.8;
        const domed = i === 1;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, -0.9, 0]}><boxGeometry args={[1.3, 0.2, 1.1]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
            {[-0.42, 0, 0.42].map((cx) => (
              <mesh key={cx} position={[cx, -0.25, 0.35]}><cylinderGeometry args={[0.09, 0.11, 1.1, 10]} /><meshStandardMaterial color="#f8fafc" /></mesh>
            ))}
            <mesh position={[0, 0.35, 0]}><boxGeometry args={[1.3, 0.16, 1.1]} /><meshStandardMaterial color="#166534" /></mesh>
            {domed ? (
              <mesh position={[0, 0.75, 0]}><sphereGeometry args={[0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f8fafc" /></mesh>
            ) : (
              <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.85, 0.5, 4]} /><meshStandardMaterial color="#166534" /></mesh>
            )}
            <Lbl position={[0, domed ? 1.5 : 1.35, 0]}>{l}</Lbl>
          </group>
        );
      })}
    </group>
  );
}

/* Open book with floating concept nodes */
function BookModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.25; });
  return (
    <group ref={ref}>
      <mesh position={[-0.85, 0.15, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[1.7, 0.08, 1.4]} /><meshStandardMaterial color="#fef3c7" /></mesh>
      <mesh position={[0.85, 0.15, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[1.7, 0.08, 1.4]} /><meshStandardMaterial color="#fef3c7" /></mesh>
      <mesh position={[0, -0.35, 0]}><boxGeometry args={[3.4, 0.18, 1.4]} /><meshStandardMaterial color="#b45309" /></mesh>
      {labels.slice(0, 3).map((l, i) => (
        <Node key={i} position={[-1.2 + i * 1.2, 1.2, 0]} color={PALETTE[i % PALETTE.length]} label={l} size={0.22} />
      ))}
    </group>
  );
}

/* Computer screen with app blocks */
function ScreenModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.2; });
  return (
    <group ref={ref}>
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[3.0, 1.9, 0.12]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0, 0.3, 0.07]}><planeGeometry args={[2.7, 1.6]} /><meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.3} /></mesh>
      <mesh position={[0, -0.85, 0]}><cylinderGeometry args={[0.08, 0.08, 0.5, 8]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[0, -1.15, 0]}><boxGeometry args={[1.2, 0.1, 0.7]} /><meshStandardMaterial color="#475569" /></mesh>
      {labels.slice(0, 3).map((l, i) => (
        <group key={i}>
          <mesh position={[-0.9 + i * 0.9, 0.3, 0.15]}><boxGeometry args={[0.5, 0.5, 0.05]} /><meshStandardMaterial color={PALETTE[i % PALETTE.length]} /></mesh>
          <Lbl position={[-0.9 + i * 0.9, 1.0, 0.15]}>{l}</Lbl>
        </group>
      ))}
    </group>
  );
}

/* Network of linked nodes */
function NetworkModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.15; });
  const sats: [number, number, number][] = [[-1.8, 0.8, 0.4], [1.8, 0.9, -0.3], [-1.4, -0.9, 0.8], [1.5, -0.8, 0.6], [0, 1.4, -0.8]];
  return (
    <group ref={ref}>
      <Node position={[0, 0, 0]} color="#059669" label={labels[0]} size={0.4} />
      {sats.map((p, i) => (
        <group key={i}>
          <Link a={[0, 0, 0]} b={p} />
          <Node position={p} color={PALETTE[(i + 1) % PALETTE.length]} label={labels[i + 1]} size={0.26} />
        </group>
      ))}
    </group>
  );
}

/* Concentric security layers around a core */
function ShieldModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.2; });
  return (
    <group ref={ref}>
      <mesh><sphereGeometry args={[0.6, 24, 24]} /><meshStandardMaterial color="#d97706" emissive="#b45309" emissiveIntensity={0.4} /></mesh>
      {[
        { r: 1.0, c: '#059669' },
        { r: 1.45, c: '#0284c7' },
        { r: 1.9, c: '#7c3aed' },
      ].map((s, i) => (
        <mesh key={i}><sphereGeometry args={[s.r, 32, 32]} /><meshStandardMaterial color={s.c} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      ))}
      <Lbl position={[0, 0.9, 0]}>{labels[0] ?? 'Password'}</Lbl>
      <Lbl position={[1.5, 0.4, 0]}>{labels[1] ?? 'Firewall'}</Lbl>
      <Lbl position={[-1.9, -0.4, 0]}>{labels[2] ?? 'Ethics'}</Lbl>
    </group>
  );
}

/* Revision cards arranged in a rotating wheel */
function CardsModel({ labels }: Labels) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.3; });
  const cards = labels.slice(0, 5);
  return (
    <group ref={ref}>
      {cards.map((l, i) => {
        const a = (i / cards.length) * Math.PI * 2;
        const x = Math.cos(a) * 1.7;
        const z = Math.sin(a) * 1.7;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, -a + Math.PI / 2, 0]}>
            <mesh><boxGeometry args={[1.0, 1.4, 0.06]} /><meshStandardMaterial color={PALETTE[i % PALETTE.length]} /></mesh>
            <Lbl position={[0, 1.05, 0]}>{l}</Lbl>
          </group>
        );
      })}
      <mesh><sphereGeometry args={[0.25, 16, 16]} /><meshStandardMaterial color="#d97706" /></mesh>
    </group>
  );
}

function ModelSwitch({ kind, labels }: { kind: ModelKind; labels: string[] }) {
  switch (kind) {
    case 'river': return <RiverTerrain />;
    case 'monsoon': return <MonsoonGlobe />;
    case 'globe': return <GlobeModel labels={labels} />;
    case 'layers': return <LayersModel labels={labels} />;
    case 'cycle': return <CycleModel labels={labels} />;
    case 'steps': return <StepsModel labels={labels} />;
    case 'pyramid': return <PyramidModel labels={labels} />;
    case 'bars': return <BarsModel labels={labels} />;
    case 'flow': return <FlowModel labels={labels} />;
    case 'tree': return <TreeModel labels={labels} />;
    case 'compare': return <CompareModel labels={labels} />;
    case 'timeline': return <TimelineModel labels={labels} />;
    case 'rings': return <RingsModel labels={labels} />;
    case 'hexgrid': return <HexGridModel labels={labels} />;
    case 'terrain': return <TerrainModel labels={labels} />;
    case 'volcano': return <VolcanoModel labels={labels} />;
    case 'watercycle': return <WaterCycleModel labels={labels} />;
    case 'pressure': return <PressureBeltsModel labels={labels} />;
    case 'cyclone': return <CycloneModel labels={labels} />;
    case 'rock': return <RockModel labels={labels} />;
    case 'survey': return <SurveyModel labels={labels} />;
    case 'projection': return <ProjectionModel labels={labels} />;
    case 'building': return <BuildingModel labels={labels} />;
    case 'book': return <BookModel labels={labels} />;
    case 'screen': return <ScreenModel labels={labels} />;
    case 'network': return <NetworkModel labels={labels} />;
    case 'shield': return <ShieldModel labels={labels} />;
    case 'cards': return <CardsModel labels={labels} />;
    default: return <GlobeModel labels={labels} />;
  }
}

export function TopicModel3D({ kind, title, description, labels = [] }: { kind: ModelKind; title: string; description: string; labels?: string[] }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-900" >
      <div className="flex items-center justify-between bg-emerald-700 px-4 py-2 text-white" >
        <span className="font-semibold" > {title}</span>
        <span className="text-xs opacity-80" >ঘুরান • জুম • রিসেট (ডান-ক্লিক ড্র্যাগ = প্যান)</span>
      </div>
      {failed ? (
        <div className="bg-emerald-50 p-6 text-center dark:bg-slate-900" >
          <p className="font-semibold" >3D মডেল লোড হয়নি (WebGL উপলভ্য নয়)।</p>
          <p className="text-sm opacity-80" >২D অ্যানিমেশনগুলো দিয়ে পড়া চালিয়ে যান — এটি হালকা 2D ফলব্যাক।</p>
          <p className="mt-2 text-sm" >{description}</p>
        </div>
      ) : (
        <div style={{ height: 440 }} onError={() => setFailed(true)}>
          <Canvas camera={{ position: [0, 2.2, 6], fov: 45 }} dpr={[1, 1.75]} onCreated={({ gl }) => { if (!gl.getContext()) setFailed(true); }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 5, 5]} intensity={1.4} />
            <Bounds fit clip margin={1.05}>
              <ModelSwitch kind={kind} labels={labels} />
            </Bounds>
            <OrbitControls enableZoom enablePan />
          </Canvas>
        </div>
      )}
      <p className="bg-white/80 px-4 py-3 text-sm dark:bg-slate-900/80" >{description}</p>
    </div>
  );
}
