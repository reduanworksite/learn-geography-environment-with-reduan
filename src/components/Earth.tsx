import { useEffect, useMemo, useRef, useState } from 'react' ;
import { Canvas, useFrame } from '@react-three/fiber' ;
import { OrbitControls, Stars } from '@react-three/drei' ;
import * as THREE from 'three' ;

/** Real Earth imagery — NASA Blue Marble (public domain), bundled locally in
 *  public/textures/ so the site works offline. If a texture fails to load,
 *  the procedural fallback below is used instead. */
const BASE = import.meta.env.BASE_URL;
export const EARTH_TEXTURES = {
  day: `${BASE}textures/earth-day.jpg`,       // NASA Blue Marble, 4096x2048
  bump: `${BASE}textures/earth-topology.png`, // terrain relief
  specular: `${BASE}textures/earth-water.png`,// oceans shine, land does not
  clouds: `${BASE}textures/earth-clouds.png`, // real cloud layer
};

export type RealEarthTextures = {
  day: THREE.Texture; bump: THREE.Texture; specular: THREE.Texture; clouds: THREE.Texture;
} | null;

export function useRealEarthTextures(): RealEarthTextures {
  const [tex, setTex] = useState<RealEarthTextures>(null);
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    const load = (url: string) => new Promise<THREE.Texture>((res, rej) => loader.load(url, res, undefined, rej));
    Promise.all([load(EARTH_TEXTURES.day), load(EARTH_TEXTURES.bump), load(EARTH_TEXTURES.specular), load(EARTH_TEXTURES.clouds)])
      .then(([day, bump, specular, clouds]) => {
        if (!alive) return;
        day.colorSpace = THREE.SRGBColorSpace;
        clouds.colorSpace = THREE.SRGBColorSpace;
        setTex({ day, bump, specular, clouds });
      })
      .catch(() => { /* keep the procedural fallback */ });
    return () => { alive = false; };
  }, []);
  return tex;
}

/** Procedural fallback texture (stylized illustration) — only used if the
 *  real NASA textures cannot be loaded. */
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

/** Fresnel atmosphere glow (classic back-side shader, additive). */
function Atmosphere() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vNormal; void main() { float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0); gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity; }`,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
  }), []);
  return (
    <mesh material={mat}>
      <sphereGeometry args={[1.9, 64, 64]} />
    </mesh>
  );
}

function EarthMesh({ rotateSpeed = 0.12 }: { rotateSpeed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const real = useRealEarthTextures();
  const fallback = useMemo(() => makeEarthTexture(), []);
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * rotateSpeed;
    if (cloudsRef.current) cloudsRef.current.rotation.y += d * (rotateSpeed * 1.3 + 0.008);
  });
  return (
    <group>
      <mesh ref={ref}>
        <sphereGeometry args={[1.6, 64, 64]} />
        {real ? (
          <meshPhongMaterial
            map={real.day}
            bumpMap={real.bump}
            bumpScale={0.05}
            specularMap={real.specular}
            specular={new THREE.Color('#4a4a4a')}
            shininess={18}
          />
        ) : (
          <meshStandardMaterial map={fallback} roughness={0.9} />
        )}
      </mesh>
      {real && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.64, 64, 64]} />
          <meshLambertMaterial map={real.clouds} transparent opacity={0.75} depthWrite={false} />
        </mesh>
      )}
      <Atmosphere />
    </group>
  );
}

export function EarthCanvas({ height = 420, interactive = true, autoRotate = true }: { height?: number; interactive?: boolean; autoRotate?: boolean }) {
  return (
    <div style={{ height, width: '100%' }} className="relative overflow-hidden rounded-3xl bg-[#020617]" >
      <Canvas camera={{ position: [0, 0.4, 4.6], fov: 45 }} dpr={[1, 1.75]}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 2, 5]} intensity={2.4} />
        <directionalLight position={[-5, -1, -4]} intensity={0.25} color="#93c5fd" />
        <Stars radius={60} depth={40} count={2200} factor={3} fade speed={0.6} />
        <EarthMesh rotateSpeed={autoRotate ? 0.12 : 0} />
        {interactive && <OrbitControls enableZoom enablePan={false} autoRotate={false} />}
      </Canvas>
      <p className="absolute bottom-2 left-3 text-[11px] text-sky-100/80" >বাস্তব পৃথিবী — NASA Blue Marble স্যাটেলাইট চিত্র (পাবলিক ডোমেইন) • ঘুরিয়ে দেখুন</p>
    </div>
  );
}
