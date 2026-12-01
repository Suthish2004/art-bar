"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, ExtrudeGeometry, Path, PlaneGeometry, SRGBColorSpace, Shape } from "three";
import type { DirectionalLight, Group, MeshStandardMaterial } from "three";
import { clamp, Dust, easeOutCubic, PauseWhenOffscreen, StudioEnvironment, applyPageEvents, useGrainTexture, useReducedMotion } from "./shared";

function roundedRect<T extends Path>(target: T, w: number, h: number, r: number): T {
  const x = -w / 2, y = -h / 2;
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y);
  target.quadraticCurveTo(x + w, y, x + w, y + r);
  target.lineTo(x + w, y + h - r);
  target.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  target.lineTo(x + r, y + h);
  target.quadraticCurveTo(x, y + h, x, y + h - r);
  target.lineTo(x, y + r);
  target.quadraticCurveTo(x, y, x + r, y);
  return target;
}

/** A beveled rectangular ring — frame moulding or passe-partout mat. */
function useRingGeometry(outerW: number, outerH: number, innerW: number, innerH: number, depth: number, bevel: number) {
  const geometry = useMemo(() => {
    const shape = roundedRect(new Shape(), outerW, outerH, 0.04);
    shape.holes.push(roundedRect(new Path(), innerW, innerH, 0.02));
    return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 6 });
  }, [outerW, outerH, innerW, innerH, depth, bevel]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/* ------------------------------------------------------------------------------------------
 * The portrait print lives INSIDE the 3D frame so it tilts, floats, catches light and casts a
 * shadow together with the frame. Its size/placement mirrors the HTML .hero-portrait-image card
 * (51% wide, 358px tall, rotated -4.5deg) so the composition is unchanged.
 * ---------------------------------------------------------------------------------------- */
const CARD_W = 2.58;
const CARD_H = 3.34;
const FRAME_Z_TILT = 0.055;
const CARD_SCREEN_TILT = -4.5 * (Math.PI / 180);
// how many canvas pixels correspond to one CSS pixel of the original HTML card
const TEX_W = 1024;
const TEX_H = Math.round(TEX_W * (CARD_H / CARD_W));
const CSS = TEX_W / 276;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Same look as the CSS filter on the HTML photo: grayscale(1) sepia(.35) contrast(1.05). */
function tonePhoto(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const data = ctx.getImageData(x, y, w, h);
  const d = data.data, a = 0.35, k = 1 - a;
  for (let i = 0; i < d.length; i += 4) {
    const v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    let r = v * ((0.393 + 0.607 * k) + (0.769 - 0.769 * k) + (0.189 - 0.189 * k));
    let g = v * ((0.349 - 0.349 * k) + (0.686 + 0.314 * k) + (0.168 - 0.168 * k));
    let b = v * ((0.272 - 0.272 * k) + (0.534 - 0.534 * k) + (0.131 + 0.869 * k));
    r = (r - 127.5) * 1.05 + 127.5; g = (g - 127.5) * 1.05 + 127.5; b = (b - 127.5) * 1.05 + 127.5;
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  ctx.putImageData(data, x, y);
}

/** Paints the whole print (paper border, toned photo, handwritten-style caption) into one texture. */
async function buildCardTexture(src: string) {
  const optimized = `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=88`;
  const [img] = await Promise.all([
    loadImage(optimized).catch(() => loadImage(src)),
    document.fonts.load(`italic ${Math.round(17 * CSS)}px "DM Serif Display"`).catch(() => undefined),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#ded0b8";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // photo area: padding 10px 10px 38px, object-fit: cover
  const px = Math.round(10 * CSS), pb = Math.round(38 * CSS);
  const pw = TEX_W - px * 2, ph = TEX_H - px - pb;
  const scale = Math.max(pw / img.width, ph / img.height);
  const sw = pw / scale, sh = ph / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, px, px, pw, ph);
  tonePhoto(ctx, px, px, pw, ph);

  // caption, matching .hero-portrait-image figcaption
  ctx.fillStyle = "#29170f";
  ctx.font = `italic ${Math.round(17 * CSS)}px "DM Serif Display", Georgia, serif`;
  ctx.textBaseline = "alphabetic";
  const lh = 17 * 0.9 * CSS;
  const base2 = TEX_H - 11 * CSS - 4 * CSS;
  ctx.fillText("More than art.", 26 * CSS, base2 - lh);
  ctx.fillText("It’s a feeling.", 26 * CSS, base2);

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Small "ART BAR" stamp on the paper, matching the HTML .artbar-tag. */
function buildTagTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 80;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f8edd9";
  ctx.font = `400 68px "DM Sans", Arial, sans-serif`;
  let x = 0;
  for (const ch of "ART BAR") { ctx.fillText(ch, x, 66); x += ctx.measureText(ch).width + 17; }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Soft blurred rectangle, same feel as the original card's CSS box-shadow (11px 18px 23px #391e1055). */
function buildSoftShadowTexture() {
  const pad = 96, w = 256, h = Math.round(256 * (CARD_H / CARD_W));
  const canvas = document.createElement("canvas");
  canvas.width = w + pad * 2;
  canvas.height = h + pad * 2;
  const ctx = canvas.getContext("2d")!;
  // draw the rect far off-canvas and let only its blurred shadow land on the canvas
  ctx.shadowColor = "rgba(57,30,16,0.42)";
  ctx.shadowBlur = 46;
  ctx.shadowOffsetX = 10000;
  ctx.fillRect(pad - 10000, pad, w, h);
  return { tex: new CanvasTexture(canvas), scaleX: (w + pad * 2) / w, scaleY: (h + pad * 2) / h };
}

/** A print is never perfectly flat: give it a gentle bow and a lifted corner. */
function useCurledPlane(w: number, h: number) {
  const geometry = useMemo(() => {
    const geo = new PlaneGeometry(w, h, 24, 24);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / (w / 2), ny = pos.getY(i) / (h / 2);
      const bow = 0.018 * (1 - nx * nx);
      const corner = 0.05 * Math.pow(Math.max(0, nx), 2) * Math.pow(Math.max(0, -ny), 2);
      pos.setZ(i, bow + corner);
    }
    geo.computeVertexNormals();
    return geo;
  }, [w, h]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function PortraitPrint({ src, onReady }: { src: string; onReady?: () => void }) {
  const [card, setCard] = useState<CanvasTexture | null>(null);
  const [tag, setTag] = useState<CanvasTexture | null>(null);
  const cardMat = useRef<MeshStandardMaterial>(null);
  const tagMat = useRef<MeshStandardMaterial>(null);
  const geometry = useCurledPlane(CARD_W, CARD_H);
  const shadow = useMemo(buildSoftShadowTexture, []);
  useEffect(() => () => shadow.tex.dispose(), [shadow]);
  const shadowMat = useRef<MeshStandardMaterial>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    let cancelled = false;
    let built: CanvasTexture | null = null;
    const tagTex = buildTagTexture();
    buildCardTexture(src).then((tex) => {
      if (cancelled) { tex.dispose(); return; }
      built = tex;
      setCard(tex);
      setTag(tagTex);
      readyRef.current?.();
    }).catch(() => { /* keep the HTML image as the fallback */ });
    return () => { cancelled = true; built?.dispose(); tagTex.dispose(); };
  }, [src]);

  // cross-fade in while the HTML fallback fades out
  useFrame((_, delta) => {
    for (const m of [cardMat.current, tagMat.current]) {
      if (m && m.opacity < 1) { m.opacity = Math.min(1, m.opacity + delta * 2.5); if (m.opacity === 1 && m === cardMat.current) { m.transparent = false; m.needsUpdate = true; } }
    }
    if (shadowMat.current && shadowMat.current.opacity < 1) shadowMat.current.opacity = Math.min(1, shadowMat.current.opacity + delta * 2.5);
  });

  if (!card) return null;
  return <>
    <group position={[0.03, 0.07, 0]} rotation={[0, 0, CARD_SCREEN_TILT - FRAME_Z_TILT]}>
      {/* soft drop shadow on the paper, offset down-right like the original card */}
      <mesh position={[0.1, -0.17, 0.079]}>
        <planeGeometry args={[CARD_W * shadow.scaleX, CARD_H * shadow.scaleY]} />
        <meshStandardMaterial ref={shadowMat} map={shadow.tex} transparent opacity={0} depthWrite={false} color="#000000" roughness={1} />
      </mesh>
      <mesh geometry={geometry} position={[0, 0, 0.13]} castShadow>
        <meshStandardMaterial ref={cardMat} map={card} roughness={0.78} envMapIntensity={0.15} transparent opacity={0} />
      </mesh>
    </group>
    {tag && <mesh position={[1.26, -1.73, 0.08]} rotation={[0, 0, -18 * (Math.PI / 180) - FRAME_Z_TILT]}>
      <planeGeometry args={[0.56, 0.0875]} />
      <meshStandardMaterial ref={tagMat} map={tag} transparent opacity={0} depthWrite={false} roughness={0.9} />
    </mesh>}
  </>;
}

function FloatingFrame({ portraitSrc, onPortraitReady }: { portraitSrc: string; onPortraitReady?: () => void }) {
  const frame = useRef<Group>(null);
  const reduced = useReducedMotion();
  const moulding = useRingGeometry(3.93, 5.03, 3.75, 4.85, 0.2, 0.06);
  const mat = useRingGeometry(3.6, 4.7, 3.35, 4.42, 0.03, 0.025);
  const grain = useGrainTexture(256, 4);

  const age = useRef(0);

  useFrame((state, delta) => {
    if (!frame.current || reduced) return;
    const g = frame.current;
    age.current += Math.min(delta, 0.05);
    // entrance: drift forward out of depth, together with the portrait print
    const enter = easeOutCubic((age.current - 0.1) / 1.3);
    g.position.z = (1 - enter) * -1.6;
    g.scale.setScalar(0.94 + enter * 0.06);
    // pointer is tracked across the whole page, so clamp it to the canvas range
    const px = clamp(state.pointer.x), py = clamp(state.pointer.y);
    g.rotation.y += (px * 0.14 - g.rotation.y) * 0.025;
    g.rotation.x += (-py * 0.06 - g.rotation.x) * 0.025;
    g.position.y = Math.sin(state.clock.elapsedTime * 0.72) * 0.09;
    g.rotation.z = FRAME_Z_TILT + Math.sin(state.clock.elapsedTime * 0.5) * 0.008;
  });

  return <group ref={frame} rotation={[-0.03, -0.24, FRAME_Z_TILT]}>
    {/* backing board */}
    <mesh position={[0, 0, -0.1]} castShadow>
      <boxGeometry args={[3.95, 5.05, 0.06]} />
      <meshStandardMaterial color="#391E10" roughness={0.8} />
    </mesh>
    {/* lacquered wooden moulding */}
    <mesh geometry={moulding} position={[0, 0, -0.07]} castShadow>
      <meshPhysicalMaterial color="#391E10" roughness={0.38} metalness={0.04} clearcoat={0.7} clearcoatRoughness={0.28} envMapIntensity={0.55} />
    </mesh>
    {/* bevel-cut mat */}
    <mesh geometry={mat} position={[0, 0, 0.08]} castShadow>
      <meshStandardMaterial color="#C7A07A" roughness={0.72} bumpMap={grain} bumpScale={0.004} envMapIntensity={0.35} />
    </mesh>
    {/* drawing paper with tooth */}
    <mesh position={[0, 0, 0.075]} receiveShadow>
      <planeGeometry args={[3.36, 4.43]} />
      <meshStandardMaterial color="#E2CEB1" roughness={0.95} bumpMap={grain} bumpScale={0.006} envMapIntensity={0.3} />
    </mesh>
    {/* the portrait print itself, mounted in the frame */}
    <PortraitPrint src={portraitSrc} onReady={onPortraitReady} />
  </group>;
}

/** Key light drifts slowly, like daylight moving across a studio wall. */
function KeyLight() {
  const ref = useRef<DirectionalLight>(null);
  const reduced = useReducedMotion();
  useFrame((state) => {
    if (!ref.current || reduced) return;
    const t = state.clock.elapsedTime * 0.18;
    ref.current.position.set(3.4 + Math.sin(t) * 0.35, 5 + Math.cos(t * 0.7) * 0.4, 4);
  });
  return <directionalLight
    ref={ref} position={[3, 5, 4]} intensity={2.6} color="#F1C28E" castShadow
    shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-radius={14} shadow-blurSamples={20}
    shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={20}
  />;
}

export default function HeroPortraitScene({ portraitSrc, onPortraitReady }: { portraitSrc: string; onPortraitReady?: () => void }) {
  return <Canvas dpr={[1, 1.75]} shadows="variance" camera={{ position: [0, 0, 8], fov: 38 }} gl={{ antialias: true, alpha: true }}
    eventSource={document.body} onCreated={applyPageEvents}>
    <PauseWhenOffscreen />
    <StudioEnvironment />
    <ambientLight intensity={0.9} color="#FDFCE8" />
    <KeyLight />
    <directionalLight position={[-4, 0, 1]} intensity={1.1} color="#C7A07A" />
    {/* warm rim light catching the frame edge */}
    <directionalLight position={[-2, 3, -4]} intensity={0.9} color="#F1C28E" />
    <FloatingFrame portraitSrc={portraitSrc} onPortraitReady={onPortraitReady} />
    {/* warm dust motes floating in the light in front of the frame */}
    <Dust count={45} color="#C7A07A" size={0.06} opacity={0.5} spread={[6, 6, 2.5]} />
    {/* invisible wall that only receives the frame's soft drop shadow */}
    <mesh position={[0, 0, -0.55]} receiveShadow>
      <planeGeometry args={[14, 14]} />
      <shadowMaterial color="#391E10" opacity={0.22} transparent />
    </mesh>
  </Canvas>;
}
