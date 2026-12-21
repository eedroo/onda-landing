import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SCENE_GEOMETRIES, posePathMesh, loadSceneConfig, getSceneConfig } from "./SceneTransitions.jsx";

/* ─────────────────────────────────────────────
   TRANSIÇÃO ENTRE PÁGINAS — a pedido do utilizador. O site navega por
   <a href> normais (full reload por página, ver Button.jsx/Header.jsx —
   decisão de arquitetura já existente, não alterada aqui), por isso esta
   transição é só visual: intercetamos o clique, mostramos o objeto 3D a
   atravessar o ecrã durante ~900ms, e SÓ DEPOIS deixamos a navegação real
   acontecer. Mesma física do protótipo aprovado (ver SceneTransitions.jsx).
   Montado uma única vez, em App.jsx, fora de qualquer página.
───────────────────────────────────────────── */
export default function PageTransition() {
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const overlay = overlayRef.current;
    const canvas = canvasRef.current;
    if (!overlay || !canvas) return;

    loadSceneConfig(); // partilhado com SceneTransitions.jsx — uma só busca à rede

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 6;
    const mat = new THREE.MeshBasicMaterial({ color: 0x7fd4e0, wireframe: true, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(SCENE_GEOMETRIES.octahedron(), mat);
    scene.add(mesh);

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    let navigating = false;

    const isInternalNavLink = (a) => {
      if (!a || !a.href) return false;
      if (a.target && a.target !== '' && a.target !== '_self') return false;
      if (a.hasAttribute('download')) return false;
      let url;
      try { url = new URL(a.href, window.location.href); } catch { return false; }
      if (url.origin !== window.location.origin) return false;
      if (url.pathname === window.location.pathname) return false; // âncora na própria página (#contacto, etc.)
      return true;
    };

    const onClick = (e) => {
      if (navigating || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a');
      if (!isInternalNavLink(a)) return;
      if (!getSceneConfig().ativo) return; // desligado no Onda OS — navega normalmente

      e.preventDefault();
      navigating = true;
      const href = a.href;

      overlay.classList.add('active');
      const t0 = performance.now();
      const dur = 900;
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        posePathMesh(mesh, 'right', 'left', t);
        if (t < 1) requestAnimationFrame(step);
        else window.location.href = href;
      };
      requestAnimationFrame(step);
    };

    document.addEventListener('click', onClick, true);

    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      mesh.geometry.dispose();
      mesh.material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div id="page-transition-fx" ref={overlayRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
