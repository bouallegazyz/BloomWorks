import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  useGLTF,
  ContactShadows,
  useProgress,
} from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, Move3d, Maximize } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary.jsx';

function FittedModel({ url }) {
  const { scene } = useGLTF(url);
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const max = Math.max(size.x, size.y, size.z) || 1;
    return { scale: 1.7 / max, center };
  }, [scene]);
  return (
    <group position={[-fit.center.x * fit.scale, -fit.center.y * fit.scale, -fit.center.z * fit.scale]}>
      <primitive object={scene} scale={fit.scale} />
    </group>
  );
}

function Scene({ url, autoRotate }) {
  return (
    <>
      <color attach="background" args={['#0b0b0d']} />
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#1a1a1f" />
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 9, 5]} intensity={1.6} />
      <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#b9c6ff" />
      <Suspense fallback={null}>
        <FittedModel url={url} />
        <ContactShadows position={[0, -1.4, 0]} opacity={0.5} scale={10} blur={2.6} far={3.4} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        minDistance={1.4}
        maxDistance={14}
        autoRotate={autoRotate}
        autoRotateSpeed={1.1}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}

function LoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border border-line border-t-accent" />
      <span className="font-display text-xs tracking-[0.3em] text-muse">{Math.round(progress)}%</span>
    </div>
  );
}

export default function ModelViewer({ modelUrl, autoRotate = true }) {
  return (
    <div className="group/viewer relative h-full w-full overflow-hidden">
      <ErrorBoundary>
        <Canvas
          dpr={[1, 1.8]}
          camera={{ position: [4.4, 2.6, 4.4], fov: 42 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <Scene url={modelUrl} autoRotate={autoRotate} />
        </Canvas>
        <LoaderOverlay />
      </ErrorBoundary>

      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-muse opacity-0 transition-opacity duration-500 group-hover/viewer:opacity-100">
        <ZoomIn size={12} /> Glisser pour tourner
        <span className="mx-1 text-line-strong">·</span>
        <Move3d size={12} /> Molette pour zoomer
        <span className="mx-1 text-line-strong">·</span>
        <RotateCcw size={12} /> Auto-rotation
      </div>
    </div>
  );
}