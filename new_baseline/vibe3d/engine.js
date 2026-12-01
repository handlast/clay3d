// Vibe3D v2 Golden Combo Engine Base:
// Three.js (WebGL2 + Shadows + FogExp2 + ACES + UnrealBloomPass)
// + Anime.js v4 (Deterministic createTimeline + seek(t*1000) + spring/eases)
// + Procedural CanvasTexture Library (Stone Tiles, Wood Grain, Snow, Cloth Weave, Document Text)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as anime from 'animejs';

export { THREE, anime };
export const { createTimeline, animate, spring, eases } = anime;

export const GRAPHICS_PRESETS = {
  // Preset A: 16:9 Epic Silhouette (ACES + Strong Bloom + FogExp2 + God Rays)
  epic_silhouette: {
    width: 1280,
    height: 720,
    renderScale: 1.0,
    pixelated: false,
    antialias: true,
    shadows: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    exposure: 1.15,
    fogColor: 0x162232,
    fogDensity: 0.014,
    bloom: { enabled: true, strength: 0.80, radius: 0.68, threshold: 0.64 },
  },
  // Preset B: 9:16 Retro Low-Poly Cinema (46% Pixelated RenderScale + Hard Window Shadows)
  retro_lowpoly: {
    width: 540,
    height: 960,
    renderScale: 0.46,
    pixelated: true,
    antialias: false,
    shadows: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    exposure: 1.08,
    fogColor: 0x22201e,
    fogDensity: 0.015,
    bloom: { enabled: true, strength: 0.24, radius: 0.35, threshold: 0.85 },
  },
};

export function createVibeEngine(presetName, overrides = {}) {
  const cfg = { ...GRAPHICS_PRESETS[presetName], ...overrides };
  const rw = Math.round(cfg.width * cfg.renderScale);
  const rh = Math.round(cfg.height * cfg.renderScale);

  const renderer = new THREE.WebGLRenderer({
    antialias: cfg.antialias,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(rw, rh, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = cfg.shadows;
  renderer.shadowMap.type = cfg.pixelated ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = cfg.toneMapping;
  renderer.toneMappingExposure = cfg.exposure;

  const canvas = renderer.domElement;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.display = 'block';
  if (cfg.pixelated) {
    canvas.style.imageRendering = 'pixelated';
  }
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.fogColor);
  scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity);

  const camera = new THREE.PerspectiveCamera(46, cfg.width / cfg.height, 0.1, 300);

  const composer = new EffectComposer(renderer);
  composer.setSize(rw, rh);
  composer.addPass(new RenderPass(scene, camera));
  if (cfg.bloom && cfg.bloom.enabled) {
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(rw, rh),
      cfg.bloom.strength,
      cfg.bloom.radius,
      cfg.bloom.threshold
    );
    composer.addPass(bloomPass);
  }
  composer.addPass(new OutputPass());

  return { renderer, scene, camera, composer, cfg };
}

export function createDirectorTimeline() {
  // Deterministic paused timeline driven exclusively by window.__seek(t) -> tl.seek(t * 1000)
  return createTimeline({ autoplay: false });
}

export function createGodRays(color = 0xdbeeff, count = 14, radius = 26) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const w = 1.4 + (i % 3) * 0.9;
    const geo = new THREE.PlaneGeometry(w, radius);
    geo.translate(0, radius * 0.5, 0);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.055 + (i % 2) * 0.025,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.z = ang;
    group.add(m);
  }
  return group;
}

// ==================== Procedural CanvasTexture Library (Zero External Images) ====================
function _finalizeTex(c, rx = 1, ry = 1, pixelated = false) {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (pixelated) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
  }
  return tex;
}

function _hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export const ProceduralTextures = {
  stoneTiles({ base = '#72767c', grout = '#45484e', cols = 4, rows = 4, rx = 4, ry = 4, pixelated = true } = {}) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = grout; ctx.fillRect(0, 0, 256, 256);
    const tw = 256 / cols, th = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const v = (_hash(r * 19 + col * 37) - 0.5) * 18;
        ctx.fillStyle = base;
        ctx.fillRect(col * tw + 3, r * th + 3, tw - 6, th - 6);
        ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v / 220})` : `rgba(0,0,0,${-v / 220})`;
        ctx.fillRect(col * tw + 3, r * th + 3, tw - 6, th - 6);
      }
    }
    return _finalizeTex(c, rx, ry, pixelated);
  },

  woodGrain({ base = '#6b3218', grain = '#4a1f0d', rx = 2, ry = 2, pixelated = true } = {}) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const y = _hash(i * 11) * 256;
      const h = 2 + _hash(i * 23) * 6;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,190,120,0.08)' : grain;
      ctx.globalAlpha = 0.22 + _hash(i * 7) * 0.35;
      ctx.fillRect(0, y, 256, h);
    }
    ctx.globalAlpha = 1.0;
    return _finalizeTex(c, rx, ry, pixelated);
  },

  snowNoise({ base = '#d8e6f4', rx = 4, ry = 4, pixelated = false } = {}) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      const x = _hash(i * 13) * 256, y = _hash(i * 29) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(130,165,205,0.22)';
      ctx.fillRect(x, y, 3, 3);
    }
    return _finalizeTex(c, rx, ry, pixelated);
  },

  clothWeave({ base = '#465440', thread = '#323e2e', rx = 3, ry = 3, pixelated = true } = {}) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = thread; ctx.globalAlpha = 0.28;
    for (let i = 0; i < 128; i += 6) {
      ctx.fillRect(i, 0, 2, 128);
      ctx.fillRect(0, i, 128, 2);
    }
    ctx.globalAlpha = 1.0;
    return _finalizeTex(c, rx, ry, pixelated);
  },

  paperText({ bg = '#ece4ce', ink = '#322c26', cols = 9 } = {}) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = ink;
    for (let col = 0; col < cols; col++) {
      const x = 22 + col * ((256 - 44) / Math.max(1, cols - 1));
      const len = 100 + _hash(col * 17) * 110;
      for (let y = 26; y < 26 + len; y += 11) {
        if (_hash(col * 31 + y) > 0.22) ctx.fillRect(x, y, 5, 7);
      }
    }
    return _finalizeTex(c, 1, 1, true);
  },
};
