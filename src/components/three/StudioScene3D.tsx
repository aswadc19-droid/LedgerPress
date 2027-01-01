import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Ambient real-time Three.js WebGL studio backdrop.
 * Renders floating architectural beveled ledger sheets, brushed rim rings,
 * and a soft receding drafting grid synced to light/dark themes and pointer drift.
 */
export function StudioScene3D({ theme }: { theme: 'dark' | 'light' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      // Gracefully skip WebGL if unavailable on the device
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 1.35, 9.8);

    // Three-point editorial lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, theme === 'dark' ? 0.55 : 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, theme === 'dark' ? 1.5 : 1.1);
    keyLight.position.set(6, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe04f2d, theme === 'dark' ? 0.95 : 0.35);
    rimLight.position.set(-7, 2, -4);
    scene.add(rimLight);

    // Requested violet bottom uplight casting glow across lower edges of 3D plates
    const violetBottomLight = new THREE.PointLight(
      0x8b5cf6,
      theme === 'dark' ? 28 : 12,
      26,
      1.35
    );
    violetBottomLight.position.set(0, -3.4, -1.6);
    scene.add(violetBottomLight);

    // Composite floating sculpture group (layered paper/glass ledger slabs)
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const slabShape = new THREE.Shape();
    const w = 1.9;
    const h = 2.55;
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
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    slabGeo.center();

    const plateConfigs = [
      { x: -3.9, y: 0.75, z: -2.2, rx: -0.15, ry: 0.52, rz: -0.08, s: 0.92, glass: true },
      { x: 4.1, y: 0.35, z: -2.8, rx: 0.12, ry: -0.58, rz: 0.06, s: 1.05, glass: false },
      { x: -2.15, y: -1.1, z: -4.2, rx: 0.08, ry: 0.34, rz: 0.14, s: 0.78, glass: false },
      { x: 2.35, y: 1.65, z: -4.6, rx: -0.18, ry: -0.32, rz: -0.1, s: 0.74, glass: true },
      { x: 0, y: 0.1, z: -5.4, rx: 0.05, ry: 0.1, rz: 0.02, s: 1.12, glass: true },
    ];

    const darkPaperMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      roughness: 0.58,
      metalness: 0.18,
    });
    const darkGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x242429,
      roughness: 0.18,
      metalness: 0.1,
      transmission: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    const lightPaperMat = new THREE.MeshStandardMaterial({
      color: 0xeae5dc,
      roughness: 0.75,
      metalness: 0.05,
    });
    const lightGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7f5f0,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: 0.58,
    });

    const accentEdgeMat = new THREE.LineBasicMaterial({
      color: 0xe04f2d,
      transparent: true,
      opacity: theme === 'dark' ? 0.32 : 0.22,
    });
    const edgeGeo = new THREE.EdgesGeometry(slabGeo);

    const plates: Array<{
      mesh: THREE.Mesh;
      edges: THREE.LineSegments;
      baseY: number;
      baseRx: number;
      baseRy: number;
      phase: number;
      isGlass: boolean;
    }> = [];

    plateConfigs.forEach((cfg, idx) => {
      const mat =
        theme === 'dark'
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
        edges,
        baseY: cfg.y,
        baseRx: cfg.rx,
        baseRy: cfg.ry,
        phase: idx * 1.25,
        isGlass: cfg.glass,
      });
    });

    // Architectural brass/vermilion orbital drafting ring
    const ringGeo = new THREE.TorusGeometry(4.6, 0.014, 12, 120);
    const ringMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0xf4f3ee : 0x18181b,
      roughness: 0.35,
      metalness: 0.65,
      transparent: true,
      opacity: theme === 'dark' ? 0.14 : 0.1,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.44;
    ring.position.set(0, -0.4, -3.4);
    sculpture.add(ring);

    // Subtle receding perspective drafting floor grid
    const grid = new THREE.GridHelper(
      36,
      36,
      theme === 'dark' ? 0xe04f2d : 0xa1a1aa,
      theme === 'dark' ? 0x26262a : 0xd4d0c8
    );
    grid.position.y = -3.15;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = theme === 'dark' ? 0.24 : 0.35;
    scene.add(grid);

    // Pointer tracking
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

    let rafId = 0;
    const clock = new THREE.Clock();
    let appliedTheme: 'dark' | 'light' = themeRef.current;

    const applyThemePalette = () => {
      const dark = themeRef.current === 'dark';
      appliedTheme = themeRef.current;
      ambient.intensity = dark ? 0.55 : 0.9;
      keyLight.intensity = dark ? 1.5 : 1.1;
      rimLight.intensity = dark ? 0.95 : 0.35;
      violetBottomLight.intensity = dark ? 28 : 12;
      accentEdgeMat.opacity = dark ? 0.32 : 0.22;
      ringMat.color.setHex(dark ? 0xf4f3ee : 0x18181b);
      ringMat.opacity = dark ? 0.14 : 0.1;
      (grid.material as THREE.Material).opacity = dark ? 0.26 : 0.35;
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

    const renderFrame = () => {
      if (appliedTheme !== themeRef.current) {
        applyThemePalette();
      }
      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      if (!prefersReduced) {
        plates.forEach((p) => {
          p.mesh.position.y = p.baseY + Math.sin(t * 0.55 + p.phase) * 0.16;
          p.mesh.rotation.y = p.baseRy + Math.sin(t * 0.3 + p.phase) * 0.08;
          p.mesh.rotation.x = p.baseRx + Math.cos(t * 0.25 + p.phase) * 0.04;
        });
        ring.rotation.z = t * 0.06;
        violetBottomLight.position.x = Math.sin(t * 0.4) * 1.4;
      }

      sculpture.rotation.y = currentPointer.x * 0.14;
      sculpture.rotation.x = currentPointer.y * 0.07 + scrollFactor * 0.12;
      camera.position.z = 9.8 + scrollFactor * 1.6;
      camera.position.y = 1.35 - scrollFactor * 0.35;
      camera.lookAt(0, 0, -2.6);

      renderer.render(scene, camera);

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      slabGeo.dispose();
      edgeGeo.dispose();
      ringGeo.dispose();
      darkPaperMat.dispose();
      darkGlassMat.dispose();
      lightPaperMat.dispose();
      lightGlassMat.dispose();
      accentEdgeMat.dispose();
      ringMat.dispose();
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) {
        grid.material.forEach((m) => m.dispose());
      } else {
        grid.material.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="no-print fixed inset-0 pointer-events-none z-0 opacity-90"
    />
  );
}
