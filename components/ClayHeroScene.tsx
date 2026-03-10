"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";

function FloatingOrb({ position, color }: { position: [number, number, number]; color: string }) {
  const mesh = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    mesh.current.rotation.x = t * 0.25;
    mesh.current.rotation.y = t * 0.3;
    mesh.current.position.y = position[1] + Math.sin(t * 0.8) * 0.25;
  });

  return (
    <mesh ref={mesh} position={position}>
      <sphereGeometry args={[0.7, 64, 64]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
    </mesh>
  );
}

function ClayTorus() {
  const mesh = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    mesh.current.rotation.x = t * 0.2;
    mesh.current.rotation.z = t * 0.15;
  });

  return (
    <mesh ref={mesh} position={[0, 0, 0]}>
      <torusKnotGeometry args={[0.9, 0.25, 180, 16]} />
      <meshStandardMaterial color="#FF6B39" roughness={0.25} metalness={0.45} />
    </mesh>
  );
}

export default function ClayHeroScene() {
  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-[32px] border border-clay-300/20 bg-clay-900/60 shadow-[var(--clay-elevation-2)]">
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 4, 2]} intensity={1.3} color="#FFECE5" />
        <pointLight position={[-3, -2, 1]} intensity={0.6} color="#FF9672" />
        <ClayTorus />
        <FloatingOrb position={[-1.8, -0.2, -1]} color="#FFC1AB" />
        <FloatingOrb position={[1.6, 0.6, -0.4]} color="#FF9672" />
        <OrbitControls enableZoom={false} enablePan={false} enableRotate autoRotate autoRotateSpeed={1.2} />
      </Canvas>
    </div>
  );
}
