import { useEffect, useRef } from "react";
import * as THREE from "three";

/* ─────────────────────────────────────────────
   TRANSIÇÕES 3D ENTRE SECÇÕES — reutiliza os sólidos de arame do Hero
   (ver HeroCanvas em src/pages/Home.jsx) como pontuação cinematográfica
   entre blocos de qualquer página. Cada zona (.scene-zone, ver CSS em
   src/styles/shared.js) só reserva altura de scroll; o objeto em si é
   desenhado num único canvas fixo partilhado por todas as zonas da
   página. Protótipo aprovado pelo utilizador:
   https://claude.ai/artifact/UGoE6D5VKg6kovpmjUmZVx

   Uso: <SceneTransitions zones={[{ id, from, to, geo, color }, ...]} />
   e, nos sítios certos do JSX da página, <div className="scene-zone"
   id="o-mesmo-id" aria-hidden="true" />.
───────────────────────────────────────────── */

export const SCENE_GEOMETRIES = {
  sphere: () => new THREE.SphereGeometry(0.9, 24, 24),
  torusKnot: () => new THREE.TorusKnotGeometry(0.55, 0.18, 100, 16),
  icosahedron: () => new THREE.IcosahedronGeometry(0.7, 1),
  torus: () => new THREE.TorusGeometry(1.1, 0.35, 24, 80),
  octahedron: () => new THREE.OctahedronGeometry(0.6),
};

const SCENE_SIDE = {
  left: [-1.6, 0], right: [1.6, 0], top: [0, 1.3], bottom: [0, -1.3],
  'top-right': [1.3, 1.1], 'bottom-left': [-1.3, -1.1],
};

function sceneSmoothstep(a, b, t) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

// Nunca recua: aproxima-se e cresce o percurso todo (sem bater e voltar).
// Passa perto do centro a meio (t≈0.5) mas continua a crescer depois
// disso, saindo de cena por deslizar para fora do ecrã.
export function posePathMesh(mesh, from, to, t) {
  const tt = Math.max(0, Math.min(1, t));
  // Crescimento linear (não t^1.6): o objeto já está visível e com alguma
  // dimensão logo no início da zona, em vez de passar a primeira parte do
  // scroll minúsculo/longe (era isso que criava o "espaço morto" antes e
  // depois dele — ver feedback do utilizador, Sprint 10).
  const closeness = tt;
  const z = -30 + closeness * 33.5;
  const lateralScale = 7;
  const ex = SCENE_SIDE[from], xx = SCENE_SIDE[to];
  const inW = 1 - sceneSmoothstep(0, 0.45, tt);
  const outW = sceneSmoothstep(0.55, 1, tt);
  const x = (ex[0] * inW + xx[0] * outW) * lateralScale;
  const y = (ex[1] * inW + xx[1] * outW) * lateralScale;
  mesh.position.set(x, y, z);
  mesh.rotation.x += 0.0045;
  mesh.rotation.y += 0.0065;
  // Fade de entrada/saída só mesmo nas pontas da zona — a maior parte do
  // percurso deve mostrar o objeto, não ficar à espera dele aparecer.
  const op = tt < 0.025 ? tt / 0.025 : (tt > 0.975 ? Math.max(0, (1 - tt) / 0.025) : 1);
  mesh.material.opacity = 0.55 * op;
  mesh.scale.setScalar(1 + closeness * 4.2);
  mesh.visible = op > 0.01;
}

export default function SceneTransitions({ zones }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isMobile = window.matchMedia('(max-width: 900px)').matches;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 6;

    const activeZones = zones.map(z => {
      const mat = new THREE.MeshBasicMaterial({ color: z.color, wireframe: true, transparent: true, opacity: 0 });
      const mesh = new THREE.Mesh(SCENE_GEOMETRIES[z.geo](), mat);
      mesh.visible = false;
      scene.add(mesh);
      return { ...z, mesh, el: document.getElementById(z.id) };
    }).filter(z => z.el);

    if (activeZones.length === 0) {
      renderer.dispose();
      return;
    }

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const zoneProgress = (el) => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return -1;
      const p = -rect.top / total;
      if (p < -0.02 || p > 1.02) return -1;
      return Math.max(0, Math.min(1, p));
    };

    const onScroll = () => {
      activeZones.forEach(z => {
        const p = zoneProgress(z.el);
        if (p < 0) { z.mesh.visible = false; return; }
        posePathMesh(z.mesh, z.from, z.to, p);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      activeZones.forEach(z => { z.mesh.geometry.dispose(); z.mesh.material.dispose(); });
      renderer.dispose();
    };
  }, [zones]);

  return <canvas ref={canvasRef} className="scene-fx" aria-hidden="true" />;
}
