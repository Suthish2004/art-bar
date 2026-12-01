"use client";

import { useFrame, useThree } from "@react-three/fiber";
import type { RootState } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, BoxGeometry, CanvasTexture, NormalBlending, PMREMGenerator, RepeatWrapping, SRGBColorSpace } from "three";
import type { Points } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Reads prefers-reduced-motion once and tracks changes, instead of querying every frame. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Soft studio reflections for physically based materials (no external HDR download). */
export function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment(gl);
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Deterministic hash so shared edge vertices of a box move together. */
function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** A box with slightly irregular, hand-broken surfaces — used for the charcoal stick. */
export function useRoughBox(width: number, height: number, depth: number, amount: number) {
  const geometry = useMemo(() => {
    const geo = new BoxGeometry(width, height, depth, 6, 28, 5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      // round the long edges a little
      const nx = x / (width / 2), nz = z / (depth / 2);
      const corner = Math.max(0, Math.abs(nx) + Math.abs(nz) - 1.55);
      const shrink = 1 - corner * 0.35;
      const n = (hash3(Math.round(x * 400), Math.round(y * 400), Math.round(z * 400)) - 0.5) * amount;
      pos.setXYZ(i, x * shrink + Math.sign(x) * n, y + (Math.abs(y) > height / 2 - 0.01 ? n * 2 : 0), z * shrink + Math.sign(z) * n);
    }
    geo.computeVertexNormals();
    return geo;
  }, [width, height, depth, amount]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** Procedural grain texture for paper / charcoal bump detail. */
export function useGrainTexture(size = 256, repeat = 3) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * 90;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, [size, repeat]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Pauses the render loop while the canvas is scrolled off-screen (saves GPU/battery). */
export function PauseWhenOffscreen() {
  const { gl, setFrameloop } = useThree();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"), { rootMargin: "100px" });
    observer.observe(gl.domElement);
    return () => observer.disconnect();
  }, [gl, setFrameloop]);
  return null;
}

export const clamp = (v: number, min = -1, max = 1) => Math.min(max, Math.max(min, v));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Soft round sprite so particles read as dust / light motes rather than squares. */
function useSoftDot() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Slowly drifting dust motes that catch the light. */
export function Dust({ count = 60, color = "#E2CEB1", size = 0.07, opacity = 0.55, spread = [7, 5, 3] as [number, number, number], additive = false }: {
  count?: number; color?: string; size?: number; opacity?: number; spread?: [number, number, number]; additive?: boolean;
}) {
  const ref = useRef<Points>(null);
  const reduced = useReducedMotion();
  const dot = useSoftDot();
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      speeds[i] = 0.04 + Math.random() * 0.08;
    }
    return { positions, speeds };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, spread[0], spread[1], spread[2]]);
  useFrame((state, delta) => {
    if (!ref.current || reduced) return;
    const attr = ref.current.geometry.attributes.position;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * d;
      arr[i * 3] += Math.sin(t * 0.3 + i) * 0.02 * d;
      if (arr[i * 3 + 1] > spread[1] / 2) arr[i * 3 + 1] = -spread[1] / 2;
    }
    attr.needsUpdate = true;
  });
  return <points ref={ref}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial map={dot} color={color} size={size} sizeAttenuation transparent opacity={opacity} depthWrite={false} blending={additive ? AdditiveBlending : NormalBlending} />
  </points>;
}

/**
 * Pointer mapping for canvases that listen on document.body (so HTML overlays don't block them).
 * R3F's built-in eventPrefix assumes a full-viewport canvas; this measures the real canvas rect.
 */
export function pageEventsCompute(event: { clientX: number; clientY: number }, state: RootState) {
  const rect = state.gl.domElement.getBoundingClientRect();
  state.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  state.raycaster.setFromCamera(state.pointer, state.camera);
}
export const applyPageEvents = (state: RootState) => state.setEvents({ compute: pageEventsCompute });
