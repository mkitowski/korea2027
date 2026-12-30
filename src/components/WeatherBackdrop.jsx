import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import * as THREE from 'three';

export function getWeatherMood(code) {
  if (code === 0) return 'sunny';
  if (code === 1 || code === 2) return 'partly-cloudy';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'partly-cloudy';
}

const MOOD_PALETTE = {
  sunny: {
    gradient: 'from-sky-400/25 via-amber-200/15 to-transparent',
    cloudColor: 0xffffff,
    cloudOpacity: 0.45,
    sunOpacity: 0.9,
    fogDensity: 0.012,
    fogColor: 0xe0f2fe,
  },
  'partly-cloudy': {
    gradient: 'from-sky-400/25 via-slate-200/15 to-transparent',
    cloudColor: 0xf8fafc,
    cloudOpacity: 0.65,
    sunOpacity: 0.65,
    fogDensity: 0.018,
    fogColor: 0xe2e8f0,
  },
  cloudy: {
    gradient: 'from-slate-400/30 via-slate-300/20 to-transparent',
    cloudColor: 0xe2e8f0,
    cloudOpacity: 0.78,
    sunOpacity: 0,
    fogDensity: 0.025,
    fogColor: 0xcbd5e1,
  },
  fog: {
    gradient: 'from-slate-300/40 via-slate-200/30 to-transparent',
    cloudColor: 0xf1f5f9,
    cloudOpacity: 0.85,
    sunOpacity: 0.15,
    fogDensity: 0.055,
    fogColor: 0xe2e8f0,
  },
  rain: {
    gradient: 'from-slate-600/30 via-sky-900/15 to-transparent',
    cloudColor: 0x94a3b8,
    cloudOpacity: 0.75,
    sunOpacity: 0,
    fogDensity: 0.03,
    fogColor: 0x94a3b8,
  },
  snow: {
    gradient: 'from-slate-300/30 via-sky-100/25 to-transparent',
    cloudColor: 0xf8fafc,
    cloudOpacity: 0.75,
    sunOpacity: 0.2,
    fogDensity: 0.03,
    fogColor: 0xe2e8f0,
  },
  storm: {
    gradient: 'from-slate-800/35 via-indigo-950/20 to-transparent',
    cloudColor: 0x64748b,
    cloudOpacity: 0.85,
    sunOpacity: 0,
    fogDensity: 0.035,
    fogColor: 0x475569,
  },
};

function createSoftTexture(innerColor, outerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, outerColor);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function WeatherBackdrop({ visible, weatherCode }) {
  const containerRef = useRef(null);
  const mood = getWeatherMood(weatherCode);
  const palette = MOOD_PALETTE[mood] || MOOD_PALETTE['partly-cloudy'];

  useEffect(() => {
    if (!visible) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(palette.fogColor, palette.fogDensity);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 12;

    const cloudTexture = createSoftTexture('rgba(255,255,255,0.95)', 'rgba(241,245,249,0.4)');
    const sunTexture = createSoftTexture('rgba(254,240,138,1)', 'rgba(251,191,36,0.35)');
    const disposables = [];
    if (cloudTexture) disposables.push(cloudTexture);
    if (sunTexture) disposables.push(sunTexture);

    // 3D Sun orb + glow
    let sunGroup = null;
    if (palette.sunOpacity > 0 && sunTexture) {
      sunGroup = new THREE.Group();
      const sunMat = new THREE.SpriteMaterial({
        map: sunTexture,
        color: 0xfde68a,
        transparent: true,
        opacity: palette.sunOpacity,
        depthWrite: false,
      });
      const haloMat = new THREE.SpriteMaterial({
        map: sunTexture,
        color: 0xfbbf24,
        transparent: true,
        opacity: palette.sunOpacity * 0.45,
        depthWrite: false,
      });
      disposables.push(sunMat, haloMat);

      const core = new THREE.Sprite(sunMat);
      core.scale.set(5.5, 5.5, 1);
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(11, 11, 1);
      sunGroup.add(halo, core);
      sunGroup.position.set(4.5, 3.2, -3);
      scene.add(sunGroup);
    }

    // 3D Drifting Clouds & Mist layers
    const cloudCount = mood === 'fog' ? 32 : mood === 'sunny' ? 14 : 26;
    const clouds = [];
    for (let i = 0; i < cloudCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTexture,
        color: palette.cloudColor,
        transparent: true,
        opacity: palette.cloudOpacity * (0.65 + Math.random() * 0.35),
        depthWrite: false,
      });
      disposables.push(mat);
      const sprite = new THREE.Sprite(mat);
      const scale = mood === 'fog' ? 7 + Math.random() * 6 : 4.5 + Math.random() * 5;
      sprite.scale.set(scale * 1.6, scale * 0.85, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 24,
        mood === 'fog' ? (Math.random() - 0.5) * 9 : 0.5 + Math.random() * 5.5,
        -8 + Math.random() * 12
      );
      scene.add(sprite);
      clouds.push({
        sprite,
        speed: (0.008 + Math.random() * 0.018) * (mood === 'storm' ? 1.8 : 1),
        bobPhase: Math.random() * Math.PI * 2,
      });
    }

    // 3D Rain / Snow particles
    let particles = null;
    let particleSpeed = 0.12;
    if (mood === 'rain' || mood === 'storm' || mood === 'snow') {
      const isSnow = mood === 'snow';
      const count = isSnow ? 140 : 220;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 22;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 2] = -5 + Math.random() * 10;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pMat = new THREE.PointsMaterial({
        color: isSnow ? 0xffffff : 0x93c5fd,
        size: isSnow ? 0.18 : 0.11,
        transparent: true,
        opacity: isSnow ? 0.85 : 0.65,
      });
      disposables.push(geo, pMat);
      particles = new THREE.Points(geo, pMat);
      particleSpeed = isSnow ? 0.035 : 0.22;
      scene.add(particles);
    }

    let rafId = 0;
    const start = performance.now();

    const animate = (now) => {
      const t = (now - start) * 0.001;
      camera.position.x = Math.sin(t * 0.45) * 0.55;
      camera.position.y = Math.cos(t * 0.35) * 0.25;

      if (sunGroup) {
        const pulse = 1 + Math.sin(t * 2.2) * 0.05;
        sunGroup.scale.set(pulse, pulse, 1);
      }

      for (const c of clouds) {
        c.sprite.position.x += c.speed;
        c.sprite.position.y += Math.sin(t + c.bobPhase) * 0.003;
        if (c.sprite.position.x > 14) c.sprite.position.x = -14;
      }

      if (particles) {
        const pos = particles.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - particleSpeed;
          let x = pos.getX(i) + (mood === 'snow' ? Math.sin(t * 2 + i) * 0.01 : -0.03);
          if (y < -7) {
            y = 7;
            x = (Math.random() - 0.5) * 22;
          }
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [visible, mood, palette]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={mood}
          data-testid="weather-backdrop"
          data-weather-mood={mood}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className={`pointer-events-none fixed inset-0 z-10 overflow-hidden bg-gradient-to-b ${palette.gradient}`}
        >
          <div ref={containerRef} className="h-full w-full" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
