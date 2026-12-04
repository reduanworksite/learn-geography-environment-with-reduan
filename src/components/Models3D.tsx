import { useMemo, useRef, useState } from 'react' ;
import { Canvas, useFrame } from '@react-three/fiber' ;
import { OrbitControls, Html } from '@react-three/drei' ;
import * as THREE from 'three' ;
import { makeEarthTexture, useRealEarthTextures } from './Earth' ;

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

export function TopicModel3D({ kind, title, description }: { kind: 'river'| 'monsoon' ; title: string; description: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-900" >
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
        <div style={{ height: 380 }} onError={() => setFailed(true)}>
          <Canvas camera={{ position: [0, 2.2, 6], fov: 45 }} dpr={[1, 1.75]} onCreated={({ gl }) => { if (!gl.getContext()) setFailed(true); }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 5, 5]} intensity={1.4} />
            {kind === 'river' ? <RiverTerrain /> : <MonsoonGlobe />}
            <OrbitControls enableZoom enablePan />
          </Canvas>
        </div>
      )}
      <p className="bg-white/80 px-4 py-3 text-sm dark:bg-slate-900/80" >{description}</p>
    </div>
  );
}
