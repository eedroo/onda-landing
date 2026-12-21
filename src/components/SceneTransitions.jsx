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

   Uso: <SceneTransitions page="nome-da-pagina" zones={[{ id, from, to,
   geo, color }, ...]} /> e, nos sítios certos do JSX da página,
   <div className="scene-zone" id="o-mesmo-id" aria-hidden="true" />.
   `page` tem de bater certo com o manifesto em Onda OS (ver
   AnimacoesTab → "Por zona") para os overrides por zona funcionarem.

   Parâmetros globais (altura das zonas, escala máxima, dispersão lateral,
   margem de fade, ligar/desligar tudo) são editáveis sem deploy no Onda OS
   (Configurações → Animações do site) e lidos daqui em runtime — ver
   loadSceneConfig(). Cada zona pode ainda ter overrides próprios (mesmos
   campos + altura individual) — ver loadZoneOverrides(). Falha a leitura
   (offline, CORS, etc.) → mantém os valores por omissão abaixo, o site
   nunca fica bloqueado à espera disto.
───────────────────────────────────────────── */

const ONDA_OS_URL = import.meta.env.VITE_ONDA_OS_URL || 'https://os.onda.work';

const SCENE_CONFIG_DEFAULT = {
  ativo: true,
  alturaZonaDesktopVh: 260,
  alturaZonaMobileVh: 220,
  escalaMaxima: 4.2,
  dispersaoLateral: 7,
  margemFade: 0.025,
};

// Config "ao vivo" partilhada por todas as instâncias de SceneTransitions
// E por PageTransition.jsx (que importa posePathMesh daqui) — uma só busca
// à rede por carregamento de página, não uma por secção.
let sceneConfig = { ...SCENE_CONFIG_DEFAULT };
let sceneConfigPromise = null;

export function getSceneConfig() {
  return sceneConfig;
}

export function loadSceneConfig() {
  if (!sceneConfigPromise) {
    sceneConfigPromise = fetch(`${ONDA_OS_URL}/api/scene-config`)
      .then(r => r.ok ? r.json() : null)
      .then(cfg => {
        if (cfg && typeof cfg === 'object') sceneConfig = { ...SCENE_CONFIG_DEFAULT, ...cfg };
        // Zonas com <=100vh nunca ficam ativas (ver zoneProgress() abaixo) —
        // nunca aceitar um valor abaixo disto, venha de onde vier.
        sceneConfig.alturaZonaDesktopVh = Math.max(110, sceneConfig.alturaZonaDesktopVh);
        sceneConfig.alturaZonaMobileVh = Math.max(110, sceneConfig.alturaZonaMobileVh);
        applySceneConfigToCss();
        return sceneConfig;
      })
      .catch(() => sceneConfig); // falha silenciosa — fica nos valores por omissão
  }
  return sceneConfigPromise;
}

// Afinação fina por zona (uma secção específica de uma página específica),
// editável em Onda OS → Configurações → Animações do site → "Por zona".
// Chave: "<page>__<id da zona>" (ver prop `page` de <SceneTransitions> e o
// `id` de cada zona). Campos ausentes herdam o valor global (sceneConfig).
// `ativo: false` desliga só aquela zona, sem afetar as restantes.
let zoneOverrides = {};
let zoneOverridesPromise = null;

export function getZoneOverrides() {
  return zoneOverrides;
}

export function loadZoneOverrides() {
  if (!zoneOverridesPromise) {
    zoneOverridesPromise = fetch(`${ONDA_OS_URL}/api/scene-zone-overrides`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && typeof data === 'object') zoneOverrides = data;
        return zoneOverrides;
      })
      .catch(() => zoneOverrides);
  }
  return zoneOverridesPromise;
}

function effectiveZoneConfig(page, zoneId) {
  const override = zoneOverrides[`${page}__${zoneId}`];
  return override ? { ...sceneConfig, ...override } : sceneConfig;
}

function applySceneConfigToCss() {
  const root = document.documentElement.style;
  root.setProperty('--scene-zone-height-desktop', `${sceneConfig.alturaZonaDesktopVh}vh`);
  root.setProperty('--scene-zone-height-mobile', `${sceneConfig.alturaZonaMobileVh}vh`);
}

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
export function posePathMesh(mesh, from, to, t, config = sceneConfig) {
  const tt = Math.max(0, Math.min(1, t));
  // Crescimento linear (não t^1.6): o objeto já está visível e com alguma
  // dimensão logo no início da zona, em vez de passar a primeira parte do
  // scroll minúsculo/longe (era isso que criava o "espaço morto" antes e
  // depois dele — ver feedback do utilizador, Sprint 10).
  const closeness = tt;
  const z = -30 + closeness * 33.5;
  const ex = SCENE_SIDE[from], xx = SCENE_SIDE[to];
  const inW = 1 - sceneSmoothstep(0, 0.45, tt);
  const outW = sceneSmoothstep(0.55, 1, tt);
  const x = (ex[0] * inW + xx[0] * outW) * config.dispersaoLateral;
  const y = (ex[1] * inW + xx[1] * outW) * config.dispersaoLateral;
  mesh.position.set(x, y, z);
  mesh.rotation.x += 0.0045;
  mesh.rotation.y += 0.0065;
  // Fade de entrada/saída só mesmo nas pontas da zona — a maior parte do
  // percurso deve mostrar o objeto, não ficar à espera dele aparecer.
  const margem = config.margemFade;
  const op = tt < margem ? tt / margem : (tt > 1 - margem ? Math.max(0, (1 - tt) / margem) : 1);
  mesh.material.opacity = 0.55 * op;
  mesh.scale.setScalar(1 + closeness * config.escalaMaxima);
  mesh.visible = op > 0.01;
}

export default function SceneTransitions({ zones, page }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isMobile = window.matchMedia('(max-width: 900px)').matches;

    let cancelled = false;
    let cleanupInner = () => {};

    Promise.all([loadSceneConfig(), loadZoneOverrides()]).then(() => {
      if (cancelled || !sceneConfig.ativo) return;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
      camera.position.z = 6;

      const activeZones = zones.map(z => {
        const config = effectiveZoneConfig(page, z.id);
        if (config.ativo === false) return null; // zona desligada individualmente
        const mat = new THREE.MeshBasicMaterial({ color: z.color, wireframe: true, transparent: true, opacity: 0 });
        const mesh = new THREE.Mesh(SCENE_GEOMETRIES[z.geo](), mat);
        mesh.visible = false;
        scene.add(mesh);
        const el = document.getElementById(z.id);
        // Override de altura por zona (vh) — sobrepõe-se à regra CSS global
        // via estilo inline, com o mesmo piso de segurança de 110vh.
        if (el && typeof config.alturaVh === 'number') {
          el.style.height = `${Math.max(110, config.alturaVh)}vh`;
        }
        return { ...z, mesh, el, config };
      }).filter(z => z && z.el);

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
          posePathMesh(z.mesh, z.from, z.to, p, z.config);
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

      cleanupInner = () => {
        window.removeEventListener('resize', resize);
        window.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(frame);
        activeZones.forEach(z => { z.mesh.geometry.dispose(); z.mesh.material.dispose(); });
        renderer.dispose();
      };
    });

    return () => {
      cancelled = true;
      cleanupInner();
    };
  }, [zones, page]);

  return <canvas ref={canvasRef} className="scene-fx" aria-hidden="true" />;
}
