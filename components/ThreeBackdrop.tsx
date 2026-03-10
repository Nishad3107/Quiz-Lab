"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";

function FloatingTorus() {
  const mesh = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    mesh.current.rotation.x = t * 0.2;
    mesh.current.rotation.y = t * 0.3;
    mesh.current.position.y = Math.sin(t * 0.6) * 0.3;
  });

  return (
    <mesh ref={mesh}>
      <torusKnotGeometry args={[1.2, 0.35, 180, 16]} />
      <meshStandardMaterial color="#36f3c3" roughness={0.2} metalness={0.6} />
    </mesh>
  );
}

export default function ThreeBackdrop() {
  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-3xl border border-white/10 bg-black/40">
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 4, 2]} intensity={1.2} color="#ffe7a8" />
        <FloatingTorus />
        <Sparkles count={60} speed={0.5} size={3} scale={[6, 6, 6]} color="#ffffff" />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
