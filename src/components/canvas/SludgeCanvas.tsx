// language: TypeScript, file: src/components/canvas/SludgeCanvas.tsx, target: Web (React 19 + Vite)
import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { StainBus, SludgeStain } from '../../systems/StainBus';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Органическая многолопастная клякса с несколькими потёками и мокрым бликом */
function drawOrganicSplat(ctx: CanvasRenderingContext2D, st: SludgeStain, w: number, h: number) {
  const cx = st.xNorm * w;
  const cy = st.yNorm * h;
  const r = st.radius;

  ctx.save();
  ctx.globalAlpha = st.alpha;

  const baseColor = st.golden ? '#ca8a04' : '#3d2209';
  const midColor = st.golden ? '#facc15' : '#5e3610';
  const specColor = st.golden ? 'rgba(255,250,200,0.65)' : 'rgba(198,142,84,0.32)';

  // Основное тело из 6 перекрывающихся неровных лопастей
  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 1.05, r * 0.82, seeded(st.id) * 0.8, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + seeded(st.id + i) * 0.5;
    const dist = r * (0.42 + seeded(st.id * 3 + i) * 0.45);
    const lr = r * (0.32 + seeded(st.id * 7 + i) * 0.34);
    ctx.fillStyle = i % 2 === 0 ? midColor : baseColor;
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.cos(ang) * dist,
      cy + Math.sin(ang) * dist * 0.85,
      lr,
      lr * 0.78,
      ang,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // 2–3 органических потёка разной длины с каплями на концах
  for (let d = 0; d < 3; d++) {
    const ox = (seeded(st.id * 11 + d) - 0.5) * r * 1.15;
    const len = st.dripLen * (0.45 + seeded(st.id * 17 + d) * 0.65);
    const width = Math.max(3, r * (0.14 + seeded(st.id * 5 + d) * 0.1));
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(cx + ox - width * 0.65, cy + r * 0.25);
    ctx.quadraticCurveTo(cx + ox - width * 0.3, cy + len * 0.6, cx + ox - width * 0.35, cy + len);
    ctx.arc(cx + ox, cy + len, width * 0.52, Math.PI, 0, true);
    ctx.quadraticCurveTo(cx + ox + width * 0.3, cy + len * 0.6, cx + ox + width * 0.65, cy + r * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  // Мелкие сателлитные брызги вокруг кляксы
  for (let s = 0; s < 4; s++) {
    const ang = seeded(st.id * 19 + s) * Math.PI * 2;
    const dist = r * (1.15 + seeded(st.id * 23 + s) * 0.7);
    ctx.fillStyle = midColor;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2 + seeded(st.id + s) * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Влажный блик
  ctx.fillStyle = specColor;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.28, cy - r * 0.24, r * 0.32, r * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const SludgeCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pipeStage = useGameStore((s) => s.pipeStage);

  useEffect(() => {
    return StainBus.subscribeSparks((sp) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < sp.count; i++) {
        particlesRef.current.push({
          x: sp.xNorm * w,
          y: sp.yNorm * h,
          vx: (Math.random() - 0.5) * 280,
          vy: -80 - Math.random() * 160,
          r: 1.8 + Math.random() * 2.6,
          color: sp.color,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.45,
        });
      }
    });
  }, []);

  useEffect(() => {
    const isInteractiveUi = (target: EventTarget | null) =>
      target instanceof HTMLElement && Boolean(target.closest('[data-tool-drawer], button, select, input, a'));

    const spawnSoap = (x: number, y: number) => {
      for (let i = 0; i < 4; i++) {
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 26,
          vx: (Math.random() - 0.5) * 70,
          vy: -30 - Math.random() * 50,
          r: 3 + Math.random() * 4,
          color: 'rgba(165,243,252,0.85)',
          life: 0,
          maxLife: 0.45,
        });
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const state = useGameStore.getState();
      const xNorm = e.clientX / window.innerWidth;
      const yNorm = e.clientY / window.innerHeight;
      if (state.pipeStage === 'golden') {
        const hitGold = StainBus.stains.some(
          (st) => st.golden && Math.hypot(st.xNorm - xNorm, st.yNorm - yNorm) < 0.08
        );
        if (hitGold) {
          state.clickGoldenDrop(xNorm, yNorm);
          spawnSoap(e.clientX, e.clientY);
        }
      }
      if (state.activeTool === 'rag' && !isInteractiveUi(e.target)) {
        state.wipeSpot(xNorm, yNorm);
        spawnSoap(e.clientX, e.clientY);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.buttons !== 1) return;
      const state = useGameStore.getState();
      if (state.activeTool !== 'rag' || isInteractiveUi(e.target)) return;
      state.wipeSpot(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
      if (Math.random() < 0.45) spawnSoap(e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Параболическая живая струя из пробоины трубы
      if (pipeStage === 'leaking' || pipeStage === 'golden') {
        const isGold = pipeStage === 'golden';
        const originX = w * 0.5;
        const originY = 104;
        const wobble = Math.sin(now / 140) * 18;
        ctx.save();
        ctx.strokeStyle = isGold ? 'rgba(250,204,21,0.85)' : 'rgba(84,48,14,0.88)';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.quadraticCurveTo(originX + wobble * 1.4, originY + 130, originX + wobble * 2.2, originY + 265);
        ctx.stroke();
        ctx.restore();

        if (Math.random() < 0.85) {
          particlesRef.current.push({
            x: originX + (Math.random() - 0.5) * 16,
            y: originY + 8,
            vx: wobble * 2.2 + (Math.random() - 0.5) * 120,
            vy: 140 + Math.random() * 140,
            r: 3 + Math.random() * 4.5,
            color: isGold ? '#facc15' : '#5e3610',
            life: 0,
            maxLife: 1.2,
          });
        }
      }

      for (const st of StainBus.stains) {
        st.dripLen = Math.min(95, st.dripLen + dt * 2.8);
        drawOrganicSplat(ctx, st, w, h);
      }

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.vy += 460 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        alive.push(p);
      }
      ctx.globalAlpha = 1;
      particlesRef.current = alive;
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [pipeStage]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-50 pointer-events-none" />;
};
