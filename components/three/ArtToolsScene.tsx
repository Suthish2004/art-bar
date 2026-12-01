"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { LatheGeometry, Vector2 } from "three";
import type { Group } from "three";
import { clamp, Dust, easeOutCubic, PauseWhenOffscreen, StudioEnvironment, applyPageEvents, useGrainTexture, useReducedMotion, useRoughBox } from "./shared";

function useLathe(profile: [number, number][], segments = 32) {
  const key = JSON.stringify(profile);
  const geometry = useMemo(() => new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), segments),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, segments]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/**
 * Floating behaviour for one tool: staggered entrance, gentle bob + sway,
 * lift-and-turn on hover, and a full spin around its own axis on click.
 * `ref` holds the tilted tool; `spinRef` is an inner group so spins follow the tool's long axis.
 */
function useFloat(ref: React.RefObject<Group>, spinRef: React.RefObject<Group>, base: [number, number, number], phase: number, sway: number, delay: number) {
  const reduced = useReducedMotion();
  const age = useRef(0);
  const hovered = useRef(false);
  const hover = useRef(0);
  const spin = useRef(0);
  const spinTarget = useRef(0);

  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  useFrame((state, delta) => {
    const g = ref.current, inner = spinRef.current;
    if (!g || !inner || reduced) return;
    const d = Math.min(delta, 0.05);
    age.current += d;
    hover.current += ((hovered.current ? 1 : 0) - hover.current) * Math.min(1, d * 7);
    spin.current += (spinTarget.current - spin.current) * Math.min(1, d * 3.5);
    const enter = easeOutCubic((age.current - delay) / 1.1);
    const t = state.clock.elapsedTime;
    g.rotation.z = base[2] + Math.sin(t * 0.55 + phase) * sway * (1 - hover.current * 0.6);
    g.rotation.x = base[0] + Math.sin(t * 0.4 + phase * 1.3) * 0.03;
    g.position.y = Math.sin(t * 0.7 + phase) * 0.06 + hover.current * 0.18 - (1 - enter) * 1.4;
    g.scale.setScalar((0.7 + enter * 0.3) * (1 + hover.current * 0.06));
    inner.rotation.y = spin.current + hover.current * 0.4;
  });

  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); hovered.current = true; document.body.style.cursor = "pointer"; },
    onPointerOut: () => { hovered.current = false; document.body.style.cursor = ""; },
    onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (!reduced) spinTarget.current += Math.PI * 2; },
  };
}

function Pencil({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  const ref = useRef<Group>(null);
  const spinRef = useRef<Group>(null);
  const handlers = useFloat(ref, spinRef, rotation, position[0], 0.06, 0.15);
  const eraser = useLathe([[0, -0.12], [0.06, -0.115], [0.078, -0.09], [0.08, 0]], 24);
  return <group position={position}>
    <group ref={ref} rotation={rotation} {...handlers}><group ref={spinRef}>
      {/* hexagonal lacquered body */}
      <mesh castShadow>
        <cylinderGeometry args={[0.085, 0.085, 2.75, 6]} />
        <meshPhysicalMaterial color="#C7A07A" roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.25} envMapIntensity={0.3} flatShading />
      </mesh>
      {/* sharpened cedar */}
      <mesh position={[0, 1.375 + 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.085, 0.3, 6]} />
        <meshStandardMaterial color="#E2CEB1" roughness={0.9} envMapIntensity={0.2} flatShading />
      </mesh>
      {/* graphite point */}
      <mesh position={[0, 1.675 + 0.05, 0]}>
        <coneGeometry args={[0.026, 0.1, 12]} />
        <meshStandardMaterial color="#391E10" roughness={0.35} metalness={0.4} envMapIntensity={0.9} />
      </mesh>
      {/* crimped ferrule */}
      <mesh position={[0, -1.43, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 0.13, 20]} />
        <meshStandardMaterial color="#C7A07A" metalness={0.85} roughness={0.28} envMapIntensity={1} />
      </mesh>
      {[-1.395, -1.43, -1.465].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.091, 0.006, 6, 24]} />
        <meshStandardMaterial color="#734128" metalness={0.8} roughness={0.3} />
      </mesh>)}
      {/* eraser */}
      <mesh geometry={eraser} position={[0, -1.495, 0]}>
        <meshStandardMaterial color="#734128" roughness={0.85} />
      </mesh>
    </group></group>
  </group>;
}

function Brush() {
  const ref = useRef<Group>(null);
  const base: [number, number, number] = [0.1, 0.22, -0.63];
  const spinRef = useRef<Group>(null);
  const handlers = useFloat(ref, spinRef, base, 2.1, 0.045, 0.35);
  // tapered, slightly swollen handle (bottom → top)
  const handle = useLathe([[0, -1.45], [0.05, -1.44], [0.085, -1.38], [0.118, -1.0], [0.125, -0.5], [0.115, 0.4], [0.102, 1.2], [0.1, 1.45]], 32);
  // round brush belly that comes to a fine point
  const bristles = useLathe([[0.12, -0.25], [0.155, -0.12], [0.175, 0.02], [0.15, 0.15], [0.09, 0.3], [0.02, 0.42], [0, 0.45]], 32);
  return <group position={[1.45, -0.05, 0]}>
    <group ref={ref} rotation={base} {...handlers}><group ref={spinRef}>
      <mesh geometry={handle} castShadow>
        <meshPhysicalMaterial color="#734128" roughness={0.25} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.7} />
      </mesh>
      <mesh position={[0, 1.64, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 0.45, 32]} />
        <meshStandardMaterial color="#C7A07A" metalness={0.85} roughness={0.22} envMapIntensity={1.1} />
      </mesh>
      {[1.5, 1.56].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.146, 0.008, 6, 32]} />
        <meshStandardMaterial color="#C7A07A" metalness={0.9} roughness={0.35} />
      </mesh>)}
      <mesh geometry={bristles} position={[0, 2.02, 0]} castShadow>
        <meshStandardMaterial color="#391E10" roughness={0.95} envMapIntensity={0.25} />
      </mesh>
    </group></group>
  </group>;
}

function Charcoal() {
  const ref = useRef<Group>(null);
  const base: [number, number, number] = [0.05, -0.2, 0.42];
  const spinRef = useRef<Group>(null);
  const handlers = useFloat(ref, spinRef, base, 4.2, 0.035, 0);
  const geometry = useRoughBox(0.42, 2.15, 0.32, 0.018);
  const grain = useGrainTexture(128, 2);
  return <group position={[-1.8, -0.9, -0.2]}>
    <group ref={ref} rotation={base} {...handlers}><group ref={spinRef}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color="#201510" roughness={1} bumpMap={grain} bumpScale={0.02} envMapIntensity={0.25} />
      </mesh>
    </group></group>
  </group>;
}

/** Whole set leans toward the pointer for a subtle parallax. */
function ToolSet({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  const reduced = useReducedMotion();
  useFrame((state) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y += (clamp(state.pointer.x) * 0.12 - ref.current.rotation.y) * 0.03;
    ref.current.rotation.x += (-clamp(state.pointer.y) * 0.06 - ref.current.rotation.x) * 0.03;
  });
  return <group ref={ref}>{children}</group>;
}

export default function ArtToolsScene() {
  return <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 38 }} gl={{ antialias: true, alpha: true }}
    eventSource={document.body} onCreated={applyPageEvents}>
    <PauseWhenOffscreen />
    <StudioEnvironment />
    <ambientLight intensity={1.1} color="#FDFCE8" />
    <directionalLight position={[3, 4, 4]} intensity={2.1} color="#F0B978" />
    <pointLight position={[-3, -1, 2]} intensity={1.25} color="#734128" />
    {/* back rim light separates the tools from the dark section */}
    <directionalLight position={[-3, 2, -4]} intensity={1.4} color="#C7A07A" />
    <ToolSet>
      <Pencil position={[-.5, .2, 0]} rotation={[0.1, .15, -.36]} /><Brush /><Charcoal />
    </ToolSet>
    {/* glowing graphite & gold dust drifting through the warm light */}
    <Dust count={70} color="#C7A07A" size={0.08} opacity={0.75} spread={[7, 5, 3]} additive />
  </Canvas>;
}
