"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SITE_CONTENT } from "@/lib/content";
import { CLIENT_IMAGE_MAP } from "@/lib/images";

const CONFIG = {
  scrollViewportsPerMachine: 1.5,
  mobileScrollViewportsPerMachine: 0.95,
  mobileBreakpoint: 768,
  fov: 43,
  near: 0.1,
  far: 100,
  cameraWideDistance: 8.4,
  cameraCloseDistance: 3.55,
  cameraStartDistance: 13.5,
  cameraOrbitRadians: 0.48,
  cameraLookYOffset: 0.12,
  keyframes: {
    arrive: 0.19,
    zoomIn: 0.23,
    hold: 0.15,
    zoomOut: 0.2,
    travel: 0.23,
    assemble: 0.2,
    focusFade: 0.2,
    captionFade: 0.16,
  },
  ease: "power2.inOut",
  pointSize: { desktop: 3.2, mobile: 2.6 },
  maxPixelRatio: { desktop: 2, mobile: 1.5 },
  particleBudget: {
    desktop: { focus: 36000, neighbor: 26000, distant: 12000 },
    mobile: { focus: 16000, neighbor: 10500, distant: 3000 },
  },
  sample: { desktopWidth: 360, mobileWidth: 220, maxHeight: 420 },
  crops: {
    "muller-mbj8": { rect: { x: 0.02, y: 0.03, width: 0.96, height: 0.94 }, masks: [] },
    "warping-machine": { rect: { x: 0.02, y: 0.03, width: 0.96, height: 0.94 }, masks: [] },
    "cut-fold-machine": { rect: { x: 0.02, y: 0.03, width: 0.96, height: 0.94 }, masks: [{ x: 0.2, y: 0.39, width: 0.62, height: 0.2 }] },
    "laser-cut-machine": { rect: { x: 0.02, y: 0.03, width: 0.96, height: 0.94 }, masks: [{ x: 0.74, y: 0.08, width: 0.24, height: 0.24 }] },
  } as Record<string, { rect: { x: number; y: number; width: number; height: number }; masks: Array<{ x: number; y: number; width: number; height: number }> }>,
  imageHeight: 4.7,
  maxDepth: 1.35,
  pointer: { radius: 1.05, strength: 1.05, depthLift: 0.55, smoothing: 0.17, returnSpeed: 0.11 },
  scatter: { distance: 5.8, depth: 2.4 },
  background: { threshold: 70, feather: 64, alphaThreshold: 8 },
  fog: { color: 0x07291f, near: 7, far: 34 },
  colors: { tint: 0xf5f1e6, background: 0x07291f, machineLight: 0xf5f1e6 },
  frameBudgetMs: 25,
  highFrameDurationMs: 2000,
  performanceReduction: 0.5,
  modelScale: 4.2,
  modelFiles: {
    "muller-mbj8": "loom.glb",
    "warping-machine": "warping.glb",
    "cut-fold-machine": "cutfold.glb",
    "laser-cut-machine": "laser.glb",
    "roll-form-machine": "rollform.glb",
  } as Record<string, string>,
  modelUrl: "/models/",
  dracoDecoderPath: "/draco/",
  machines: {
    "muller-mbj8": [-2.2, 0.05, 0],
    "warping-machine": [2.15, 0.55, -8],
    "cut-fold-machine": [-2.1, -0.48, -16],
    "laser-cut-machine": [2.25, 0.45, -24],
  } as Record<string, [number, number, number]>,
};

const MODEL_HEAD_CHECKS = new Map<string, Promise<boolean>>();

function modelExists(filename: string) {
  const cached = MODEL_HEAD_CHECKS.get(filename);
  if (cached) return cached;
  const check = fetch(`${CONFIG.modelUrl}${filename}`, { method: "HEAD", cache: "no-store" })
    .then((response) => response.ok)
    .catch(() => false);
  MODEL_HEAD_CHECKS.set(filename, check);
  return check;
}

type Stage = {
  id: string;
  name: string;
  caption: string;
  imageId: string;
  imagePath: string;
  imageAlt: string;
  position: [number, number, number];
};

type MachineUniforms = {
  uTime: THREE.IUniform<number>;
  uFocus: THREE.IUniform<number>;
  uAssemble: THREE.IUniform<number>;
  uMouse: THREE.IUniform<THREE.Vector2>;
  uRadius: THREE.IUniform<number>;
  uStrength: THREE.IUniform<number>;
  uDepthLift: THREE.IUniform<number>;
  uPointSize: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uTint: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogNear: THREE.IUniform<number>;
  uFogFar: THREE.IUniform<number>;
};

type Cloud = {
  stage: Stage;
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  uniforms: MachineUniforms;
  localMouse: THREE.Vector2;
  mouseTarget: THREE.Vector2;
  modelGroup: THREE.Group;
  modelMaterials: Array<{ material: THREE.Material; color?: THREE.Color; opacity: number }>;
};

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSeed;
  attribute float aAlpha;
  uniform float uTime;
  uniform float uFocus;
  uniform float uAssemble;
  uniform vec2 uMouse;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uDepthLift;
  uniform float uPointSize;
  uniform float uPixelRatio;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFog;

  void main() {
    vec3 p = mix(aScatter, aTarget, uAssemble);
    p.z += sin(uTime * 0.48 + aSeed * 6.28318) * 0.025 * uAssemble;
    vec2 delta = p.xy - uMouse;
    float distToMouse = length(delta);
    float influence = 1.0 - smoothstep(0.0, uRadius, distToMouse);
    float angle = aSeed * 6.28318 + sin(uTime * 0.9 + aSeed * 33.0) * 0.8;
    vec2 noise = vec2(cos(angle), sin(angle));
    vec2 direction = normalize(delta + noise * 0.2);
    p.xy += direction * influence * uStrength;
    p.z += influence * uDepthLift * (0.58 + 0.42 * sin(uTime + aSeed * 39.0));

    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = clamp(uPointSize * uPixelRatio * (8.0 / max(1.0, -viewPosition.z)), 1.0, 8.0);
    float brightness = mix(0.5, 1.0, uFocus);
    vColor = mix(aColor, vec3(0.96, 0.95, 0.9), 0.035) * brightness;
    vAlpha = aAlpha * mix(0.12, 0.96, uFocus) * (0.58 + 0.42 * uAssemble);
    vFog = smoothstep(uFogNear, uFogFar, -viewPosition.z);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uFogColor;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFog;
  void main() {
    vec2 point = gl_PointCoord - vec2(0.5);
    float radius = length(point);
    float edge = 1.0 - smoothstep(0.26, 0.5, radius);
    float core = 1.0 - smoothstep(0.0, 0.28, radius);
    float alpha = max(edge * 0.48, core) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(vColor, uFogColor, vFog * 0.9), alpha);
  }
`;

function smoothstep(edge0: number, edge1: number, value: number) {
  const x = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
}

function stageList(): Stage[] {
  return SITE_CONTENT.machineryStrip.items.flatMap((machine) => {
    const imageId = "imageId" in machine ? machine.imageId : undefined;
    if (!imageId || !(imageId in CONFIG.machines)) return [];
    const position = CONFIG.machines[imageId];
    if (!position || position.length !== 3 || !position.every(Number.isFinite)) return [];
    const image = CLIENT_IMAGE_MAP[imageId];
    if (!image) return [];
    return [{
      id: imageId,
      name: machine.caption,
      caption: machine.shortCaption,
      imageId,
      imagePath: image.path,
      imageAlt: image.alt,
      position,
    }];
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Machine image failed to load"));
    image.src = src;
  });
}

function samplePhoto(image: HTMLImageElement, imageId: string, count: number, mobile: boolean) {
  const crop = CONFIG.crops[imageId] ?? { rect: { x: 0, y: 0, width: 1, height: 1 }, masks: [] };
  const sourceX = Math.round(crop.rect.x * image.naturalWidth);
  const sourceY = Math.round(crop.rect.y * image.naturalHeight);
  const sourceWidth = Math.round(crop.rect.width * image.naturalWidth);
  const sourceHeight = Math.round(crop.rect.height * image.naturalHeight);
  const maxWidth = mobile ? CONFIG.sample.mobileWidth : CONFIG.sample.desktopWidth;
  const scale = Math.min(maxWidth / sourceWidth, CONFIG.sample.maxHeight / sourceHeight);
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Machine image sampling is unavailable");
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const cornerOffsets = [0, (width - 1) * 4, (height - 1) * width * 4, (width * height - 1) * 4];
  const background = [0, 0, 0];
  let corners = 0;
  for (const offset of cornerOffsets) {
    if (pixels[offset + 3] <= CONFIG.background.alphaThreshold) continue;
    background[0] += pixels[offset];
    background[1] += pixels[offset + 1];
    background[2] += pixels[offset + 2];
    corners += 1;
  }
  if (corners) for (let channel = 0; channel < 3; channel += 1) background[channel] /= corners;

  const candidates: number[] = [];
  const step = Math.max(1, Math.floor(Math.sqrt((width * height) / (count * 1.15))));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const offset = (y * width + x) * 4;
      const sourceNormX = crop.rect.x + (x / Math.max(1, width - 1)) * crop.rect.width;
      const sourceNormY = crop.rect.y + (y / Math.max(1, height - 1)) * crop.rect.height;
      if (crop.masks.some((mask) => sourceNormX >= mask.x && sourceNormX <= mask.x + mask.width && sourceNormY >= mask.y && sourceNormY <= mask.y + mask.height)) continue;
      const alpha = pixels[offset + 3] / 255;
      if (alpha <= CONFIG.background.alphaThreshold / 255) continue;
      const distance = Math.hypot(pixels[offset] - background[0], pixels[offset + 1] - background[1], pixels[offset + 2] - background[2]);
      const feather = smoothstep(CONFIG.background.threshold, CONFIG.background.threshold + CONFIG.background.feather, distance) * alpha;
      if (Math.random() <= feather) candidates.push(offset);
    }
  }
  if (!candidates.length) {
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const pixel = offset / 4;
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      const sourceNormX = crop.rect.x + (x / Math.max(1, width - 1)) * crop.rect.width;
      const sourceNormY = crop.rect.y + (y / Math.max(1, height - 1)) * crop.rect.height;
      if (pixels[offset + 3] > 0 && !crop.masks.some((mask) => sourceNormX >= mask.x && sourceNormX <= mask.x + mask.width && sourceNormY >= mask.y && sourceNormY <= mask.y + mask.height)) candidates.push(offset);
    }
  }
  if (!candidates.length) throw new Error("Machine photo has no visible pixels");

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const alpha = new Float32Array(count);
  const aspect = sourceWidth / sourceHeight;
  for (let index = 0; index < count; index += 1) {
    const pick = Math.min(candidates.length - 1, Math.floor(((index + Math.random() * 0.8) / count) * candidates.length));
    const offset = candidates[pick];
    const pixel = offset / 4;
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    const red = pixels[offset] / 255;
    const green = pixels[offset + 1] / 255;
    const blue = pixels[offset + 2] / 255;
    const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
    const normalizedX = x / Math.max(1, width - 1);
    const normalizedY = y / Math.max(1, height - 1);
    const centerRelief = Math.cos((normalizedX - 0.5) * Math.PI) * Math.cos((normalizedY - 0.5) * Math.PI) * 0.24;
    positions[index * 3] = (normalizedX - 0.5) * CONFIG.imageHeight * aspect;
    positions[index * 3 + 1] = (0.5 - normalizedY) * CONFIG.imageHeight;
    positions[index * 3 + 2] = (0.5 - luminance) * CONFIG.maxDepth + centerRelief;
    colors[index * 3] = red;
    colors[index * 3 + 1] = green;
    colors[index * 3 + 2] = blue;
    alpha[index] = pixels[offset + 3] / 255;
  }
  return { positions, colors, alpha };
}

function makeCloud(stage: Stage, image: HTMLImageElement, count: number, mobile: boolean, pixelRatio: number, group: THREE.Group): Cloud {
  const sample = samplePhoto(image, stage.imageId, count, mobile);
  const seed = new Float32Array(count);
  const scatter = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    seed[index] = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const distance = CONFIG.scatter.distance * (0.2 + Math.random() * 0.8);
    scatter[index * 3] = Math.cos(angle) * distance;
    scatter[index * 3 + 1] = Math.sin(angle) * distance;
    scatter[index * 3 + 2] = (Math.random() - 0.5) * CONFIG.scatter.depth;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(sample.positions.slice(), 3));
  geometry.setAttribute("aTarget", new THREE.BufferAttribute(sample.positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(sample.colors, 3));
  geometry.setAttribute("aAlpha", new THREE.BufferAttribute(sample.alpha, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geometry.setDrawRange(0, count);
  geometry.computeBoundingSphere();
  const uniforms: MachineUniforms = {
    uTime: { value: 0 },
    uFocus: { value: 0.12 },
    uAssemble: { value: 0 },
    uMouse: { value: new THREE.Vector2(999, 999) },
    uRadius: { value: CONFIG.pointer.radius },
    uStrength: { value: CONFIG.pointer.strength },
    uDepthLift: { value: CONFIG.pointer.depthLift },
    uPointSize: { value: mobile ? CONFIG.pointSize.mobile : CONFIG.pointSize.desktop },
    uPixelRatio: { value: pixelRatio },
    uTint: { value: new THREE.Color(CONFIG.colors.tint) },
    uFogColor: { value: new THREE.Color(CONFIG.fog.color) },
    uFogNear: { value: CONFIG.fog.near },
    uFogFar: { value: CONFIG.fog.far },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.position.set(stage.position[0], stage.position[1], stage.position[2]);
  points.frustumCulled = false;
  group.add(points);
  const modelGroup = new THREE.Group();
  modelGroup.position.set(stage.position[0], stage.position[1], stage.position[2]);
  modelGroup.visible = false;
  group.add(modelGroup);
  return { stage, points, uniforms, localMouse: new THREE.Vector2(999, 999), mouseTarget: new THREE.Vector2(999, 999), modelGroup, modelMaterials: [] };
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose?.();
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const material of materials) {
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture) value.dispose();
      });
      material.dispose();
    }
  });
}

function positionFor(stage: Stage, close: boolean, angleDirection: number, distanceOverride?: number) {
  const [x, y, z] = stage.position;
  const distance = distanceOverride ?? (close ? CONFIG.cameraCloseDistance : CONFIG.cameraWideDistance);
  const orbit = CONFIG.cameraOrbitRadians * angleDirection;
  return {
    x: x + Math.sin(orbit) * distance,
    y: y + (close ? 0.24 : 0.3) + Math.sin(orbit * 0.5) * 0.12,
    z: z + Math.cos(orbit) * distance,
    tx: x,
    ty: y + CONFIG.cameraLookYOffset + Math.sin(orbit) * 0.08,
    tz: z,
    fov: close ? CONFIG.fov * 0.9 : CONFIG.fov,
  };
}

export function MachineryParticles({ onFallback }: { onFallback: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progress = useRef<HTMLSpanElement>(null);
  const also = useRef<HTMLParagraphElement>(null);
  const callbackRef = useRef(onFallback);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const focusedIndexRef = useRef(0);
  const [ready, setReady] = useState(false);
  const stages = stageList();

  useEffect(() => { callbackRef.current = onFallback; }, [onFallback]);

  useEffect(() => {
    const canvasElement = canvas.current;
    const section = overlay.current?.closest<HTMLElement>("#machinery");
    if (!canvasElement || !section || !stages.length) return;
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvasElement.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      callbackRef.current();
      return;
    }
    if (!gl) {
      callbackRef.current();
      return;
    }
    const precisionOK = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].every((shader) => [gl.HIGH_FLOAT, gl.MEDIUM_FLOAT].some((precision) => {
      const value = gl?.getShaderPrecisionFormat(shader, precision);
      return Boolean(value && value.precision > 0);
    }));
    if (!precisionOK) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      callbackRef.current();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvasElement, context: gl, alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      callbackRef.current();
      return;
    }

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const mobile = coarse || window.innerWidth < CONFIG.mobileBreakpoint;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? CONFIG.maxPixelRatio.mobile : CONFIG.maxPixelRatio.desktop);
    const budget = mobile ? CONFIG.particleBudget.mobile : CONFIG.particleBudget.desktop;
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(CONFIG.colors.background, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(CONFIG.fog.color, CONFIG.fog.near, CONFIG.fog.far);
    scene.add(new THREE.AmbientLight(CONFIG.colors.machineLight, 1.25));
    const directional = new THREE.DirectionalLight(CONFIG.colors.machineLight, 2.4);
    directional.position.set(4, 7, 8);
    scene.add(directional);
    const camera = new THREE.PerspectiveCamera(CONFIG.fov, 1, CONFIG.near, CONFIG.far);
    const cameraRig = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, fov: CONFIG.fov };
    const firstCamera = positionFor(stages[0], false, -1, CONFIG.cameraStartDistance);
    Object.assign(cameraRig, firstCamera);
    const placeCamera = () => {
      camera.position.set(cameraRig.x, cameraRig.y, cameraRig.z);
      camera.lookAt(cameraRig.tx, cameraRig.ty, cameraRig.tz);
      if (camera.fov !== cameraRig.fov) {
        camera.fov = cameraRig.fov;
        camera.updateProjectionMatrix();
      }
    };
    placeCamera();

    const clouds: Cloud[] = [];
    Object.values(CONFIG.modelFiles).forEach((filename) => { void modelExists(filename); });
    const draco = new DRACOLoader();
    draco.setDecoderPath(CONFIG.dracoDecoderPath);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(draco);
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let rafId = 0;
    let disposed = false;
    let inView = false;
    let tabVisible = !document.hidden;
    let previousFrame = 0;
    let highFrameStart = 0;
    let performanceReduced = false;
    let scrollContext: gsap.Context | null = null;
    let scrollTimeline: gsap.core.Timeline | null = null;
    let pendingJump: number | null = null;
    const pointerNdc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const worldPoint = new THREE.Vector3();
    let pointerActive = false;

    const updateSize = () => {
      const rect = canvasElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    updateSize();
    resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(section);

    const updateLod = (focusIndex: number) => {
      clouds.forEach((cloud, index) => {
        const distance = Math.abs(index - focusIndex);
        const count = distance === 0 ? budget.focus : distance === 1 ? budget.neighbor : budget.distant;
        const renderedCount = Math.max(1, Math.round(count * (performanceReduced ? CONFIG.performanceReduction : 1)));
        cloud.points.geometry.setDrawRange(0, Math.min(cloud.points.geometry.getAttribute("aSeed").count, renderedCount));
      });
    };

    const syncFocusedMachine = (progressValue: number) => {
      const index = Math.min(stages.length - 1, Math.floor(Math.max(0, Math.min(0.999999, progressValue)) * stages.length));
      focusedIndexRef.current = index;
      updateLod(index);
      chipRefs.current.forEach((button, chipIndex) => {
        if (!button) return;
        const active = chipIndex === index;
        button.setAttribute("aria-pressed", String(active));
        button.dataset.active = String(active);
      });
      const fill = progress.current;
      if (fill) fill.style.transform = `scaleY(${Math.max(0, Math.min(1, progressValue))})`;
      clouds.forEach((cloud, cloudIndex) => {
        const focus = cloud.uniforms.uFocus.value;
        cloud.modelMaterials.forEach(({ material, color, opacity }) => {
          if ("opacity" in material) material.opacity = opacity * Math.max(0.12, focus);
          if (color && "color" in material && material.color instanceof THREE.Color) material.color.copy(color).multiplyScalar(Math.max(0.3, focus));
        });
        if (cloudIndex !== index) cloud.mouseTarget.set(999, 999);
      });
      captionRefs.current.forEach((caption, captionIndex) => {
        caption?.setAttribute("aria-hidden", String(captionIndex !== index));
      });
    };

    const scrollToMachine = (index: number) => {
      if (!scrollTimeline) {
        pendingJump = index;
        return;
      }
      const trigger = ScrollTrigger.getById("hsons-machinery-journey");
      if (!trigger) return;
      const ratio = (index + 0.045) / stages.length;
      window.dispatchEvent(new CustomEvent("hsons:scroll-to-position", { detail: trigger.start + (trigger.end - trigger.start) * ratio }));
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvasElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointerActive = true;
    };
    const onPointerLeave = () => { pointerActive = false; };
    canvasElement.addEventListener("pointermove", onPointerMove, { passive: true });
    canvasElement.addEventListener("pointerleave", onPointerLeave);
    canvasElement.addEventListener("pointercancel", onPointerLeave);

    const animate = (time: number) => {
      rafId = 0;
      if (disposed || !inView || !tabVisible) return;
      if (previousFrame) {
        const frameTime = time - previousFrame;
        if (frameTime > CONFIG.frameBudgetMs) {
          if (!highFrameStart) highFrameStart = time;
          if (!performanceReduced && time - highFrameStart >= CONFIG.highFrameDurationMs) {
            performanceReduced = true;
            updateLod(focusedIndexRef.current);
          }
        } else highFrameStart = 0;
      }
      previousFrame = time;
      placeCamera();
      const focusIndex = focusedIndexRef.current;
      if (pointerActive) {
        raycaster.setFromCamera(pointerNdc, camera);
        const focused = clouds[focusIndex];
        if (focused) {
          const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -focused.points.position.z);
          if (raycaster.ray.intersectPlane(plane, worldPoint)) focused.mouseTarget.copy(worldPoint).sub(focused.points.position);
        }
      } else clouds[focusIndex]?.mouseTarget.set(999, 999);
      clouds.forEach((cloud) => {
        cloud.uniforms.uTime.value = time / 1000;
        cloud.localMouse.lerp(cloud.mouseTarget, cloud.mouseTarget.x > 900 ? CONFIG.pointer.returnSpeed : CONFIG.pointer.smoothing);
        cloud.uniforms.uMouse.value.copy(cloud.localMouse);
      });
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    const startRendering = () => {
      if (rafId || disposed || !inView || !tabVisible) return;
      previousFrame = 0;
      rafId = window.requestAnimationFrame(animate);
    };
    const updateVisibility = (visible: boolean) => {
      inView = visible;
      if (visible) startRendering();
      else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    intersectionObserver = new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting), { threshold: 0.01 });
    intersectionObserver.observe(section);
    const onDocumentVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startRendering();
      else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", onDocumentVisibility);

    const addOptionalModel = async (cloud: Cloud) => {
      const filename = CONFIG.modelFiles[cloud.stage.id];
      if (!filename) return;
      try {
        if (!(await modelExists(filename)) || disposed) return;
        gltfLoader.load(`${CONFIG.modelUrl}${filename}`, (gltf) => {
          if (disposed) {
            disposeObject(gltf.scene);
            return;
          }
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const largest = Math.max(size.x, size.y, size.z) || 1;
          const scale = CONFIG.modelScale / largest;
          gltf.scene.scale.setScalar(scale);
          gltf.scene.position.sub(center.multiplyScalar(scale));
          gltf.scene.traverse((object) => {
            const mesh = object as THREE.Mesh;
            if (!mesh.isMesh || !mesh.material) return;
            const sourceMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            const cloned = sourceMaterials.map((sourceMaterial) => {
              const material = sourceMaterial.clone();
              const color = "color" in material && material.color instanceof THREE.Color ? material.color.clone() : undefined;
              const opacity = "opacity" in material && typeof material.opacity === "number" ? material.opacity : 1;
              cloud.modelMaterials.push({ material, color, opacity });
              return material;
            });
            mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
          });
          cloud.modelGroup.add(gltf.scene);
          cloud.modelGroup.visible = true;
          cloud.points.visible = false;
        }, undefined, () => undefined);
      } catch {
        // Optional client models are allowed to be absent.
      }
    };

    const buildJourney = async () => {
      try {
        const images = await Promise.all(stages.map((stage) => loadImage(stage.imagePath)));
        if (disposed) return;
        images.forEach((image, index) => clouds.push(makeCloud(stages[index], image, mobile ? CONFIG.particleBudget.mobile.focus : CONFIG.particleBudget.desktop.focus, mobile, pixelRatio, scene)));
        setReady(true);
        updateLod(0);
        const wideStart = positionFor(stages[0], false, -1, CONFIG.cameraStartDistance);
        Object.assign(cameraRig, wideStart);
        placeCamera();
        const localOverlays = overlay.current;
        if (!localOverlays) return;

        scrollContext = gsap.context(() => {
          const sequence = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              id: "hsons-machinery-journey",
              trigger: section,
              pin: true,
              scrub: true,
              start: "top top",
              end: () => {
                const perMachine = window.innerWidth < CONFIG.mobileBreakpoint ? CONFIG.mobileScrollViewportsPerMachine : CONFIG.scrollViewportsPerMachine;
                return `+=${Math.round(window.innerHeight * perMachine * stages.length)}`;
              },
              invalidateOnRefresh: true,
              onUpdate: (self) => syncFocusedMachine(self.progress),
            },
          });
          const stageDuration = 1;
          stages.forEach((stage, index) => {
            const start = index * stageDuration;
            const current = clouds[index];
            const direction = index % 2 === 0 ? 1 : -1;
            const wide = positionFor(stage, false, -direction);
            const close = positionFor(stage, true, direction);
            const closeOrbit = positionFor(stage, true, -direction);
            if (index === 0) {
              sequence.to(cameraRig, { ...wide, duration: CONFIG.keyframes.arrive, ease: CONFIG.ease }, start);
            } else {
              const previous = clouds[index - 1];
              sequence.to(previous.uniforms.uFocus, { value: 0.12, duration: CONFIG.keyframes.focusFade, ease: CONFIG.ease }, start);
              const priorCaption = captionRefs.current[index - 1];
              if (priorCaption) sequence.to(priorCaption, { autoAlpha: 0, y: -8, duration: CONFIG.keyframes.captionFade }, start);
            }

            sequence.to(current.uniforms.uFocus, { value: 1, duration: CONFIG.keyframes.focusFade, ease: CONFIG.ease }, start);
            sequence.fromTo(current.uniforms.uAssemble, { value: 0 }, { value: 1, duration: CONFIG.keyframes.assemble, ease: "power2.out" }, start + 0.015);
            const caption = captionRefs.current[index];
            if (caption) sequence.fromTo(caption, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: CONFIG.keyframes.captionFade }, start + 0.04);

            const zoomStart = start + CONFIG.keyframes.arrive;
            sequence.to(cameraRig, { ...close, duration: CONFIG.keyframes.zoomIn, ease: CONFIG.ease }, zoomStart);
            const holdStart = zoomStart + CONFIG.keyframes.zoomIn;
            sequence.to(cameraRig, { ...closeOrbit, duration: CONFIG.keyframes.hold, ease: CONFIG.ease }, holdStart);
            const zoomOutAt = holdStart + CONFIG.keyframes.hold;
            sequence.to(cameraRig, { ...wide, duration: CONFIG.keyframes.zoomOut, ease: CONFIG.ease }, zoomOutAt);
            if (index < stages.length - 1) {
              const nextDirection = (index + 1) % 2 === 0 ? 1 : -1;
              const nextWide = positionFor(stages[index + 1], false, -nextDirection);
              const travelStart = zoomOutAt + CONFIG.keyframes.zoomOut;
              const middle = {
                x: (wide.x + nextWide.x) / 2 + direction * 0.75,
                y: (wide.y + nextWide.y) / 2 + 0.55,
                z: (wide.z + nextWide.z) / 2 + 0.5,
                tx: (wide.tx + nextWide.tx) / 2,
                ty: (wide.ty + nextWide.ty) / 2,
                tz: (wide.tz + nextWide.tz) / 2,
                fov: CONFIG.fov,
              };
              sequence.to(cameraRig, { ...middle, duration: CONFIG.keyframes.travel * 0.46, ease: CONFIG.ease }, travelStart);
              sequence.to(cameraRig, { ...nextWide, duration: CONFIG.keyframes.travel * 0.54, ease: CONFIG.ease }, travelStart + CONFIG.keyframes.travel * 0.46);
            }
          });
          if (also.current) sequence.fromTo(also.current, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.18 }, stages.length - 0.12);
          if (progress.current) sequence.to(progress.current, { scaleY: 1, duration: sequence.duration(), ease: "none" }, 0);
          scrollTimeline = sequence;
          timelineRef.current = sequence;
          sequence.scrollTrigger?.refresh();
        }, section);
        ScrollTrigger.refresh();
        if (pendingJump !== null) scrollToMachine(pendingJump);
        clouds.forEach((cloud) => { void addOptionalModel(cloud); });
      } catch {
        if (!disposed) callbackRef.current();
      }
    };
    void buildJourney();

    const canvasKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const index = focusedIndexRef.current;
      const next = event.key === "ArrowRight" ? Math.min(stages.length - 1, index + 1) : Math.max(0, index - 1);
      scrollToMachine(next);
    };
    canvasElement.addEventListener("keydown", canvasKeyDown as EventListener);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onDocumentVisibility);
      canvasElement.removeEventListener("pointermove", onPointerMove);
      canvasElement.removeEventListener("pointerleave", onPointerLeave);
      canvasElement.removeEventListener("pointercancel", onPointerLeave);
      canvasElement.removeEventListener("keydown", canvasKeyDown as EventListener);
      scrollContext?.revert();
      timelineRef.current?.kill();
      clouds.forEach((cloud) => {
        cloud.points.geometry.dispose();
        cloud.points.material.dispose();
        disposeObject(cloud.modelGroup);
      });
      draco.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
    // This renderer is intentionally constructed once per mounted canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChipKeyDown = (event: KeyboardEvent<HTMLButtonElement>, machineId: string) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const enabled = SITE_CONTENT.machineryStrip.items.filter((machine) => "imageId" in machine && Boolean(machine.imageId && machine.imageId in CONFIG.machines));
    const current = Math.max(0, enabled.findIndex((machine) => "imageId" in machine && machine.imageId === machineId));
    const next = event.key === "Home" ? 0 : event.key === "End" ? enabled.length - 1 : ["ArrowRight", "ArrowDown"].includes(event.key) ? Math.min(enabled.length - 1, current + 1) : Math.max(0, current - 1);
    const nextMachineId = enabled[next] && "imageId" in enabled[next] ? enabled[next].imageId : undefined;
    const buttonIndex = SITE_CONTENT.machineryStrip.items.findIndex((machine) => "imageId" in machine && machine.imageId === nextMachineId);
    chipRefs.current[buttonIndex]?.focus();
    scrollToMachineFromClick(next);
  };

  const scrollToMachineFromClick = (index: number) => {
    const trigger = ScrollTrigger.getById("hsons-machinery-journey");
    if (!trigger) return;
    window.dispatchEvent(new CustomEvent("hsons:scroll-to-position", { detail: trigger.start + (trigger.end - trigger.start) * ((index + 0.045) / stages.length) }));
  };

  const machines = SITE_CONTENT.machineryStrip.items;
  return (
    <div ref={overlay} className="pointer-events-none absolute inset-0">
      <canvas ref={canvas} className="machinery-tour-canvas pointer-events-auto absolute inset-0 h-full w-full" role="application" tabIndex={0} aria-label="Interactive 3D tour of Hsons machinery" aria-describedby="machinery-tour-keyboard-help" style={{ touchAction: "pan-y" }} />
      <span id="machinery-tour-keyboard-help" className="sr-only">{SITE_CONTENT.machineryInteractive.keyboardInstruction}</span>
      {!ready && <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center" aria-live="polite"><p className="rounded-full bg-brand-green-deep/90 px-4 py-2 text-sm text-brand-cream">{SITE_CONTENT.machineryInteractive.loadingLabel} {stages[0]?.name}</p></div>}
      <div className="absolute bottom-32 left-6 z-10 flex items-end gap-4 sm:bottom-36 sm:left-10 lg:left-16">
        <span className="relative h-14 w-px shrink-0 overflow-hidden bg-brand-cream/35" aria-hidden="true"><span ref={progress} className="absolute inset-0 origin-bottom scale-y-0 bg-brand-mint" /></span>
        <div className="relative min-h-20 min-w-0">
          {stages.map((stage, index) => <div key={stage.id} ref={(node) => { captionRefs.current[index] = node; }} className="absolute bottom-0 left-0 min-w-[min(80vw,36rem)] opacity-0" aria-hidden={index !== 0}>
            <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-brand-mint">{String(index + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}</p>
            <h3 className="font-display text-2xl font-extrabold text-brand-cream sm:text-4xl">{stage.name}</h3>
            <p className="mt-1 text-sm font-medium text-brand-cream/90 sm:text-base">{stage.caption}</p>
          </div>)}
        </div>
      </div>
      <p ref={also} className="absolute bottom-[6.4rem] right-6 z-10 max-w-64 text-right text-sm font-medium text-brand-cream sm:right-10 lg:right-16" style={{ opacity: 0 }}><span className="font-semibold text-brand-mint">{SITE_CONTENT.machineryInteractive.alsoPrefix}</span> {SITE_CONTENT.machineryInteractive.alsoMachine}</p>
      <div className="pointer-events-auto absolute inset-x-4 bottom-4 z-20 flex justify-center sm:inset-x-8 sm:bottom-6">
        <div className="flex max-w-full flex-nowrap gap-2 overflow-x-auto overscroll-x-contain rounded-full bg-brand-green-deep/75 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" data-lenis-prevent role="group" aria-label={SITE_CONTENT.machineryInteractive.heading}>
          {machines.map((machine, index) => {
            const imageId = "imageId" in machine ? machine.imageId : undefined;
            const available = Boolean(imageId && imageId in CONFIG.machines);
            return <button
              key={machine.id}
              ref={(node) => { if (available) chipRefs.current[index] = node; }}
              type="button"
              disabled={!available}
              data-journey-chip={available ? index : undefined}
              data-active={index === 0}
              aria-pressed={index === 0}
              onClick={() => available && scrollToMachineFromClick(stages.findIndex((stage) => stage.imageId === imageId))}
              onKeyDown={(event) => imageId && onChipKeyDown(event, imageId)}
              className="shrink-0 rounded-full border border-brand-cream/25 bg-brand-green/90 px-4 py-2 text-xs font-semibold text-brand-cream transition-colors data-[active=true]:border-brand-mint data-[active=true]:bg-brand-mint data-[active=true]:text-brand-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              {machine.caption}{!available && <span className="ml-1 block text-[9px] font-normal">{SITE_CONTENT.machineryStrip.missingPhotoLabel}</span>}
            </button>;
          })}
        </div>
      </div>
    </div>
  );
}
