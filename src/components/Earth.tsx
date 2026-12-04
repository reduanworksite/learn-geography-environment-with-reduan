import { useMemo, useRef } from 'react' ;
import { Canvas, useFrame } from '@react-three/fiber' ;
import { OrbitControls, Stars } from '@react-three/drei' ;
import * as THREE from 'three' ;

/** Procedural, stylized Earth texture (NOT a satellite image — drawn continents).
 *  Clearly labelled in the UI as a stylized illustration. */
export function makeEarthTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas' );
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d' )!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#075985' ); grad.addColorStop(0.5, '#0284c7' ); grad.addColorStop(1, '#075985' );
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  // stylized continents as green blobs (approximate positions, not survey data)
  g.fillStyle = '#22c55e' ;
  const blob = (x: number, y: number, rx: number, ry: number, rot = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore();
  };
  blob(200, 130, 90, 55, 0.3); blob(280, 190, 60, 40, -0.2); // N. America
  blob(330, 300, 45, 70, 0.2); // S. America
  blob(520, 120, 70, 50, -0.2); blob(560, 200, 55, 45, 0.3); // Europe/Africa
  blob(740, 130, 110, 60, 0.1); blob(830, 220, 60, 45, 0.4); // Asia
  blob(860, 380, 55, 35, 0); // Australia
  g.fillStyle = '#166534' ;
  blob(520, 130, 30, 18); blob(750, 150, 40, 22); blob(210, 140, 35, 20);
  // ice caps
  g.fillStyle = '#e0f2fe' ;
  g.fillRect(0, 0, 1024, 22); g.fillRect(0, 492, 1024, 20);
  // graticule
  g.strokeStyle = 'rgba(255,255,255,0.25)' ; g.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 85) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function EarthMesh({ rotateSpeed = 0.12 }: { rotateSpeed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => makeEarthTexture(), []);
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * rotateSpeed; });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.6, 48, 48]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
}

export function EarthCanvas({ height = 420, interactive = true, autoRotate = true }: { height?: number; interactive?: boolean; autoRotate?: boolean }) {
  return (
    <div style={{ height, width: '100%' }} className="relative overflow-hidden rounded-3xl bg-[#052e16]" >
      <Canvas camera={{ position: [0, 0.4, 4.6], fov: 45 }} dpr={[1, 1.75]}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 3, 5]} intensity={1.6} />
        <directionalLight position={[-5, -2, -3]} intensity={0.3} color="#86efac" />
        <Stars radius={60} depth={40} count={2200} factor={3} fade speed={0.6} />
        <EarthMesh rotateSpeed={autoRotate ? 0.12 : 0} />
        {/* atmosphere glow */}
        <mesh>
          <sphereGeometry args={[1.72, 48, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.12} side={THREE.BackSide} />
        </mesh>
        {interactive && <OrbitControls enableZoom enablePan={false} autoRotate={false} />}
      </Canvas>
      <p className="absolute bottom-2 left-3 text-[11px] text-emerald-100/80" >স্টাইলাইজড পৃথিবী (প্রসিডিউরাল চিত্র — স্যাটেলাইট ছবি নয়) • ঘুরিয়ে দেখুন</p>
    </div>
  );
}
