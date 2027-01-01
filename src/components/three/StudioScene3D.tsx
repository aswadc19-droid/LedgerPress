import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const _isSoftwareGl = (): boolean => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

function createReflectiveFloorTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#0c0d11' : '#e6e1d7';
    ctx.fillRect(0, 0, size, size);

    // Delicate architectural hairline tile grid
    ctx.strokeStyle = isDark ? 'rgba(199, 168, 120, 0.14)' : 'rgba(164, 123, 79, 0.16)';
    ctx.lineWidth = 1;
    const step = size / 4;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Fine tonal micro-grain for obsidian stone / satin alabaster sheen
    for (let i = 0; i < 900; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = isDark
        ? `rgba(255,255,255,${(Math.random() * 0.025).toFixed(3)})`
        : `rgba(36,36,33,${(Math.random() * 0.022).toFixed(3)})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

/**
 * Ambient real-time Three.js WebGL studio backdrop for Ledgerlux.
 * - Obsidian Aurora (dark): deep obsidian void, champagne (#C7A878) key rim, aurora violet (#9575CD) uplight, reflective obsidian floor.
 * - Ivory Atelier (light): alabaster studio, bronze (#A47B4F) warm key, lavender (#8874A8) fill, satin stone floor.
 * - Adapts safely for reduced motion, mobile viewports, and software WebGL fallback.
 */
export function StudioScene3D({ theme }: { theme: 'dark' | 'light' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const [webglFailed, setWebglFailed] = useState(false);
  themeRef.current = theme;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = _isSoftwareGl();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialDark = themeRef.current === 'dark';
    const fog = new THREE.FogExp2(initialDark ? 0x08090b : 0xf5f2ec, 0.042);
    scene.fog = fog;

    // Procedural RoomEnvironment for crisp metallic champagne & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.045);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 1.35, 10.2);

    // Balanced studio lighting: warm champagne/bronze key + cool aurora/lavender fill
    const hemi = new THREE.HemisphereLight(
      initialDark ? 0x9575cd : 0xf5f2ec,
      initialDark ? 0x08090b : 0xdad5cc,
      initialDark ? 0.55 : 1.15
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(
      initialDark ? 0xc7a878 : 0xfff5e4,
      initialDark ? 1.75 : 1.25
    );
    keyLight.position.set(6, 7.5, 6);
    scene.add(keyLight);

    const auroraBackLight = new THREE.DirectionalLight(
      initialDark ? 0x9575cd : 0x8874a8,
      initialDark ? 1.15 : 0.45
    );
    auroraBackLight.position.set(-7, 2.5, -5);
    scene.add(auroraBackLight);

    // Champagne & aurora floor pools
    const auroraPool = new THREE.PointLight(
      initialDark ? 0x9575cd : 0x8874a8,
      initialDark ? 26 : 11,
      28,
      1.35
    );
    auroraPool.position.set(-2.2, -2.8, -1.8);
    scene.add(auroraPool);

    const champagnePool = new THREE.PointLight(
      initialDark ? 0xc7a878 : 0xa47b4f,
      initialDark ? 18 : 9,
      24,
      1.4
    );
    champagnePool.position.set(2.8, -2.5, -2.2);
    scene.add(champagnePool);

    // Composite floating sculpture group (layered beveled architectural plates)
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const slabShape = new THREE.Shape();
    const w = 1.95;
    const h = 2.6;
    const r = 0.14;
    slabShape.moveTo(-w / 2 + r, -h / 2);
    slabShape.lineTo(w / 2 - r, -h / 2);
    slabShape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    slabShape.lineTo(w / 2, h / 2 - r);
    slabShape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    slabShape.lineTo(-w / 2 + r, h / 2);
    slabShape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    slabShape.lineTo(-w / 2, -h / 2 + r);
    slabShape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    slabGeo.center();

    const plateConfigs = [
      { x: -4.2, y: 0.9, z: -2.4, rx: -0.14, ry: 0.5, rz: -0.07, s: 0.92, glass: true },
      { x: 4.35, y: 0.45, z: -2.9, rx: 0.11, ry: -0.54, rz: 0.05, s: 1.02, glass: false },
      { x: -2.3, y: -0.95, z: -4.5, rx: 0.07, ry: 0.34, rz: 0.12, s: 0.76, glass: false },
      { x: 2.45, y: 1.75, z: -4.8, rx: -0.16, ry: -0.3, rz: -0.09, s: 0.72, glass: true },
      { x: 0, y: 0.25, z: -5.8, rx: 0.04, ry: 0.08, rz: 0.02, s: 1.1, glass: true },
    ];

    const darkPaperMat = new THREE.MeshStandardMaterial({
      color: 0x131419,
      roughness: 0.42,
      metalness: 0.28,
    });
    const darkGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d1e26,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.68,
    });
    const lightPaperMat = new THREE.MeshStandardMaterial({
      color: 0xebe6dc,
      roughness: 0.68,
      metalness: 0.06,
    });
    const lightGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf9f5,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.54,
    });

    const accentEdgeMat = new THREE.LineBasicMaterial({
      color: initialDark ? 0xc7a878 : 0xa47b4f,
      transparent: true,
      opacity: initialDark ? 0.34 : 0.24,
    });
    const edgeGeo = new THREE.EdgesGeometry(slabGeo);

    const plates: Array<{
      mesh: THREE.Mesh;
      baseY: number;
      baseRx: number;
      baseRy: number;
      phase: number;
      isGlass: boolean;
    }> = [];

    plateConfigs.forEach((cfg, idx) => {
      const mat = initialDark
        ? cfg.glass
          ? darkGlassMat
          : darkPaperMat
        : cfg.glass
        ? lightGlassMat
        : lightPaperMat;
      const mesh = new THREE.Mesh(slabGeo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      mesh.scale.setScalar(cfg.s);

      const edges = new THREE.LineSegments(edgeGeo, accentEdgeMat);
      mesh.add(edges);
      sculpture.add(mesh);

      plates.push({
        mesh,
        baseY: cfg.y,
        baseRx: cfg.rx,
        baseRy: cfg.ry,
        phase: idx * 1.25,
        isGlass: cfg.glass,
      });
    });

    // Brushed champagne orbital frame ring
    const ringGeo = new THREE.TorusGeometry(4.8, 0.012, 12, 128);
    const ringMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0xc7a878 : 0xa47b4f,
      roughness: 0.22,
      metalness: 0.88,
      transparent: true,
      opacity: initialDark ? 0.32 : 0.22,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.44;
    ring.position.set(0, -0.35, -3.5);
    sculpture.add(ring);

    // Secondary slender aurora violet accent ring
    const innerRingGeo = new THREE.TorusGeometry(3.4, 0.008, 10, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x9575cd : 0x8874a8,
      roughness: 0.28,
      metalness: 0.65,
      transparent: true,
      opacity: initialDark ? 0.24 : 0.16,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI * 0.47;
    innerRing.rotation.y = 0.22;
    innerRing.position.set(0, -0.65, -3.2);
    sculpture.add(innerRing);

    // Reflective obsidian / satin alabaster studio floor plane
    const darkFloorTex = createReflectiveFloorTexture(true);
    const lightFloorTex = createReflectiveFloorTexture(false);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    darkFloorTex.anisotropy = maxAniso;
    lightFloorTex.anisotropy = maxAniso;

    const floorGeo = new THREE.PlaneGeometry(54, 54);
    const floorMat = new THREE.MeshStandardMaterial({
      map: initialDark ? darkFloorTex : lightFloorTex,
      color: initialDark ? 0x111216 : 0xefeae1,
      roughness: initialDark ? 0.18 : 0.34,
      metalness: initialDark ? 0.68 : 0.12,
      transparent: true,
      opacity: initialDark ? 0.92 : 0.72,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3.15;
    scene.add(floor);

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let scrollFactor = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      scrollFactor = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };

    const onResize = () => {
      if (!container) return;
      const cw = Math.max(1, container.clientWidth);
      const ch = Math.max(1, container.clientHeight);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let appliedTheme: 'dark' | 'light' = themeRef.current;

    const applyThemePalette = () => {
      const dark = themeRef.current === 'dark';
      appliedTheme = themeRef.current;
      fog.color.setHex(dark ? 0x08090b : 0xf5f2ec);
      hemi.color.setHex(dark ? 0x9575cd : 0xf5f2ec);
      hemi.groundColor.setHex(dark ? 0x08090b : 0xdad5cc);
      hemi.intensity = dark ? 0.55 : 1.15;
      keyLight.color.setHex(dark ? 0xc7a878 : 0xfff5e4);
      keyLight.intensity = dark ? 1.75 : 1.25;
      auroraBackLight.color.setHex(dark ? 0x9575cd : 0x8874a8);
      auroraBackLight.intensity = dark ? 1.15 : 0.45;
      auroraPool.color.setHex(dark ? 0x9575cd : 0x8874a8);
      auroraPool.intensity = dark ? 26 : 11;
      champagnePool.color.setHex(dark ? 0xc7a878 : 0xa47b4f);
      champagnePool.intensity = dark ? 18 : 9;
      accentEdgeMat.color.setHex(dark ? 0xc7a878 : 0xa47b4f);
      accentEdgeMat.opacity = dark ? 0.34 : 0.24;
      ringMat.color.setHex(dark ? 0xc7a878 : 0xa47b4f);
      ringMat.opacity = dark ? 0.32 : 0.22;
      innerRingMat.color.setHex(dark ? 0x9575cd : 0x8874a8);
      innerRingMat.opacity = dark ? 0.24 : 0.16;
      floorMat.map = dark ? darkFloorTex : lightFloorTex;
      floorMat.color.setHex(dark ? 0x111216 : 0xefeae1);
      floorMat.roughness = dark ? 0.18 : 0.34;
      floorMat.metalness = dark ? 0.68 : 0.12;
      floorMat.opacity = dark ? 0.92 : 0.72;
      floorMat.needsUpdate = true;

      plates.forEach((p) => {
        p.mesh.material = dark
          ? p.isGlass
            ? darkGlassMat
            : darkPaperMat
          : p.isGlass
          ? lightGlassMat
          : lightPaperMat;
      });
    };

    const afterDraw = (cb: () => void) => {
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

    const renderFrame = () => {
      if (disposed) return;
      if (appliedTheme !== themeRef.current) {
        applyThemePalette();
      }
      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      if (!prefersReduced) {
        for (let i = 0; i < plates.length; i += 1) {
          const p = plates[i];
          p.mesh.position.y = p.baseY + Math.sin(t * 0.48 + p.phase) * 0.14;
          p.mesh.rotation.y = p.baseRy + Math.sin(t * 0.24 + p.phase) * 0.06;
          p.mesh.rotation.x = p.baseRx + Math.cos(t * 0.2 + p.phase) * 0.035;
        }
        ring.rotation.z = t * 0.045;
        innerRing.rotation.z = -t * 0.035;
        auroraPool.position.x = -2.0 + Math.sin(t * 0.32) * 1.4;
        champagnePool.position.x = 2.6 + Math.cos(t * 0.28) * 1.1;
      }

      sculpture.rotation.y = currentPointer.x * 0.12;
      sculpture.rotation.x = currentPointer.y * 0.055 + scrollFactor * 0.11;
      camera.position.z = 10.2 + scrollFactor * 1.4;
      camera.position.y = 1.35 - scrollFactor * 0.3;
      camera.lookAt(0, -0.15, -2.6);

      renderer.render(scene, camera);

      if (!prefersReduced) {
        if (isSoftwareGl) afterDraw(renderFrame);
        else frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      slabGeo.dispose();
      edgeGeo.dispose();
      ringGeo.dispose();
      innerRingGeo.dispose();
      floorGeo.dispose();
      darkFloorTex.dispose();
      lightFloorTex.dispose();
      darkPaperMat.dispose();
      darkGlassMat.dispose();
      lightPaperMat.dispose();
      lightGlassMat.dispose();
      accentEdgeMat.dispose();
      ringMat.dispose();
      innerRingMat.dispose();
      floorMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="no-print fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 60% 45% at 22% 85%, rgba(149,117,205,0.20), transparent 70%), radial-gradient(ellipse 55% 40% at 80% 18%, rgba(199,168,120,0.14), transparent 70%)'
              : 'radial-gradient(ellipse 60% 45% at 22% 85%, rgba(136,116,168,0.14), transparent 70%), radial-gradient(ellipse 55% 40% at 80% 18%, rgba(164,123,79,0.10), transparent 70%)',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="no-print fixed inset-0 pointer-events-none z-0 opacity-95"
    />
  );
}
export default StudioScene3D;
