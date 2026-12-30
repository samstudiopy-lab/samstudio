"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type StudioFrameStyleId =
  | "black"
  | "brown"
  | "brown-gold"
  | "gold"
  | "white";

export interface FrameStudioCanvasProps {
  styleId: StudioFrameStyleId;
  widthInches: number;
  heightInches: number;
  photoUrl: string | null;
  showGlass: boolean;
  cameraMode: "full" | "corner";
  resetSignal: number;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

interface ProfilePt {
  r: number;
  z: number;
}

type Side = "top" | "bottom" | "left" | "right";

function getMoldingProfile(
  width: number,
  depth: number,
  rOffset = 0
): ProfilePt[] {
  const outerBevel = width * 0.14;
  const innerBevel = width * 0.24;
  return [
    { r: rOffset, z: 0 },
    { r: rOffset + width, z: 0 },
    { r: rOffset + width, z: depth * 0.84 },
    { r: rOffset + width - outerBevel, z: depth },
    { r: rOffset + innerBevel, z: depth },
    { r: rOffset, z: depth * 0.56 },
  ];
}

function getFilletProfile(width: number, depth: number): ProfilePt[] {
  const bevel = width * 0.35;
  return [
    { r: 0, z: 0 },
    { r: width, z: 0 },
    { r: width, z: depth * 0.86 },
    { r: bevel, z: depth * 0.86 },
    { r: 0, z: depth * 0.52 },
  ];
}

function miterPoint(
  side: Side,
  end: -1 | 1,
  r: number,
  z: number,
  innerW: number,
  innerH: number
): THREE.Vector3 {
  const hw = innerW / 2;
  const hh = innerH / 2;
  if (side === "top") return new THREE.Vector3(end * (hw + r), hh + r, z);
  if (side === "bottom") return new THREE.Vector3(end * (hw + r), -(hh + r), z);
  if (side === "left") return new THREE.Vector3(-(hw + r), end * (hh + r), z);
  return new THREE.Vector3(hw + r, end * (hh + r), z);
}

function buildMiteredGeometry(
  innerW: number,
  innerH: number,
  profile: ProfilePt[]
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const sides: Side[] = ["top", "bottom", "left", "right"];
  const n = profile.length;

  const vCoords: number[] = [0];
  let totalPerimeter = 0;
  for (let i = 0; i < n; i++) {
    const a = profile[i];
    const b = profile[(i + 1) % n];
    totalPerimeter += Math.hypot(b.r - a.r, b.z - a.z);
    vCoords.push(totalPerimeter);
  }

  const pushTri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    ua: number,
    va: number,
    ub: number,
    vb: number,
    uc: number,
    vc: number
  ) => {
    const e1 = new THREE.Vector3().subVectors(b, a);
    const e2 = new THREE.Vector3().subVectors(c, a);
    const norm = new THREE.Vector3().crossVectors(e1, e2).normalize();
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(
      norm.x,
      norm.y,
      norm.z,
      norm.x,
      norm.y,
      norm.z,
      norm.x,
      norm.y,
      norm.z
    );
    uvs.push(ua, va, ub, vb, uc, vc);
  };

  for (const side of sides) {
    const flip = side === "bottom" || side === "left";
    for (let i = 0; i < n; i++) {
      const p0 = profile[i];
      const p1 = profile[(i + 1) % n];
      const v0 = vCoords[i] / (totalPerimeter || 1);
      const v1 = vCoords[i + 1] / (totalPerimeter || 1);

      const a0 = miterPoint(side, -1, p0.r, p0.z, innerW, innerH);
      const b0 = miterPoint(side, 1, p0.r, p0.z, innerW, innerH);
      const a1 = miterPoint(side, -1, p1.r, p1.z, innerW, innerH);
      const b1 = miterPoint(side, 1, p1.r, p1.z, innerW, innerH);

      const len0 = a0.distanceTo(b0) * 0.65;
      const len1 = a1.distanceTo(b1) * 0.65;

      if (!flip) {
        pushTri(a0, a1, b1, 0, v0, 0, v1, len1, v1);
        pushTri(a0, b1, b0, 0, v0, len1, v1, len0, v0);
      } else {
        pushTri(a0, b1, a1, 0, v0, len1, v1, 0, v1);
        pushTri(a0, b0, b1, 0, v0, len0, v0, len1, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeBoundingSphere();
  return geo;
}

function createWoodMap(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;
  const c1 = document.createElement("canvas");
  c1.width = w;
  c1.height = h;
  const ctx = c1.getContext("2d")!;

  const c2 = document.createElement("canvas");
  c2.width = w;
  c2.height = h;
  const btx = c2.getContext("2d")!;

  for (let y = 0; y < h; y++) {
    const wave =
      Math.sin(y * 0.16) * 0.5 +
      Math.sin(y * 0.45 + 1.1) * 0.3 +
      Math.sin(y * 0.92 + 2.4) * 0.2;
    const t = (wave + 1) * 0.5;
    const r = Math.round(66 + t * 48);
    const g = Math.round(18 + t * 18);
    const b = Math.round(10 + t * 10);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, w, 1);

    const bv = Math.round(110 + t * 40);
    btx.fillStyle = `rgb(${bv},${bv},${bv})`;
    btx.fillRect(0, y, w, 1);
  }

  for (let i = 0; i < 360; i++) {
    const x = (i * 79) % w;
    const y = (i * 41) % h;
    const len = 35 + ((i * 23) % 100);
    ctx.fillStyle = "rgba(35, 8, 4, 0.16)";
    ctx.fillRect(x, y, len, 1);
  }

  const map = new THREE.CanvasTexture(c1);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(c2);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createGoldMap(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;
  const c1 = document.createElement("canvas");
  c1.width = w;
  c1.height = h;
  const ctx = c1.getContext("2d")!;

  const c2 = document.createElement("canvas");
  c2.width = w;
  c2.height = h;
  const rtx = c2.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#C48216");
  grad.addColorStop(0.5, "#E8BA3C");
  grad.addColorStop(1, "#C48216");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  rtx.fillStyle = "#4D4D4D";
  rtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 500; i++) {
    const x = (i * 61) % w;
    const y = (i * 29) % h;
    const len = 40 + ((i * 19) % 140);
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(255,235,160,0.1)" : "rgba(140,85,10,0.09)";
    ctx.fillRect(x, y, len, 1);

    const rv = i % 2 === 0 ? 64 : 100;
    rtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rtx.fillRect(x, y, len, 1);
  }

  const map = new THREE.CanvasTexture(c1);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(c2);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

function createPlaceholderPhoto(): THREE.CanvasTexture {
  const s = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, "#243038");
  bg.addColorStop(0.5, "#7A6A58");
  bg.addColorStop(0.85, "#D4AA78");
  bg.addColorStop(1, "#EDD5B4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  const glow = ctx.createRadialGradient(
    s * 0.58,
    s * 0.44,
    12,
    s * 0.58,
    s * 0.44,
    s * 0.36
  );
  glow.addColorStop(0, "rgba(255, 246, 224, 0.92)");
  glow.addColorStop(0.35, "rgba(236, 194, 134, 0.42)");
  glow.addColorStop(1, "rgba(236, 194, 134, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, s, s);

  const drawHill = (y0: number, amp: number, phase: number, col: string) => {
    ctx.beginPath();
    ctx.moveTo(0, s);
    for (let x = 0; x <= s; x += 8) {
      const y =
        y0 +
        Math.sin(x * 0.006 + phase) * amp +
        Math.cos(x * 0.013 + phase) * (amp * 0.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(s, s);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  };

  drawHill(s * 0.64, 34, 0.7, "rgba(92, 78, 70, 0.55)");
  drawHill(s * 0.73, 40, 2.2, "rgba(56, 46, 41, 0.8)");
  drawHill(s * 0.83, 28, 3.9, "#241D1A");

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function fitCoverTexture(
  tex: THREE.Texture,
  frameW: number,
  frameH: number
) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  if (!img || !img.width || !img.height || frameW <= 0 || frameH <= 0) return;
  const imgAspect = img.width / img.height;
  const frameAspect = frameW / frameH;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (imgAspect > frameAspect) {
    const rx = frameAspect / imgAspect;
    tex.repeat.set(rx, 1);
    tex.offset.set((1 - rx) / 2, 0);
  } else {
    const ry = imgAspect / frameAspect;
    tex.repeat.set(1, ry);
    tex.offset.set(0, (1 - ry) / 2);
  }
  tex.needsUpdate = true;
}

function calcMolding(innerW: number, innerH: number, isDual: boolean) {
  const minSide = Math.min(innerW, innerH);
  const moldingWidth = THREE.MathUtils.clamp(minSide * 0.12, 0.08, 0.22);
  const moldingDepth = moldingWidth * 0.72;
  const filletWidth = isDual ? moldingWidth * 0.22 : 0;
  return { moldingWidth, moldingDepth, filletWidth };
}

const INCH_SCALE = 0.1;

export default function FrameStudioCanvas({
  styleId,
  widthInches,
  heightInches,
  photoUrl,
  showGlass,
  cameraMode,
  resetSignal,
  onCanvasReady,
}: FrameStudioCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const propsRef = useRef({
    targetW: widthInches * INCH_SCALE,
    targetH: heightInches * INCH_SCALE,
    styleId,
    showGlass,
    cameraMode,
  });

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    outerMesh: THREE.Mesh;
    filletMesh: THREE.Mesh;
    backingMesh: THREE.Mesh;
    photoMesh: THREE.Mesh;
    glassMesh: THREE.Mesh;
    materials: Record<StudioFrameStyleId, THREE.MeshStandardMaterial>;
    photoTex: THREE.Texture;
    isDefaultPhoto: boolean;
    curW: number;
    curH: number;
    curDual: boolean;
    goalPos: THREE.Vector3 | null;
    goalTarget: THREE.Vector3 | null;
  } | null>(null);

  const applyCameraPreset = (
    mode: "full" | "corner",
    w: number,
    h: number
  ) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (mode === "corner") {
      // Focus on top-right miter corner just like the reference board samples
      const cx = w / 2 + 0.04;
      const cy = h / 2 + 0.04;
      eng.goalTarget = new THREE.Vector3(cx - 0.12, cy - 0.12, 0.03);
      eng.goalPos = new THREE.Vector3(cx + 0.32, cy + 0.18, 0.95);
    } else {
      const z = Math.max(w, h) * 1.55 + 0.85;
      eng.goalTarget = new THREE.Vector3(0, 0, 0);
      eng.goalPos = new THREE.Vector3(z * 0.14, z * 0.08, z);
    }
  };

  useEffect(() => {
    const tw = widthInches * INCH_SCALE;
    const th = heightInches * INCH_SCALE;
    propsRef.current.targetW = tw;
    propsRef.current.targetH = th;
    propsRef.current.cameraMode = cameraMode;
    applyCameraPreset(cameraMode, tw, th);
  }, [widthInches, heightInches, cameraMode, resetSignal]);

  useEffect(() => {
    propsRef.current.styleId = styleId;
    const eng = engineRef.current;
    if (!eng) return;
    eng.outerMesh.material = eng.materials[styleId];
    eng.filletMesh.visible = styleId === "brown-gold";
  }, [styleId]);

  useEffect(() => {
    propsRef.current.showGlass = showGlass;
    const eng = engineRef.current;
    if (eng) {
      eng.glassMesh.visible = showGlass;
    }
  }, [showGlass]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    let cancelled = false;

    if (!photoUrl) {
      if (!eng.isDefaultPhoto) {
        const old = eng.photoTex;
        const fresh = createPlaceholderPhoto();
        fitCoverTexture(fresh, eng.curW, eng.curH);
        (eng.photoMesh.material as THREE.MeshStandardMaterial).map = fresh;
        (eng.photoMesh.material as THREE.MeshStandardMaterial).needsUpdate =
          true;
        eng.photoTex = fresh;
        eng.isDefaultPhoto = true;
        old.dispose();
      }
      return;
    }

    const loader = new THREE.TextureLoader();
    loader.load(photoUrl, (loaded) => {
      if (cancelled) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      fitCoverTexture(loaded, eng.curW, eng.curH);
      const old = eng.photoTex;
      (eng.photoMesh.material as THREE.MeshStandardMaterial).map = loaded;
      (eng.photoMesh.material as THREE.MeshStandardMaterial).needsUpdate = true;
      eng.photoTex = loaded;
      eng.isDefaultPhoto = false;
      old.dispose();
    });

    return () => {
      cancelled = true;
    };
  }, [photoUrl]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
    } catch {
      queueMicrotask(() => {
        setErrorMsg("WebGL is unavailable in this browser.");
      });
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);
    onCanvasReady?.(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#E8E4DC");

    const initW = propsRef.current.targetW;
    const initH = propsRef.current.targetH;
    const initZ = Math.max(initW, initH) * 1.55 + 0.85;

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.05,
      50
    );
    camera.position.set(initZ * 0.14, initZ * 0.08, initZ);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 0.5;
    controls.maxDistance = 12;
    controls.minPolarAngle = Math.PI * 0.15;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.minAzimuthAngle = -Math.PI * 0.44;
    controls.maxAzimuthAngle = Math.PI * 0.44;

    const stopAutoCam = () => {
      if (engineRef.current) {
        engineRef.current.goalPos = null;
        engineRef.current.goalTarget = null;
      }
    };
    controls.addEventListener("start", stopAutoCam);

    // Lighting
    const ambient = new THREE.AmbientLight("#FFFFFF", 0.65);
    const hemi = new THREE.HemisphereLight("#FFFFFF", "#CFC7BA", 0.65);
    const key = new THREE.DirectionalLight("#FFF9EE", 2.0);
    key.position.set(2.6, 3.4, 4.0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 16;
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0005;

    const fill = new THREE.DirectionalLight("#F5EFE6", 0.75);
    fill.position.set(-3.0, -1.2, 2.6);

    scene.add(ambient, hemi, key, fill);

    // Gallery wall
    const wallGeo = new THREE.PlaneGeometry(32, 32);
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E8E4DC"),
      roughness: 0.94,
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, 0, -0.015);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // Textures & Materials
    const woodTex = createWoodMap();
    const goldTex = createGoldMap();

    const materials: Record<StudioFrameStyleId, THREE.MeshStandardMaterial> = {
      black: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#141416"),
        roughness: 0.44,
        metalness: 0.1,
      }),
      brown: new THREE.MeshStandardMaterial({
        map: woodTex.map,
        bumpMap: woodTex.bumpMap,
        bumpScale: 0.004,
        roughness: 0.34,
        metalness: 0.05,
      }),
      "brown-gold": new THREE.MeshStandardMaterial({
        map: woodTex.map,
        bumpMap: woodTex.bumpMap,
        bumpScale: 0.004,
        roughness: 0.34,
        metalness: 0.05,
      }),
      gold: new THREE.MeshStandardMaterial({
        map: goldTex.map,
        roughnessMap: goldTex.roughnessMap,
        roughness: 0.3,
        metalness: 0.8,
      }),
      white: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#E6E6E6"),
        roughness: 0.65,
        metalness: 0.02,
      }),
    };

    const filletMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#D4AF37"),
      metalness: 0.85,
      roughness: 0.25,
    });

    const isDual = propsRef.current.styleId === "brown-gold";
    const { moldingWidth, moldingDepth, filletWidth } = calcMolding(
      initW,
      initH,
      isDual
    );

    const outerMesh = new THREE.Mesh(
      buildMiteredGeometry(
        initW,
        initH,
        getMoldingProfile(moldingWidth - filletWidth, moldingDepth, filletWidth)
      ),
      materials[propsRef.current.styleId]
    );
    outerMesh.castShadow = true;
    outerMesh.receiveShadow = true;
    scene.add(outerMesh);

    const filletMesh = new THREE.Mesh(
      buildMiteredGeometry(
        initW,
        initH,
        getFilletProfile(Math.max(filletWidth, 0.015), moldingDepth)
      ),
      filletMat
    );
    filletMesh.castShadow = true;
    filletMesh.receiveShadow = true;
    filletMesh.visible = isDual;
    scene.add(filletMesh);

    const backingGeo = new THREE.PlaneGeometry(1, 1);
    const backingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#F5F2EC"),
      roughness: 0.85,
    });
    const backingMesh = new THREE.Mesh(backingGeo, backingMat);
    backingMesh.scale.set(initW + 0.02, initH + 0.02, 1);
    backingMesh.position.set(0, 0, 0.005);
    backingMesh.receiveShadow = true;
    scene.add(backingMesh);

    const photoTex = createPlaceholderPhoto();
    fitCoverTexture(photoTex, initW, initH);
    const photoGeo = new THREE.PlaneGeometry(1, 1);
    const photoMat = new THREE.MeshStandardMaterial({
      map: photoTex,
      roughness: 0.42,
    });
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.scale.set(initW, initH, 1);
    photoMesh.position.set(0, 0, 0.012);
    photoMesh.receiveShadow = true;
    scene.add(photoMesh);

    const glassGeo = new THREE.PlaneGeometry(1, 1);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FFFFFF"),
      transparent: true,
      opacity: 0.13,
      roughness: 0.05,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.scale.set(initW, initH, 1);
    glassMesh.position.set(0, 0, 0.028);
    glassMesh.visible = propsRef.current.showGlass;
    scene.add(glassMesh);

    engineRef.current = {
      renderer,
      scene,
      camera,
      controls,
      outerMesh,
      filletMesh,
      backingMesh,
      photoMesh,
      glassMesh,
      materials,
      photoTex,
      isDefaultPhoto: true,
      curW: initW,
      curH: initH,
      curDual: isDual,
      goalPos: null,
      goalTarget: null,
    };

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let raf = 0;
    let didReady = false;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const eng = engineRef.current;
      if (!eng) return;

      const { targetW, targetH, styleId: sid } = propsRef.current;
      const dual = sid === "brown-gold";
      const dw = targetW - eng.curW;
      const dh = targetH - eng.curH;

      if (
        Math.abs(dw) > 0.0008 ||
        Math.abs(dh) > 0.0008 ||
        dual !== eng.curDual
      ) {
        eng.curW = Math.abs(dw) > 0.0008 ? eng.curW + dw * 0.16 : targetW;
        eng.curH = Math.abs(dh) > 0.0008 ? eng.curH + dh * 0.16 : targetH;
        eng.curDual = dual;

        const { moldingWidth: mw, moldingDepth: md, filletWidth: fw } =
          calcMolding(eng.curW, eng.curH, dual);

        const nextOuter = buildMiteredGeometry(
          eng.curW,
          eng.curH,
          getMoldingProfile(mw - fw, md, fw)
        );
        eng.outerMesh.geometry.dispose();
        eng.outerMesh.geometry = nextOuter;

        if (dual) {
          const nextFillet = buildMiteredGeometry(
            eng.curW,
            eng.curH,
            getFilletProfile(fw, md)
          );
          eng.filletMesh.geometry.dispose();
          eng.filletMesh.geometry = nextFillet;
        }

        eng.backingMesh.scale.set(eng.curW + 0.02, eng.curH + 0.02, 1);
        eng.photoMesh.scale.set(eng.curW, eng.curH, 1);
        eng.glassMesh.scale.set(eng.curW, eng.curH, 1);
        fitCoverTexture(eng.photoTex, eng.curW, eng.curH);
      }

      if (eng.goalPos && eng.goalTarget) {
        camera.position.lerp(eng.goalPos, 0.12);
        controls.target.lerp(eng.goalTarget, 0.12);
        if (
          camera.position.distanceTo(eng.goalPos) < 0.008 &&
          controls.target.distanceTo(eng.goalTarget) < 0.008
        ) {
          eng.goalPos = null;
          eng.goalTarget = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (!didReady) {
        didReady = true;
        setReady(true);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.removeEventListener("start", stopAutoCam);
      controls.dispose();

      outerMesh.geometry.dispose();
      filletMesh.geometry.dispose();
      backingGeo.dispose();
      backingMat.dispose();
      photoGeo.dispose();
      photoMat.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      filletMat.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      woodTex.map.dispose();
      woodTex.bumpMap.dispose();
      goldTex.map.dispose();
      goldTex.roughnessMap.dispose();
      if (engineRef.current) {
        engineRef.current.photoTex.dispose();
        engineRef.current = null;
      }
      renderer.dispose();
      onCanvasReady?.(null);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onCanvasReady]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E8E4DC]">
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      {!ready && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#E8E4DC]/90">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/20 border-t-black" />
          <span className="text-xs font-medium tracking-wider text-neutral-600 uppercase">
            Loading 3D Frame...
          </span>
        </div>
      )}
      {errorMsg && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-neutral-700">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
