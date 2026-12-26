import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type ModelKind = 'rifle' | 'grenade' | 'mine' | 'compass' | 'medkit' | 'shield';

interface Equipment3DViewerProps {
  slug: string;
  fallbackImage?: string;
  alt: string;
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
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.86, roughness: 0.25 });
  const sand = new THREE.MeshStandardMaterial({ color: 0xd6c7a9, metalness: 0.16, roughness: 0.65 });
  const red = new THREE.MeshStandardMaterial({ color: 0xb84038, metalness: 0.2, roughness: 0.55 });

  if (kind === 'rifle') {
    // Stylized multi-part rifle silhouette (receiver, barrel, muzzle brake, stock, grip, mag, handguard, gas tube, sights)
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
    group.scale.setScalar(0.85);
  } else if (kind === 'grenade') {
    const body = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.01, -0.68),
      new THREE.Vector2(0.32, -0.6),
      new THREE.Vector2(0.46, -0.3),
      new THREE.Vector2(0.48, 0.02),
      new THREE.Vector2(0.42, 0.36),
      new THREE.Vector2(0.22, 0.56),
      new THREE.Vector2(0.16, 0.66),
    ], 24), olive);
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
    group.scale.setScalar(1.1);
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
    group.rotation.x = 0.7;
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
      new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 3 }),
      olive
    );
    plate.geometry.center();
    group.add(plate);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 6), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.z = 0.06;
    group.add(rim);
  }
  return group;
}

export default function Equipment3DViewer({ slug, fallbackImage, alt }: Equipment3DViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [use2D, setUse2D] = useState(false);
  const [autoRotate, setAutoRotate] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (use2D) return;
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setUse2D(true);
      return;
    }

    const w = container.clientWidth || 420;
    const h = container.clientHeight || 280;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(0.5, 0.65, 3.6);
    cameraRef.current = camera;

    scene.add(new THREE.HemisphereLight(0xd6c7a9, 0x0b1d15, 1.0));
    const key = new THREE.DirectionalLight(0xffe7b2, 2.2);
    key.position.set(3, 4, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x49a57d, 1.4);
    rim.position.set(-3, 2, -3);
    scene.add(rim);

    const model = buildEquipmentGroup(resolveKind(slug));
    scene.add(model);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 1.8;
    controls.maxDistance = 6.2;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.6;
    controlsRef.current = controls;

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 280;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [slug, use2D, autoRotate]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const next = cam.position.clone().multiplyScalar(factor);
    const dist = next.length();
    if (dist >= 1.8 && dist <= 6.2) cam.position.copy(next);
  };

  const handleReset = () => {
    if (cameraRef.current) cameraRef.current.position.set(0.5, 0.65, 3.6);
    if (controlsRef.current) controlsRef.current.reset();
  };

  return (
    <div className="relative rounded-2xl border border-[#D6C7A9]/20 bg-[#07100D]/90 overflow-hidden h-[260px] sm:h-[300px]">
      {use2D && fallbackImage ? (
        <img src={fallbackImage} alt={alt} className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <div ref={hostRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setUse2D((v) => !v)}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-[#D6C7A9]/25 bg-[#07100D]/85 text-[#F5F2EB] hover:border-[#D4A843]/50 cursor-pointer"
        >
          {use2D ? '3D koʻrish' : '2D rasm'}
        </button>

        {!use2D && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-label="Aylantirishni yoqish/oʻchirish"
              className="p-1.5 rounded-lg border border-[#D6C7A9]/25 bg-[#07100D]/85 text-[#D4A843] hover:bg-[#11221B] cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              aria-label="Yaqinlashtir"
              className="p-1.5 rounded-lg border border-[#D6C7A9]/25 bg-[#07100D]/85 text-[#F5F2EB] hover:bg-[#11221B] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              aria-label="Uzoqlashtir"
              className="p-1.5 rounded-lg border border-[#D6C7A9]/25 bg-[#07100D]/85 text-[#F5F2EB] hover:bg-[#11221B] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Qayta tiklash"
              className="p-1.5 rounded-lg border border-[#D6C7A9]/25 bg-[#07100D]/85 text-[#F5F2EB] hover:bg-[#11221B] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
