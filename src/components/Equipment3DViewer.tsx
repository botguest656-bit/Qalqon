import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { localizeText } from '../data/i18n';
import type { LangCode } from '../types/qalqon';
import {
  CAMERA_DAMP_LAMBDA,
  CAMERA_PRESETS,
  CAMERA_SETTLE_EPSILON,
  CAMERA_TARGET_Y,
  DEFAULT_ZOOM_DISTANCE,
  MAX_ZOOM_DISTANCE,
  MIN_ZOOM_DISTANCE,
  clampZoomDistance,
  dampValue,
  distanceToZoomPercent,
  isAtZoomLimit,
  resolveCameraPreset,
  stepZoomDistance,
  type CameraPresetId,
} from '../utils/viewer3d';

type ModelKind = 'rifle' | 'grenade' | 'mine' | 'compass' | 'medkit' | 'shield';

interface Equipment3DViewerProps {
  slug: string;
  fallbackImage?: string;
  alt: string;
  lang?: LangCode;
}

// Pre-allocated math helpers (zero GC inside animation frames)
const _dir = new THREE.Vector3();
const _targetOffset = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function resolveKind(slug: string): ModelKind {
  const s = slug.toLowerCase();
  if (/(ak|svd|pkm|weapon|qurol|rifle|snip|avtomat)/.test(s)) return 'rifle';
  if (/(grenade|granat|rgd|f-1|f1)/.test(s)) return 'grenade';
  if (/(mine|mina|tm-62|pmn|eng|muhandis)/.test(s)) return 'mine';
  if (/(topo|compass|kompas|azimut|map|xarita)/.test(s)) return 'compass';
  if (/(med|tib|jg|first-aid|cbrn|ozk|rcbz)/.test(s)) return 'medkit';
  return 'shield';
}

function buildEquipmentGroup(kind: ModelKind): THREE.Group {
  const group = new THREE.Group();
  const metalDark = new THREE.MeshStandardMaterial({ color: 0x262e2a, metalness: 0.78, roughness: 0.36 });
  const gunmetal = new THREE.MeshStandardMaterial({ color: 0x3b4540, metalness: 0.82, roughness: 0.28 });
  const olive = new THREE.MeshStandardMaterial({ color: 0x3f543d, metalness: 0.18, roughness: 0.68 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6f4324, metalness: 0.08, roughness: 0.74 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.86, roughness: 0.24 });
  const sand = new THREE.MeshStandardMaterial({ color: 0xd6c7a9, metalness: 0.16, roughness: 0.65 });
  const red = new THREE.MeshStandardMaterial({ color: 0xb84038, metalness: 0.2, roughness: 0.55 });

  if (kind === 'rifle') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.16), metalDark);
    receiver.position.set(0, 0.05, 0);
    group.add(receiver);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.14), wood);
    stock.position.set(-1.0, -0.04, 0);
    stock.rotation.z = 0.09;
    group.add(stock);

    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.15), wood);
    handguard.position.set(0.88, 0.05, 0);
    group.add(handguard);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.35, 16), gunmetal);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(1.5, 0.07, 0);
    group.add(barrel);

    const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 14), gunmetal);
    gasTube.rotation.z = Math.PI / 2;
    gasTube.position.set(0.96, 0.18, 0);
    group.add(gasTube);

    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.18, 12), metalDark);
    muzzle.rotation.z = Math.PI / 2;
    muzzle.position.set(2.2, 0.07, 0);
    group.add(muzzle);

    const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.05), metalDark);
    frontSight.position.set(1.98, 0.18, 0);
    group.add(frontSight);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.12), wood);
    grip.position.set(-0.34, -0.22, 0);
    grip.rotation.z = -0.35;
    group.add(grip);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.13), metalDark);
    mag.position.set(0.24, -0.36, 0);
    mag.rotation.z = 0.28;
    group.add(mag);
    group.scale.setScalar(0.72);
    group.position.x = -0.28;
  } else if (kind === 'grenade') {
    const body = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.01, -0.68),
          new THREE.Vector2(0.32, -0.6),
          new THREE.Vector2(0.46, -0.3),
          new THREE.Vector2(0.48, 0.02),
          new THREE.Vector2(0.42, 0.36),
          new THREE.Vector2(0.22, 0.56),
          new THREE.Vector2(0.16, 0.66),
        ],
        24
      ),
      olive
    );
    group.add(body);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.475, 0.025, 10, 28), gold);
    band.rotation.x = Math.PI / 2;
    group.add(band);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.26, 20), gunmetal);
    neck.position.y = 0.72;
    group.add(neck);

    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.9, 0.05), metalDark);
    lever.position.set(0.3, 0.35, 0);
    lever.rotation.z = -0.26;
    group.add(lever);

    const pin = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 20), gold);
    pin.position.set(-0.22, 0.76, 0);
    group.add(pin);
    group.scale.setScalar(1.05);
  } else if (kind === 'mine') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.32, 32), olive);
    group.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.04, 10, 32), metalDark);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.14;
    group.add(rim);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.12, 24), gunmetal);
    plate.position.y = 0.2;
    group.add(plate);
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 16), gold);
    fuse.position.y = 0.27;
    group.add(fuse);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 18, Math.PI), metalDark);
    handle.position.set(0.96, 0, 0);
    handle.rotation.z = -Math.PI / 2;
    group.add(handle);
    group.rotation.x = 0.25;
  } else if (kind === 'compass') {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.22, 36), metalDark);
    group.add(housing);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 12, 42), gold);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.1;
    group.add(bezel);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 32), sand);
    dial.position.y = 0.11;
    group.add(dial);
    const north = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.56, 4), red);
    north.rotation.x = -Math.PI / 2;
    north.position.set(0, 0.16, -0.26);
    group.add(north);
    const south = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.56, 4), metalDark);
    south.rotation.x = Math.PI / 2;
    south.position.set(0, 0.16, 0.26);
    group.add(south);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), gold);
    cap.position.y = 0.16;
    group.add(cap);
    group.rotation.x = 0.65;
  } else if (kind === 'medkit') {
    const caseBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.96, 0.44), olive);
    group.add(caseBody);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.48), gold);
    trim.position.y = 0.44;
    group.add(trim);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.06), sand);
    crossH.position.z = 0.23;
    group.add(crossH);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.06), sand);
    crossV.position.z = 0.23;
    group.add(crossV);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI), metalDark);
    handle.position.y = 0.48;
    group.add(handle);
  } else {
    const sh = new THREE.Shape();
    sh.moveTo(0, 1.05);
    sh.lineTo(0.8, 0.76);
    sh.bezierCurveTo(0.82, 0.04, 0.55, -0.62, 0, -1.04);
    sh.bezierCurveTo(-0.55, -0.62, -0.82, 0.04, -0.8, 0.76);
    sh.closePath();
    const plate = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.04,
        bevelSegments: 3,
      }),
      olive
    );
    plate.geometry.center();
    group.add(plate);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 6), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.z = 0.06;
    group.add(rim);
  }

  // Slight elevation so model centers gracefully above bottom control bar
  group.position.y += 0.12;
  return group;
}

export default function Equipment3DViewer({
  slug,
  fallbackImage,
  alt,
  lang = 'uz-latn',
}: Equipment3DViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(false);
  const isSoftwareGlRef = useRef(false);
  const transitionGoalRef = useRef<THREE.Vector3 | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const lastZoomReportRef = useRef<number>(100);
  const lastZoomTimeRef = useRef<number>(0);

  const [use2D, setUse2D] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('iso');
  const [zoomDistance, setZoomDistance] = useState<number>(DEFAULT_ZOOM_DISTANCE);
  const [autoRotate, setAutoRotate] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    autoRotateRef.current = autoRotate && !isSoftwareGlRef.current;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotateRef.current;
    }
    requestRenderRef.current?.();
  }, [autoRotate]);

  const syncZoomState = useCallback((dist: number, force = false) => {
    const clamped = clampZoomDistance(dist);
    const pct = distanceToZoomPercent(clamped);
    const now = performance.now();
    if (!force && pct === lastZoomReportRef.current && now - lastZoomTimeRef.current < 80) {
      return;
    }
    lastZoomReportRef.current = pct;
    lastZoomTimeRef.current = now;
    setZoomDistance(clamped);
  }, []);

  useEffect(() => {
    if (use2D) return;
    const container = hostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    isSoftwareGlRef.current = isSoftwareGl;
    if (isSoftwareGl && autoRotateRef.current) {
      autoRotateRef.current = false;
      setAutoRotate(false);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setUse2D(true);
      return;
    }

    const w = container.clientWidth || 420;
    const h = container.clientHeight || 300;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio environment reflections for crisp metallic surfaces
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const defaultPreset = resolveCameraPreset('iso');
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(...defaultPreset.position);
    cameraRef.current = camera;

    // 3-point warm/cool tactical studio lighting
    scene.add(new THREE.HemisphereLight(0xd6c7a9, 0x0b1d15, 0.95));
    const key = new THREE.DirectionalLight(0xffe7b2, 2.25);
    key.position.set(3.2, 4.2, 4.0);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x49a57d, 1.45);
    rim.position.set(-3.2, 2.0, -3.0);
    scene.add(rim);

    const model = buildEquipmentGroup(resolveKind(slug));
    scene.add(model);

    // Subtle grounded contact shadow beneath model
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.82;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, CAMERA_TARGET_Y, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = MIN_ZOOM_DISTANCE;
    controls.maxDistance = MAX_ZOOM_DISTANCE;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI - 0.18;
    controls.zoomSpeed = 0.85;
    controls.rotateSpeed = 0.78;
    controls.autoRotate = autoRotateRef.current && !isSoftwareGl;
    controls.autoRotateSpeed = 1.45;
    controls.update();
    controlsRef.current = controls;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTickTime = performance.now();

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.max(0.001, Math.min((now - lastTickTime) / 1000, 0.1));
        lastTickTime = now;

        let keepAnimating = false;

        // Smooth exponentially damped camera transition (presets / zoom buttons / reset)
        const goal = transitionGoalRef.current;
        if (goal) {
          camera.position.x = dampValue(camera.position.x, goal.x, CAMERA_DAMP_LAMBDA, dt);
          camera.position.y = dampValue(camera.position.y, goal.y, CAMERA_DAMP_LAMBDA, dt);
          camera.position.z = dampValue(camera.position.z, goal.z, CAMERA_DAMP_LAMBDA, dt);

          const remaining = camera.position.distanceTo(goal);
          if (remaining <= CAMERA_SETTLE_EPSILON) {
            camera.position.copy(goal);
            transitionGoalRef.current = null;
            syncZoomState(camera.position.distanceTo(controls.target), true);
          } else {
            keepAnimating = true;
            syncZoomState(camera.position.distanceTo(controls.target), false);
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged || (autoRotateRef.current && !isSoftwareGl)) {
          keepAnimating = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepAnimating)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    const handleControlStart = () => {
      // Cancel scripted transition immediately so controls never fight the user
      transitionGoalRef.current = null;
    };
    const handleControlChange = () => {
      if (!transitionGoalRef.current) {
        syncZoomState(camera.position.distanceTo(controls.target), false);
      }
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    });
    ro.observe(container);

    // Initial render
    setActivePreset('iso');
    syncZoomState(camera.position.distanceTo(controls.target), true);
    requestRender();

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      shadowTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [slug, use2D, syncZoomState]);

  const applyCameraPreset = (presetId: CameraPresetId) => {
    const preset = resolveCameraPreset(presetId);
    setActivePreset(preset.id);
    setAutoRotate(false);
    autoRotateRef.current = false;
    if (controlsRef.current) controlsRef.current.autoRotate = false;

    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;

    const nextGoal = new THREE.Vector3(...preset.position);
    transitionGoalRef.current = nextGoal;
    requestRenderRef.current?.();
  };

  const handleSmoothZoom = (direction: 'in' | 'out') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const basePos = transitionGoalRef.current ?? camera.position;
    _targetOffset.copy(basePos).sub(controls.target);
    const currentDist = _targetOffset.length() || DEFAULT_ZOOM_DISTANCE;
    const targetDist = stepZoomDistance(currentDist, direction);

    if (targetDist === clampZoomDistance(currentDist) && Math.abs(targetDist - currentDist) < 0.01) {
      syncZoomState(targetDist, true);
      return;
    }

    _dir.copy(_targetOffset).normalize();
    transitionGoalRef.current = new THREE.Vector3()
      .copy(controls.target)
      .addScaledVector(_dir, targetDist);
    syncZoomState(targetDist, true);
    requestRenderRef.current?.();
  };

  const handleReset = () => {
    applyCameraPreset('iso');
  };

  const zoomPct = distanceToZoomPercent(zoomDistance);
  const { atMin: atMaxZoom, atMax: atMinZoom } = isAtZoomLimit(zoomDistance);

  return (
    <div
      className="rounded-2xl border border-[#D6C7A9]/22 bg-[#07100D] overflow-hidden"
      data-testid="equipment-3d-viewer"
      data-preset={activePreset}
      data-zoom={zoomPct}
      data-mode={use2D ? '2d' : '3d'}
    >
      {/* Unobstructed 3D / 2D viewport */}
      <div className="relative h-[220px] sm:h-[260px] w-full bg-[#07100D]">
        {use2D && fallbackImage ? (
          <img src={fallbackImage} alt={alt} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div
            ref={hostRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
            aria-label={alt}
          />
        )}

        {/* Top bar: subtle orientation readout + 2D/3D toggle */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          {!use2D ? (
            <span className="px-2.5 py-1 rounded-lg bg-[#07100D]/90 border border-[#D6C7A9]/18 text-[10.5px] font-mono-num font-semibold text-[#D6C7A9]">
              {localizeText(resolveCameraPreset(activePreset).label, lang)} · {zoomPct}%
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-[#07100D]/90 border border-[#D6C7A9]/18 text-[10.5px] font-semibold text-[#D6C7A9]">
              {localizeText('2D rasm', lang)}
            </span>
          )}
          <button
            type="button"
            onClick={() => setUse2D((v) => !v)}
            className="pointer-events-auto px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[#D6C7A9]/28 bg-[#07100D]/92 text-[#F5F2EB] hover:border-[#D4A843]/55 transition-colors cursor-pointer"
          >
            {use2D ? localizeText('3D koʻrish', lang) : localizeText('2D rasm', lang)}
          </button>
        </div>
      </div>

      {/* Attached bottom control bar — zero viewport occlusion on desktop & mobile */}
      {!use2D && (
        <div className="px-3 py-2.5 border-t border-[#D6C7A9]/14 bg-[#060E0B] flex items-center justify-between gap-2 flex-wrap">
          {/* Quick camera angle presets */}
          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg border border-[#D6C7A9]/20 bg-[#0A1612]"
            role="group"
            aria-label={localizeText('Kamera burchaklari', lang)}
          >
            {CAMERA_PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={localizeText(preset.ariaLabel, lang)}
                  onClick={() => applyCameraPreset(preset.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#D4A843]/22 text-[#E7C46A] border border-[#D4A843]/50'
                      : 'text-[#D6C7A9]/80 hover:text-[#F5F2EB] border border-transparent'
                  }`}
                >
                  {localizeText(preset.label, lang)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            {/* Smooth zoom controls with hard limits */}
            <div
              className="flex items-center gap-0.5 p-0.5 rounded-lg border border-[#D6C7A9]/20 bg-[#0A1612]"
              role="group"
              aria-label={localizeText('Yaqinlashtirish boshqaruvi', lang)}
            >
              <button
                type="button"
                onClick={() => handleSmoothZoom('out')}
                disabled={atMinZoom}
                aria-label={localizeText('Uzoqlashtir', lang)}
                className="p-1.5 rounded-md text-[#F5F2EB] hover:bg-[#11221B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span
                className="px-1.5 text-[10.5px] font-mono-num font-semibold text-[#D6C7A9] min-w-[38px] text-center"
                data-testid="zoom-level"
                aria-live="polite"
              >
                {zoomPct}%
              </span>
              <button
                type="button"
                onClick={() => handleSmoothZoom('in')}
                disabled={atMaxZoom}
                aria-label={localizeText('Yaqinlashtir', lang)}
                className="p-1.5 rounded-md text-[#F5F2EB] hover:bg-[#11221B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Auto-rotate & reset */}
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-pressed={autoRotate}
              aria-label={localizeText('Aylantirishni yoqish yoki oʻchirish', lang)}
              className="p-1.5 rounded-lg border border-[#D6C7A9]/22 bg-[#0A1612] text-[#D4A843] hover:bg-[#11221B] transition-colors cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={localizeText('Qayta tiklash', lang)}
              className="p-1.5 rounded-lg border border-[#D6C7A9]/22 bg-[#0A1612] text-[#F5F2EB] hover:bg-[#11221B] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
