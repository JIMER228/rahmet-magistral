// language: TypeScript, file: src/components/menu/MenuPipelineAnimation.tsx, target: Web (React 19 + Vite)
import React, { useEffect, useRef } from 'react';
import { GRATITUDE_TYPES } from '../../data/gratitudeTypes';

interface FlushDrop {
  x: number;
  y: number;
  targetY: number;
  collectorX: number;
  phase: 'down' | 'across';
  r: number;
}

interface PipeChunk {
  t: number; // 0..1 вдоль магистрали
  speed: number;
  size: number;
  rot: number;
  wobbleOffset: number;
}

interface BallisticThanks {
  t: number; // 0..1 из Алматы в Самару
  speed: number;
  arcHeight: number;
  code: string;
  label: string;
}

interface LitWindow {
  bIdx: number;
  floor: number;
  col: number;
  ttl: number;
  aptNum: number;
}

const STATIONS = [
  { t: 0.18, name: 'КС-01 БУЗУЛУК' },
  { t: 0.4, name: 'КС-02 УРАЛЬСК' },
  { t: 0.63, name: 'КС-03 АКТЮБИНСК' },
  { t: 0.85, name: 'КС-04 КЫЗЫЛОРДА' },
];

export const MenuPipelineAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const chunks: PipeChunk[] = Array.from({ length: 28 }, (_, i) => ({
      t: i / 28,
      speed: 0.085 + (i % 4) * 0.012,
      size: 6 + (i % 5) * 2.2,
      rot: i * 0.7,
      wobbleOffset: i * 1.3,
    }));

    const flushes: FlushDrop[] = [];
    const litWindows: LitWindow[] = [];
    const missiles: BallisticThanks[] = Array.from({ length: 6 }, (_, i) => {
      const g = GRATITUDE_TYPES[(i * 2) % GRATITUDE_TYPES.length];
      return {
        t: i / 6,
        speed: 0.11 + (i % 3) * 0.02,
        arcHeight: 0.28 + (i % 3) * 0.08,
        code: g.code,
        label: g.shortTag,
      };
    });

    let flushCooldown = 0.2;
    let missileIdx = 0;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const sec = now / 1000;

      // 1. Фон стратегического терминала с координатной сеткой
      ctx.fillStyle = '#070b0f';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(38, 66, 78, 0.28)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Сканирующий луч пеленга
      const scanX = ((sec * 95) % (w + 200)) - 100;
      const scanGrad = ctx.createLinearGradient(scanX - 80, 0, scanX + 20, 0);
      scanGrad.addColorStop(0, 'rgba(16,185,129,0)');
      scanGrad.addColorStop(1, 'rgba(16,185,129,0.08)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX - 80, 0, 100, h);

      const groundY = h * 0.78;
      const pipeY = h * 0.725;
      const samaraRightX = w * 0.235;
      const almatyLeftX = w * 0.765;

      // Рельеф земли и подпочвенный срез
      ctx.fillStyle = '#0b1116';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = '#2a3c48';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // 2. СЛЕВА: СЕКТОР САМАРА (3 многоэтажки в разрезе с 18 унитазами + Ракета «Союз» + Насосная)
      const buildings = [
        { x: w * 0.022, bw: w * 0.062, floors: 4 },
        { x: w * 0.092, bw: w * 0.068, floors: 5 },
        { x: w * 0.168, bw: w * 0.048, floors: 3 },
      ];

      // Спавн смывов в квартирах Самары
      flushCooldown -= dt;
      if (flushCooldown <= 0) {
        flushCooldown = 0.28 + Math.random() * 0.35;
        const bIdx = Math.floor(Math.random() * buildings.length);
        const b = buildings[bIdx];
        const floor = Math.floor(Math.random() * b.floors);
        const col = Math.floor(Math.random() * 2);
        const cellW = b.bw / 2;
        const cellH = 44;
        const topY = groundY - 58 - b.floors * cellH;
        const cx = b.x + col * cellW + cellW * 0.52;
        const cy = topY + floor * cellH + cellH * 0.72;

        litWindows.push({
          bIdx,
          floor,
          col,
          ttl: 1.4,
          aptNum: (bIdx + 1) * 10 + floor * 3 + col + 1,
        });
        flushes.push({
          x: cx,
          y: cy,
          targetY: pipeY,
          collectorX: samaraRightX,
          phase: 'down',
          r: 4.5 + Math.random() * 2,
        });
      }

      // Отрисовка домов Самары в разрезе и всех унитазов
      buildings.forEach((b, bIdx) => {
        const cellH = 44;
        const bh = b.floors * cellH;
        const by = groundY - 58 - bh;
        const cellW = b.bw / 2;

        ctx.fillStyle = '#0e161d';
        ctx.strokeStyle = '#364d5c';
        ctx.lineWidth = 1.6;
        ctx.fillRect(b.x, by, b.bw, bh);
        ctx.strokeRect(b.x, by, b.bw, bh);

        // Два вертикальных чугунных стояка от крыши до магистрали под землей
        for (let c = 0; c < 2; c++) {
          const riserX = b.x + c * cellW + cellW * 0.52;
          ctx.strokeStyle = '#3f2c1b';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(riserX, by + 18);
          ctx.lineTo(riserX, pipeY);
          ctx.stroke();
        }

        for (let f = 0; f < b.floors; f++) {
          for (let c = 0; c < 2; c++) {
            const cx = b.x + c * cellW;
            const cy = by + f * cellH;
            const activeWin = litWindows.find((lw) => lw.bIdx === bIdx && lw.floor === f && lw.col === c);

            ctx.fillStyle = activeWin ? 'rgba(245, 158, 11, 0.22)' : 'rgba(15, 28, 38, 0.85)';
            ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
            ctx.strokeStyle = activeWin ? '#f59e0b' : '#243542';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx + 2, cy + 2, cellW - 4, cellH - 4);

            // Унитаз и силуэт самарца
            const tx = cx + cellW * 0.52;
            const ty = cy + cellH - 8;
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(tx + 3, ty - 15, 5, 10); // бачок
            ctx.beginPath();
            ctx.moveTo(tx - 6, ty - 8);
            ctx.lineTo(tx + 6, ty - 8);
            ctx.lineTo(tx + 3, ty);
            ctx.lineTo(tx - 3, ty);
            ctx.closePath();
            ctx.fill();

            // Фигурка жителя на унитазе
            ctx.fillStyle = activeWin ? '#fde047' : '#64748b';
            ctx.beginPath();
            ctx.arc(tx - 1, ty - 20, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(tx - 4, ty - 16, 6, 8);
          }
        }
      });

      // Обновление подсвеченных окон Самары и выносок смыва
      for (let i = litWindows.length - 1; i >= 0; i--) {
        litWindows[i].ttl -= dt;
        if (litWindows[i].ttl <= 0) {
          litWindows.splice(i, 1);
          continue;
        }
        const lw = litWindows[i];
        const b = buildings[lw.bIdx];
        const topY = groundY - 58 - b.floors * 44;
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 9px "IBM Plex Mono", monospace';
        ctx.fillText(`СМЫВ КВ.${lw.aptNum}`, b.x + 2, topY - 6);
      }

      // Коллектор под Самарой + Главная Насосная Станция с турбиной
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(w * 0.03, pipeY);
      ctx.lineTo(samaraRightX, pipeY);
      ctx.stroke();

      // Капли из унитазов по стоякам и коллектору в насосную
      for (let i = flushes.length - 1; i >= 0; i--) {
        const fl = flushes[i];
        if (fl.phase === 'down') {
          fl.y += 175 * dt;
          if (fl.y >= fl.targetY) {
            fl.y = fl.targetY;
            fl.phase = 'across';
          }
        } else {
          fl.x += 220 * dt;
          if (fl.x >= fl.collectorX) {
            flushes.splice(i, 1);
            continue;
          }
        }
        ctx.fillStyle = '#784418';
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Насосная станция Самары с крутящимся ротором
      ctx.fillStyle = '#111a22';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.fillRect(samaraRightX - 24, pipeY - 34, 48, 56);
      ctx.strokeRect(samaraRightX - 24, pipeY - 34, 48, 56);
      ctx.save();
      ctx.translate(samaraRightX, pipeY - 4);
      ctx.rotate(sec * 5.2);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();
      }
      ctx.restore();

      // Подпись сектора Самары
      ctx.fillStyle = '#0d151c';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(w * 0.022, h * 0.09, 255, 42);
      ctx.strokeRect(w * 0.022, h * 0.09, 255, 42);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px "IBM Plex Mono", monospace';
      ctx.fillText('УЗЕЛ ОТПРАВКИ: Г. САМАРА', w * 0.022 + 10, h * 0.09 + 18);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('53°12′N 50°09′E · СБОР С УНИТАЗОВ', w * 0.022 + 10, h * 0.09 + 34);

      // 3. ЦЕНТР: МАГИСТРАЛЬ Ø1420 ММ САМАРА ──► АЛМАТЫ
      const pipeLen = almatyLeftX - samaraRightX;
      const pipeTop = pipeY - 22;
      const pipeH = 44;

      // Корпус трубы в разрезе
      ctx.fillStyle = 'rgba(15, 25, 34, 0.92)';
      ctx.fillRect(samaraRightX, pipeTop, pipeLen, pipeH);

      // Вязкая волнистая река внутри трубы
      ctx.fillStyle = '#4a2a0d';
      ctx.beginPath();
      ctx.moveTo(samaraRightX, pipeTop + pipeH);
      for (let px = 0; px <= pipeLen; px += 18) {
        const wy = pipeTop + 14 + Math.sin(px * 0.045 - sec * 6.5) * 3.5;
        ctx.lineTo(samaraRightX + px, wy);
      }
      ctx.lineTo(almatyLeftX, pipeTop + pipeH);
      ctx.closePath();
      ctx.fill();

      // Рамки трубы
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.strokeRect(samaraRightX, pipeTop, pipeLen, pipeH);

      // Плывущие объекты потока по трубе Самара -> Алматы
      for (const ch of chunks) {
        ch.t += ch.speed * dt;
        if (ch.t > 1) ch.t -= 1;
        const cx = samaraRightX + ch.t * pipeLen;
        const cy = pipeY + 4 + Math.sin(sec * 4.5 + ch.wobbleOffset) * 5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(sec * 2 + ch.rot) * 0.25);
        ctx.fillStyle = '#784418';
        ctx.strokeStyle = '#291504';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, ch.size * 1.4, ch.size * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#9a5b25';
        ctx.beginPath();
        ctx.ellipse(-2, -ch.size * 0.45, ch.size * 0.8, ch.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Промежуточные компрессорные станции КС-01..04
      for (const st of STATIONS) {
        const sx = samaraRightX + st.t * pipeLen;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.fillRect(sx - 6, pipeTop - 8, 12, pipeH + 16);
        ctx.strokeRect(sx - 6, pipeTop - 8, 12, pipeH + 16);
        ctx.fillStyle = Math.floor(sec * 2 + st.t * 10) % 2 === 0 ? '#10b981' : '#064e3b';
        ctx.beginPath();
        ctx.arc(sx, pipeTop - 14, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.font = '9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(st.name, sx, pipeTop + pipeH + 18);
      }

      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('МАГИСТРАЛЬ Ø1420 ММ: САМАРА ═══════════════► АЛМАТЫ (2 412 КМ · 128 АТМ)', w * 0.5, pipeTop - 22);
      ctx.textAlign = 'left';

      // 4. СПРАВА: СЕКТОР ПРИЁМА АЛМАТЫ (Хребет Алатау, Кок-Тобе и Бункер 02-АЛМ)
      ctx.fillStyle = '#0f1c26';
      ctx.strokeStyle = '#2d4659';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(almatyLeftX - 20, groundY);
      ctx.lineTo(w * 0.84, h * 0.28);
      ctx.lineTo(w * 0.9, h * 0.44);
      ctx.lineTo(w * 0.95, h * 0.22);
      ctx.lineTo(w, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Телебашня Кок-Тобе и радиоволны ретрансляции
      const towerX = w * 0.84;
      const towerTopY = h * 0.17;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(towerX, h * 0.28);
      ctx.lineTo(towerX, towerTopY);
      ctx.stroke();
      for (let r = 0; r < 3; r++) {
        const rad = ((sec * 28 + r * 22) % 66) + 6;
        ctx.strokeStyle = `rgba(16, 185, 129, ${1 - rad / 72})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(towerX, towerTopY, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Приёмный бункер Алматы
      ctx.fillStyle = '#0c151c';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.fillRect(almatyLeftX, groundY - 125, w * 0.21, 150);
      ctx.strokeRect(almatyLeftX, groundY - 125, w * 0.21, 150);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px "IBM Plex Mono", monospace';
      ctx.fillText('УЗЕЛ ПРИЁМА: Г. АЛМАТЫ', almatyLeftX + 12, groundY - 102);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('43°15′N 76°57′E · РЕЗЕРВУАР №02', almatyLeftX + 12, groundY - 86);
      // Уровень резервуара в Алматы
      ctx.fillStyle = '#4a2a0d';
      ctx.fillRect(almatyLeftX + 12, groundY - 46, w * 0.21 - 24, 58);

      // 5. БАЛЛИСТИЧЕСКИЕ ТРАЕКТОРИИ 12 ВИДОВ БЛАГОДАРНОСТЕЙ: АЛМАТЫ ──► САМАРА
      const startX = towerX;
      const startY = towerTopY + 12;
      const endX = w * 0.11;
      const endY = h * 0.26;

      for (const m of missiles) {
        m.t += m.speed * dt;
        if (m.t >= 1) {
          m.t = 0;
          missileIdx = (missileIdx + 1) % GRATITUDE_TYPES.length;
          const g = GRATITUDE_TYPES[missileIdx];
          m.code = g.code;
          m.label = g.shortTag;
        }
        const ctrlX = w * 0.48;
        const ctrlY = h * (0.04 + (0.32 - m.arcHeight));
        // Пунктирная дуга
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.stroke();
        ctx.restore();

        // Позиция депеши на квадратичной кривой Безье
        const mt = 1 - m.t;
        const mx = mt * mt * startX + 2 * mt * m.t * ctrlX + m.t * m.t * endX;
        const my = mt * mt * startY + 2 * mt * m.t * ctrlY + m.t * m.t * endY;

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
        ctx.fill();

        const tagText = `[${m.code}] ${m.label}`;
        ctx.font = 'bold 9.5px "IBM Plex Mono", monospace';
        const tw = ctx.measureText(tagText).width + 10;
        ctx.fillStyle = 'rgba(11, 18, 24, 0.92)';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1;
        ctx.fillRect(mx - tw / 2, my - 22, tw, 16);
        ctx.strokeRect(mx - tw / 2, my - 22, tw, 16);
        ctx.fillStyle = '#fde68a';
        ctx.fillText(tagText, mx - tw / 2 + 5, my - 11);
      }

      // 6. Нижняя осциллограмма несущей частоты 9.80665 Гц
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let ox = 30; ox < w - 30; ox += 8) {
        const oy = h - 22 + Math.sin(ox * 0.06 - sec * 14) * 7 * Math.sin(ox * 0.008);
        if (ox === 30) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      }
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('ГРИФ: ДСП · ТЕЛЕМЕТРИЯ МЕМБРАННОЙ ДИСКОДИНАМИКИ · НЕСУЩАЯ ПЛИТЫ: 9.80665 ГЦ · ПРОТОКОЛ №980-665', 32, h - 36);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};
