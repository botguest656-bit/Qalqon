import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Shield3DProps {
  className?: string;
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function FallbackShield2D({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center w-full h-full ${className}`}
      aria-label="Qalqon 2D ramzi"
    >
      <svg viewBox="0 0 220 260" className="w-[210px] h-[250px] drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
        <defs>
          <linearGradient id="shBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B3B2D" />
            <stop offset="55%" stopColor="#0E2119" />
            <stop offset="100%" stopColor="#07120D" />
          </linearGradient>
          <linearGradient id="shGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0D488" />
            <stop offset="50%" stopColor="#D4A843" />
            <stop offset="100%" stopColor="#9E7420" />
          </linearGradient>
        </defs>
        <path
          d="M110 14 L196 46 L186 142 C178 192 146 226 110 246 C74 226 42 192 34 142 L24 46 Z"
          fill="url(#shBg)"
          stroke="url(#shGold)"
          strokeWidth="8"
        />
        <path
          d="M110 34 L176 58 L168 136 C162 178 136 206 110 224 C84 206 58 178 52 136 L44 58 Z"
          fill="none"
          stroke="rgba(214,199,169,0.35)"
          strokeWidth="2"
        />
        <path
          d="M110 68 L122 100 L156 100 L128 120 L138 152 L110 133 L82 152 L92 120 L64 100 L98 100 Z"
          fill="url(#shGold)"
        />
        <path
          d="M72 174 L110 198 L148 174"
          fill="none"
          stroke="url(#shGold)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Real procedural Three.js composite 3D shield for the Home hero.
 * Zero external model files (clean MIT/procedural geometry), respects prefers-reduced-motion,
 * and falls back gracefully to high-contrast 2D shield if WebGL is unavailable or disabled.
 */
export default function Shield3D({ className = '' }: Shield3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;
    if (!canUseWebGL()) {
      setFallback(true);
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.1, 5.2);

    // 3-point tactical studio lighting
    scene.add(new THREE.HemisphereLight(0xd6c7a9, 0x0b1d15, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffe7ad, 2.4);
    keyLight.position.set(3.2, 3.8, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x49a57d, 1.6);
    rimLight.position.set(-3.5, 1.2, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xd4a843, 1.2, 10);
    fillLight.position.set(0, -2.0, 2.8);
    scene.add(fillLight);

    // Materials (varied roughness & metalness between adjacent parts)
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x10281e,
      metalness: 0.62,
      roughness: 0.42,
    });
    const innerPlateMat = new THREE.MeshStandardMaterial({
      color: 0x1a3b2d,
      metalness: 0.45,
      roughness: 0.58,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a843,
      metalness: 0.88,
      roughness: 0.24,
    });
    const sandMat = new THREE.MeshStandardMaterial({
      color: 0xd6c7a9,
      metalness: 0.25,
      roughness: 0.62,
    });

    // Build heater shield shape
    const makeShieldShape = (s: number) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 1.38 * s);
      sh.lineTo(1.06 * s, 1.02 * s);
      sh.bezierCurveTo(1.08 * s, 0.05 * s, 0.72 * s, -0.82 * s, 0, -1.36 * s);
      sh.bezierCurveTo(-0.72 * s, -0.82 * s, -1.08 * s, 0.05 * s, -1.06 * s, 1.02 * s);
      sh.closePath();
      return sh;
    };

    const shieldGroup = new THREE.Group();

    // 1. Primary gold outer rim hull
    const outerGeo = new THREE.ExtrudeGeometry(makeShieldShape(1.0), {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    outerGeo.center();
    const outerMesh = new THREE.Mesh(outerGeo, goldMat);
    shieldGroup.add(outerMesh);

    // 2. Inset deep forest armor plate
    const bodyGeo = new THREE.ExtrudeGeometry(makeShieldShape(0.89), {
      depth: 0.19,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, armorMat);
    bodyMesh.position.z = 0.03;
    shieldGroup.add(bodyMesh);

    // 3. Raised inner crest plate
    const crestGeo = new THREE.ExtrudeGeometry(makeShieldShape(0.68), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    crestGeo.center();
    const crestMesh = new THREE.Mesh(crestGeo, innerPlateMat);
    crestMesh.position.z = 0.12;
    shieldGroup.add(crestMesh);

    // 4. Vertical tactical spine ridge
    const spineGeo = new THREE.BoxGeometry(0.08, 1.65, 0.08);
    const spineMesh = new THREE.Mesh(spineGeo, goldMat);
    spineMesh.position.set(0, 0.02, 0.18);
    shieldGroup.add(spineMesh);

    // 5. Central 8-point brass emblem star
    const starShape = new THREE.Shape();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.34 : 0.15;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    starGeo.center();
    const starMesh = new THREE.Mesh(starGeo, goldMat);
    starMesh.position.set(0, 0.12, 0.21);
    shieldGroup.add(starMesh);

    // 6. Central boss medallion
    const bossGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.09, 24);
    bossGeo.rotateX(Math.PI / 2);
    const bossMesh = new THREE.Mesh(bossGeo, sandMat);
    bossMesh.position.set(0, 0.12, 0.24);
    shieldGroup.add(bossMesh);

    // 7. Two lower chevron bars
    const chevShape = new THREE.Shape();
    chevShape.moveTo(-0.44, 0.1);
    chevShape.lineTo(0, -0.18);
    chevShape.lineTo(0.44, 0.1);
    chevShape.lineTo(0.37, 0.19);
    chevShape.lineTo(0, -0.05);
    chevShape.lineTo(-0.37, 0.19);
    chevShape.closePath();
    const chevGeo = new THREE.ExtrudeGeometry(chevShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    const chev1 = new THREE.Mesh(chevGeo, goldMat);
    chev1.position.set(0, -0.52, 0.18);
    shieldGroup.add(chev1);

    // 8. Corner rivets
    const rivetGeo = new THREE.SphereGeometry(0.045, 14, 14);
    const rivetCoords: [number, number][] = [
      [-0.78, 0.82],
      [0.78, 0.82],
      [-0.64, -0.16],
      [0.64, -0.16],
      [0, 1.06],
      [0, -1.04],
    ];
    for (const [rx, ry] of rivetCoords) {
      const r = new THREE.Mesh(rivetGeo, goldMat);
      r.position.set(rx, ry, 0.16);
      shieldGroup.add(r);
    }

    // 9. Subtle orbital halo ring
    const ringGeo = new THREE.TorusGeometry(1.78, 0.014, 12, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4a843,
      emissive: 0x3f2e09,
      metalness: 0.8,
      roughness: 0.35,
      transparent: true,
      opacity: 0.45,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.36;
    ringMesh.position.z = -0.35;
    scene.add(ringMesh);
    scene.add(shieldGroup);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    let rafId = 0;
    let frameCount = 0;
    let slowStart = performance.now();
    const clock = new THREE.Clock();

    const renderStatic = () => {
      shieldGroup.rotation.set(-0.06, 0.24, 0);
      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderStatic();
    } else {
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        shieldGroup.rotation.y += (Math.sin(t * 0.55) * 0.42 + pointerX - shieldGroup.rotation.y) * 0.06;
        shieldGroup.rotation.x += (Math.cos(t * 0.4) * 0.08 + pointerY - shieldGroup.rotation.x) * 0.06;
        shieldGroup.position.y = Math.sin(t * 0.9) * 0.06;
        ringMesh.rotation.z = t * 0.14;
        renderer.render(scene, camera);

        // Adaptive performance guard: if first 30 frames take >2200ms (~<13fps), fall back to 2D
        frameCount += 1;
        if (frameCount === 30 && performance.now() - slowStart > 2200) {
          cancelAnimationFrame(rafId);
          setFallback(true);
        }
      };
      slowStart = performance.now();
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  if (fallback) {
    return <FallbackShield2D className={className} />;
  }

  return (
    <div
      ref={hostRef}
      className={`w-full h-full min-h-[280px] select-none ${className}`}
      aria-label="Interaktiv 3D Qalqon modeli"
    />
  );
}
