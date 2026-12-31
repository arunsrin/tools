import { CITY_BUILDINGS, FLOOR_Y, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './palsEngine';
import type {
  Ball,
  EnvInteractionState,
  EnvironmentType,
  PalEntity,
  PalType,
  Particle,
  Platform,
  Treat,
} from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function getParallaxOffset(envState?: EnvInteractionState): { px: number; py: number } {
  if (!envState) return { px: 0, py: 0 };
  const px = (envState.pointerX - VIRTUAL_WIDTH / 2) / (VIRTUAL_WIDTH / 2);
  const py = (envState.pointerY - VIRTUAL_HEIGHT / 2) / (VIRTUAL_HEIGHT / 2);
  return {
    px: Math.max(-1, Math.min(1, px)),
    py: Math.max(-1, Math.min(1, py)),
  };
}

function drawShootingStars(ctx: CanvasRenderingContext2D, envState?: EnvInteractionState): void {
  if (!envState || envState.shootingStars.length === 0) return;

  for (const star of envState.shootingStars) {
    const progress = star.life / star.maxLife;
    const alpha = Math.max(0, Math.sin(progress * Math.PI));
    const tailLen = 8.5;
    const tx = star.x - star.vx * tailLen;
    const ty = star.y - star.vy * tailLen;

    const grad = ctx.createLinearGradient(star.x, star.y, tx, ty);
    grad.addColorStop(0, `rgba(230, 236, 232, ${alpha})`);
    grad.addColorStop(0.35, `rgba(143, 185, 158, ${alpha * 0.7})`);
    grad.addColorStop(1, 'rgba(143, 185, 158, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(star.x, star.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderEnvironmentBackground(
  ctx: CanvasRenderingContext2D,
  env: EnvironmentType,
  tick: number,
  envState?: EnvInteractionState
): void {
  const { px, py } = getParallaxOffset(envState);
  const moonGlow = envState ? envState.moonGlow : 0;

  if (env === 'city') {
    const sky = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    sky.addColorStop(0, '#0a1012');
    sky.addColorStop(0.55, '#132026');
    sky.addColorStop(1, '#1d2d2a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Subtle twinkling stars with gentle pointer parallax
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 73 + 19) % VIRTUAL_WIDTH) + px * (i % 3 === 0 ? -4 : -2);
      const sy = ((i * 41 + 9) % 210) + py * -2;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.045 + i * 1.7);
      const rad = i % 5 === 0 ? 1.8 : i % 3 === 0 ? 1.3 : 0.9;
      ctx.fillStyle = `rgba(230, 236, 232, ${0.35 + twinkle * 0.55})`;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent moon & soft atmospheric halo
    const moonX = 675 + px * -5;
    const moonY = 78 + py * -3;
    const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 72 + moonGlow * 28);
    halo.addColorStop(0, `rgba(210, 226, 216, ${0.22 + moonGlow * 0.25})`);
    halo.addColorStop(0.5, `rgba(143, 185, 158, ${0.09 + moonGlow * 0.1})`);
    halo.addColorStop(1, 'rgba(143, 185, 158, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 72 + moonGlow * 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e6ece8';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e171a';
    ctx.beginPath();
    ctx.arc(moonX + 8, moonY - 5, 19, 0, Math.PI * 2);
    ctx.fill();

    // Drifting translucent clouds
    ctx.fillStyle = 'rgba(143, 185, 158, 0.07)';
    for (let c = 0; c < 3; c++) {
      const cx = ((c * 310 + tick * (0.14 + c * 0.04)) % (VIRTUAL_WIDTH + 180)) - 90 + px * -6;
      const cy = 62 + c * 36;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62 + c * 10, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 28, cy + 5, 36, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy + 6, 40, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawShootingStars(ctx, envState);

    // Distant skyline silhouette for parallax depth
    ctx.fillStyle = '#141d1c';
    const farBlocks = [
      [0, 210, 80],
      [90, 168, 70],
      [210, 190, 95],
      [350, 150, 84],
      [480, 178, 92],
      [605, 160, 86],
      [720, 195, 90],
    ];
    for (const [fx, fy, fw] of farBlocks) {
      ctx.fillRect(fx + px * -4, fy, fw, FLOOR_Y - fy);
    }

    // Foreground interactive buildings
    CITY_BUILDINGS.forEach((b, idx) => {
      const bx = b.x + px * -8;
      ctx.fillStyle = '#131815';
      ctx.fillRect(bx, b.y, b.w, b.h);

      // Subtle rim highlight along top & left roof edge
      ctx.fillStyle = 'rgba(143, 185, 158, 0.22)';
      ctx.fillRect(bx, b.y, b.w, 2);
      ctx.fillRect(bx, b.y, 1.5, b.h);

      // Rooftop antenna with blinking beacon
      if (b.antenna) {
        const ax = bx + b.w * 0.3;
        ctx.strokeStyle = '#33423a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax, b.y);
        ctx.lineTo(ax, b.y - 28);
        ctx.stroke();

        const blink = Math.sin(tick * 0.08 + idx * 2) > 0.2;
        ctx.fillStyle = blink ? '#f08a8a' : 'rgba(240, 138, 138, 0.25)';
        ctx.beginPath();
        ctx.arc(ax, b.y - 29, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rooftop water tank silhouette
      if (b.tank) {
        const tx = bx + b.w * 0.52;
        ctx.fillStyle = '#1d2621';
        ctx.fillRect(tx, b.y - 22, 26, 16);
        ctx.beginPath();
        ctx.moveTo(tx - 3, b.y - 22);
        ctx.lineTo(tx + 13, b.y - 31);
        ctx.lineTo(tx + 29, b.y - 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(tx + 4, b.y - 6, 3, 6);
        ctx.fillRect(tx + 19, b.y - 6, 3, 6);
      }

      // Soft rising chimney steam wisps
      if (idx === 1 || idx === 4) {
        for (let s = 0; s < 3; s++) {
          const phase = (tick * 0.015 + s * 0.33 + idx) % 1;
          const sx = bx + b.w * 0.28 + Math.sin(phase * Math.PI * 2) * 8;
          const sy = b.y - 8 - phase * 34;
          ctx.fillStyle = `rgba(210, 218, 212, ${(1 - phase) * 0.14})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 5 + phase * 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Windows (click building to toggle its lights!)
      const isLit = envState ? Boolean(envState.litBuildings[idx]) : idx % 2 === 1;
      const winPadX = 14;
      const winPadY = 18;
      const winGapX = (b.w - winPadX * 2) / b.windowCols;
      const winGapY = 24;

      for (let r = 0; r < b.windowRows; r++) {
        for (let c = 0; c < b.windowCols; c++) {
          const wx = bx + winPadX + c * winGapX + 2;
          const wy = b.y + winPadY + r * winGapY;
          if (wy + 12 > FLOOR_Y - 12) continue;

          const hash = (idx * 17 + r * 7 + c * 13) % 5;
          const flick = hash === 0 ? Math.sin(tick * 0.02 + r + c) > -0.35 : true;
          if (isLit && hash !== 4 && flick) {
            ctx.fillStyle = hash === 1 ? '#f0be67' : hash === 2 ? '#8fb99e' : '#b7d4c0';
          } else {
            ctx.fillStyle = '#1d2521';
          }
          ctx.fillRect(wx, wy, Math.max(8, winGapX - 10), 11);
        }
      }
    });

    // Cozy rooftop string lights between parapet posts
    ctx.strokeStyle = 'rgba(150, 166, 156, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(28, FLOOR_Y - 22);
    ctx.quadraticCurveTo(400, FLOOR_Y - 6, VIRTUAL_WIDTH - 28, FLOOR_Y - 22);
    ctx.stroke();

    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const lx = 28 + t * (VIRTUAL_WIDTH - 56);
      const ly =
        (1 - t) * (1 - t) * (FLOOR_Y - 22) +
        2 * (1 - t) * t * (FLOOR_Y - 6) +
        t * t * (FLOOR_Y - 22);
      const glow = 0.65 + 0.35 * Math.sin(tick * 0.05 + i * 0.9);
      ctx.fillStyle = `rgba(240, 190, 103, ${glow * 0.25})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 3 === 0 ? '#8fb99e' : '#f0be67';
      ctx.beginPath();
      ctx.arc(lx, ly + 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (env === 'forest') {
    const sky = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    sky.addColorStop(0, '#06150f');
    sky.addColorStop(0.6, '#0d261c');
    sky.addColorStop(1, '#143828');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Subtle stars peeking above canopy
    for (let i = 0; i < 32; i++) {
      const sx = ((i * 89 + 30) % VIRTUAL_WIDTH) + px * -2;
      const sy = ((i * 31 + 12) % 160) + py * -1.5;
      const tw = 0.4 + 0.6 * Math.sin(tick * 0.04 + i);
      ctx.fillStyle = `rgba(210, 232, 214, ${0.25 + tw * 0.5})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing full moon & volumetric god rays
    const moonX = 700 + px * -5;
    const moonY = 82 + py * -3;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 16, moonX, moonY, 110 + moonGlow * 36);
    moonHalo.addColorStop(0, `rgba(254, 240, 138, ${0.32 + moonGlow * 0.25})`);
    moonHalo.addColorStop(0.4, `rgba(143, 185, 158, ${0.12 + moonGlow * 0.1})`);
    moonHalo.addColorStop(1, 'rgba(143, 185, 158, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 110 + moonGlow * 36, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal moonlight shafts filtering through canopy
    ctx.fillStyle = `rgba(210, 235, 200, ${0.035 + moonGlow * 0.03})`;
    for (let r = 0; r < 3; r++) {
      const rx = 200 + r * 190 + px * -4;
      ctx.beginPath();
      ctx.moveTo(moonX - 30, moonY);
      ctx.lineTo(moonX + 10, moonY);
      ctx.lineTo(rx + 60, FLOOR_Y);
      ctx.lineTo(rx - 45, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(143, 185, 158, 0.22)';
    ctx.beginPath();
    ctx.arc(moonX - 8, moonY - 6, 7, 0, Math.PI * 2);
    ctx.arc(moonX + 9, moonY + 7, 5, 0, Math.PI * 2);
    ctx.fill();

    // Distant misty rolling hills
    ctx.fillStyle = '#0c2419';
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.quadraticCurveTo(180 + px * -4, 240, 410 + px * -4, 295);
    ctx.quadraticCurveTo(640 + px * -4, 225, VIRTUAL_WIDTH, 285);
    ctx.lineTo(VIRTUAL_WIDTH, FLOOR_Y);
    ctx.closePath();
    ctx.fill();

    // Background tree trunks & swaying canopies
    const trunks = [
      { x: 58, w: 34, h: 310 },
      { x: 248, w: 24, h: 265 },
      { x: 515, w: 28, h: 280 },
      { x: 740, w: 38, h: 325 },
    ];
    for (let i = 0; i < trunks.length; i++) {
      const t = trunks[i];
      const tx = t.x + px * -7;
      ctx.fillStyle = '#071c13';
      ctx.fillRect(tx - t.w / 2, FLOOR_Y - t.h, t.w, t.h);

      const sway = Math.sin(tick * 0.02 + i * 1.4) * 4;
      ctx.beginPath();
      ctx.arc(tx + sway, FLOOR_Y - t.h + 15, t.w * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx - t.w * 1.5 + sway * 0.7, FLOOR_Y - t.h + 45, t.w * 1.8, 0, Math.PI * 2);
      ctx.arc(tx + t.w * 1.4 + sway * 0.7, FLOOR_Y - t.h + 40, t.w * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little glowing forest floor ferns & toadstools
    for (let f = 0; f < 9; f++) {
      const fx = 55 + f * 88;
      const sway = Math.sin(tick * 0.03 + f) * 3;
      ctx.strokeStyle = '#2d6a4f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(fx, FLOOR_Y);
      ctx.quadraticCurveTo(fx - 10 + sway, FLOOR_Y - 18, fx - 16 + sway, FLOOR_Y - 26);
      ctx.moveTo(fx, FLOOR_Y);
      ctx.quadraticCurveTo(fx + 10 + sway, FLOOR_Y - 16, fx + 15 + sway, FLOOR_Y - 24);
      ctx.stroke();

      if (f % 3 === 1) {
        ctx.fillStyle = '#e6ece8';
        ctx.fillRect(fx + 18, FLOOR_Y - 10, 4, 10);
        ctx.fillStyle = f === 4 ? '#8fb99e' : '#f0be67';
        ctx.beginPath();
        ctx.arc(fx + 20, FLOOR_Y - 10, 6, Math.PI, 0, false);
        ctx.fill();
      }
    }

    // Drifting glowing fireflies with halos
    for (let i = 0; i < 18; i++) {
      const fx = ((i * 97 + tick * 0.35 * (i % 2 === 0 ? 1 : -1)) % VIRTUAL_WIDTH + VIRTUAL_WIDTH) % VIRTUAL_WIDTH;
      const fy = 105 + ((i * 43 + Math.sin(tick * 0.035 + i) * 28) % 270);
      const glow = 0.35 + 0.65 * (Math.sin(tick * 0.075 + i * 1.3) * 0.5 + 0.5);
      ctx.fillStyle = `rgba(163, 230, 53, ${glow * 0.28})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 7 + glow * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(225, 250, 140, ${0.55 + glow * 0.45})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2 + glow * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Playground dusk festival sky
    const sky = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    sky.addColorStop(0, '#181326');
    sky.addColorStop(0.6, '#271e3d');
    sky.addColorStop(1, '#342744');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Subtle twilight stars
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 67 + 22) % VIRTUAL_WIDTH) + px * -2;
      const sy = ((i * 29 + 10) % 190) + py * -1.5;
      const tw = 0.5 + 0.5 * Math.sin(tick * 0.05 + i * 1.2);
      ctx.fillStyle = `rgba(240, 234, 224, ${0.25 + tw * 0.45})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.6 : 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated background Ferris wheel!
    const fwX = 190 + px * -6;
    const fwY = 235;
    const fwR = 88;
    const ferrisBoost = envState ? envState.ferrisBoost : 0;
    const wheelAngle = tick * (0.008 + ferrisBoost * 0.032);

    ctx.strokeStyle = 'rgba(143, 185, 158, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fwX, fwY, fwR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fwX, fwY, fwR * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    // Support A-frame legs
    ctx.strokeStyle = 'rgba(210, 218, 212, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fwX, fwY);
    ctx.lineTo(fwX - 52, FLOOR_Y);
    ctx.moveTo(fwX, fwY);
    ctx.lineTo(fwX + 52, FLOOR_Y);
    ctx.stroke();

    // Spokes & swinging gondolas
    const gondolaColors = ['#f0be67', '#8fb99e', '#f472b6', '#7dd3fc'];
    for (let g = 0; g < 10; g++) {
      const ang = wheelAngle + (g / 10) * Math.PI * 2;
      const gx = fwX + Math.cos(ang) * fwR;
      const gy = fwY + Math.sin(ang) * fwR;

      ctx.strokeStyle = 'rgba(210, 218, 212, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fwX, fwY);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.fillStyle = gondolaColors[g % gondolaColors.length];
      drawRoundedRect(ctx, gx - 6, gy - 2, 12, 10, 3);
      ctx.fill();
    }

    // Center hub glow
    ctx.fillStyle = '#f0be67';
    ctx.beginPath();
    ctx.arc(fwX, fwY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Rounded park hedges along the horizon
    ctx.fillStyle = '#1b2b26';
    for (let h = 0; h < 12; h++) {
      const hx = h * 76 + px * -3;
      const hr = 42 + (h % 3) * 10;
      ctx.beginPath();
      ctx.arc(hx, FLOOR_Y + 4, hr, Math.PI, 0, false);
      ctx.fill();
    }

    // Gently swaying festive bunting flags
    const buntingColors = ['#f43f5e', '#8fb99e', '#f0be67', '#34d399', '#a855f7'];
    const sag = 92 + Math.sin(tick * 0.025) * 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.quadraticCurveTo(400, sag, VIRTUAL_WIDTH, 42);
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const bx = t * VIRTUAL_WIDTH;
      const by = (1 - t) * (1 - t) * 42 + 2 * (1 - t) * t * sag + t * t * 42;
      const sway = Math.sin(tick * 0.04 + i * 0.7) * 3;
      ctx.fillStyle = buntingColors[i % buntingColors.length];
      ctx.beginPath();
      ctx.moveTo(bx - 10, by);
      ctx.lineTo(bx + 10, by);
      ctx.lineTo(bx + sway, by + 18);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function renderPlatforms(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  env: EnvironmentType,
  tick = 0,
  envState?: EnvInteractionState
): void {
  for (const plat of platforms) {
    const pulse = envState?.platformPulses[plat.id] ?? 0;

    if (plat.id === 'floor') {
      if (env === 'city') {
        ctx.fillStyle = '#1b211d';
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        // Brick mortar lines
        ctx.strokeStyle = 'rgba(67, 82, 72, 0.45)';
        ctx.lineWidth = 1;
        for (let row = 0; row < 3; row++) {
          const ry = plat.y + 12 + row * 12;
          ctx.beginPath();
          ctx.moveTo(0, ry);
          ctx.lineTo(plat.width, ry);
          ctx.stroke();
          for (let col = row % 2 === 0 ? 0 : 18; col < plat.width; col += 36) {
            ctx.beginPath();
            ctx.moveTo(col, ry);
            ctx.lineTo(col, ry + 12);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#8fb99e';
        ctx.fillRect(plat.x, plat.y, plat.width, 4);
      } else if (env === 'forest') {
        ctx.fillStyle = '#1a3827';
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        ctx.fillStyle = '#2f6a44';
        ctx.fillRect(plat.x, plat.y, plat.width, 8);
        // Swaying grass blades
        ctx.strokeStyle = '#7ad19a';
        ctx.lineWidth = 1.6;
        for (let gx = 10; gx < plat.width; gx += 22) {
          const sway = Math.sin(tick * 0.04 + gx * 0.05) * 2.5;
          ctx.beginPath();
          ctx.moveTo(gx, plat.y + 2);
          ctx.lineTo(gx + sway, plat.y - 6);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#713f12';
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        // Subtle sandpit texture dots
        ctx.fillStyle = 'rgba(240, 190, 103, 0.25)';
        for (let sx = 14; sx < plat.width; sx += 26) {
          ctx.fillRect(sx, plat.y + 14 + ((sx * 7) % 18), 4, 2);
        }
        ctx.fillStyle = '#f0be67';
        ctx.fillRect(plat.x, plat.y, plat.width, 5);
      }
      continue;
    }

    if (plat.type === 'bouncy') {
      const bounceOffset = Math.sin(pulse * Math.PI * 3) * pulse * 6;
      const py = plat.y + bounceOffset;

      // Steel support legs
      ctx.fillStyle = '#2f3a33';
      ctx.fillRect(plat.x + 12, plat.y + plat.height, 8, 62);
      ctx.fillRect(plat.x + plat.width - 20, plat.y + plat.height, 8, 62);

      // Coiled springs that compress with pulse
      ctx.strokeStyle = '#f0be67';
      ctx.lineWidth = 2.6;
      const springBottom = plat.y + plat.height + 24;
      for (let s = plat.x + 26; s < plat.x + plat.width - 22; s += 26) {
        const midY = (py + plat.height + springBottom) / 2;
        ctx.beginPath();
        ctx.moveTo(s, py + plat.height);
        ctx.lineTo(s + 6, midY);
        ctx.lineTo(s - 6, springBottom);
        ctx.stroke();
      }

      // Trampoline bed
      ctx.fillStyle = '#335942';
      drawRoundedRect(ctx, plat.x, py, plat.width, plat.height, 6);
      ctx.fill();
      ctx.fillStyle = pulse > 0.1 ? '#f0be67' : '#8fb99e';
      drawRoundedRect(ctx, plat.x + 4, py, plat.width - 8, 5, 3);
      ctx.fill();
    } else if (plat.type === 'mushroom') {
      // Shaded plump stalk
      ctx.fillStyle = '#f2e8cf';
      drawRoundedRect(ctx, plat.x + plat.width * 0.4, plat.y + 8, plat.width * 0.2, 102, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 90, 50, 0.22)';
      ctx.fillRect(plat.x + plat.width * 0.52, plat.y + 10, plat.width * 0.08, 100);

      // Cap glow halo on interaction pulse
      if (pulse > 0.02) {
        ctx.fillStyle = `rgba(163, 230, 53, ${pulse * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(plat.x + plat.width / 2, plat.y + 4, plat.width * 0.6, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Underside gills
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(plat.x + plat.width / 2, plat.y + 10, plat.width * 0.48, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main mushroom cap
      const capGrad = ctx.createLinearGradient(plat.x, plat.y - 20, plat.x, plat.y + 14);
      capGrad.addColorStop(0, pulse > 0.1 ? '#fb7185' : '#e11d48');
      capGrad.addColorStop(1, '#9f1239');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.ellipse(
        plat.x + plat.width / 2,
        plat.y + 10,
        plat.width / 2,
        plat.height + pulse * 3,
        0,
        Math.PI,
        0,
        false
      );
      ctx.fill();

      // Glowing spots
      ctx.fillStyle = pulse > 0.1 ? '#fef08a' : '#f2f6f3';
      ctx.beginPath();
      ctx.arc(plat.x + plat.width * 0.28, plat.y + 1, 6, 0, Math.PI * 2);
      ctx.arc(plat.x + plat.width * 0.52, plat.y - 4, 5, 0, Math.PI * 2);
      ctx.arc(plat.x + plat.width * 0.74, plat.y + 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (env === 'city') {
      // City rooftop platforms with AC vents / iron grates
      ctx.fillStyle = '#252e28';
      drawRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 3);
      ctx.fill();
      ctx.fillStyle = '#8fb99e';
      ctx.fillRect(plat.x, plat.y, plat.width, 3);

      if (plat.id === 'c1') {
        // AC Unit vent grille
        ctx.fillStyle = '#131815';
        for (let vx = plat.x + 12; vx < plat.x + plat.width - 16; vx += 14) {
          ctx.fillRect(vx, plat.y + 6, 8, 8);
        }
      } else if (plat.id === 'c3') {
        // Fire escape truss bar
        ctx.strokeStyle = '#435248';
        ctx.lineWidth = 1.5;
        for (let tx = plat.x + 8; tx < plat.x + plat.width - 12; tx += 18) {
          ctx.beginPath();
          ctx.moveTo(tx, plat.y + 4);
          ctx.lineTo(tx + 12, plat.y + plat.height);
          ctx.stroke();
        }
      }
    } else if (env === 'forest') {
      // Ancient mossy branch with dangling vines
      ctx.fillStyle = '#5c3416';
      drawRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 8);
      ctx.fill();
      ctx.fillStyle = '#3c8c58';
      drawRoundedRect(ctx, plat.x + 4, plat.y, plat.width - 8, 6, 3);
      ctx.fill();

      ctx.strokeStyle = '#4c9e68';
      ctx.lineWidth = 2;
      for (let v = 0; v < 4; v++) {
        const vx = plat.x + 24 + v * 42;
        const sway = Math.sin(tick * 0.03 + v) * 4;
        ctx.beginPath();
        ctx.moveTo(vx, plat.y + plat.height);
        ctx.quadraticCurveTo(vx + sway, plat.y + plat.height + 16, vx + sway * 1.4, plat.y + plat.height + 26 + (v % 2) * 10);
        ctx.stroke();
      }
    } else {
      // Playground wooden block & High Fort with fluttering flag
      ctx.fillStyle = '#9a3412';
      drawRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 5);
      ctx.fill();
      ctx.fillStyle = '#f0be67';
      ctx.fillRect(plat.x + 2, plat.y, plat.width - 4, 4);

      if (plat.id === 'p3') {
        const flagX = plat.x + plat.width - 18;
        const flutter = (envState?.flagFlutter ?? 0) * 8 + Math.sin(tick * 0.08) * 3;
        ctx.strokeStyle = '#e6ece8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(flagX, plat.y);
        ctx.lineTo(flagX, plat.y - 38);
        ctx.stroke();

        ctx.fillStyle = '#8fb99e';
        ctx.beginPath();
        ctx.moveTo(flagX, plat.y - 38);
        ctx.lineTo(flagX - 24, plat.y - 30 + flutter * 0.45);
        ctx.lineTo(flagX, plat.y - 21);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}

export function renderPal(ctx: CanvasRenderingContext2D, pal: PalEntity, palType: PalType): void {
  const heightAboveFloor = Math.max(0, FLOOR_Y - pal.radius - pal.y);
  const shadowScale = Math.max(0.35, 1 - heightAboveFloor / 260);
  const isBlinking =
    pal.state === 'sleeping' || (pal.animTime % 28 > 26.8 && pal.state !== 'dragged');
  const isMoving =
    pal.state === 'walking' || pal.state === 'chasing' || pal.state === 'sliding';
  const breath = pal.state === 'idle' || pal.state === 'sleeping' ? Math.sin(pal.animTime * 2.8) * 0.035 : 0;

  // Ground-anchored dynamic shadow
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(pal.x, FLOOR_Y - 2, pal.radius * 0.88 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(pal.x, pal.y);
  ctx.scale(pal.squash * (1 + breath), pal.stretch * (1 - breath));

  const flip = pal.facing === 'left' ? -1 : 1;
  ctx.scale(flip, 1);

  if (palType === 'pip') {
    if (pal.state === 'sliding') {
      ctx.rotate(0.28);
    } else if (pal.state === 'dragged') {
      ctx.rotate(Math.sin(pal.animTime * 10) * 0.12);
    } else if (pal.state === 'walking') {
      ctx.rotate(Math.sin(pal.animTime * 8) * 0.06);
    }

    // Animated scarf tail trailing behind
    const scarfWave = Math.sin(pal.animTime * (isMoving ? 14 : 5)) * (isMoving ? 7 : 3);
    ctx.strokeStyle = '#8fb99e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-6, -1);
    ctx.quadraticCurveTo(-20, 2 + scarfWave, -30, 8 + scarfWave * 1.1);
    ctx.stroke();
    ctx.strokeStyle = '#add0b9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -1);
    ctx.quadraticCurveTo(-20, 2 + scarfWave, -28, 7 + scarfWave * 1.1);
    ctx.stroke();

    // Webbed orange feet
    const footOffset =
      pal.state === 'walking' || pal.state === 'chasing'
        ? Math.sin(pal.animTime * 10) * 4.5
        : pal.state === 'dragged'
          ? Math.sin(pal.animTime * 18) * 4
          : 0;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.ellipse(-6, pal.radius - 2 + footOffset, 7, 3.5, -0.1, 0, Math.PI * 2);
    ctx.ellipse(6, pal.radius - 2 - footOffset, 7, 3.5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted penguin body gradient
    const bodyGrad = ctx.createRadialGradient(-6, -10, 4, 0, 0, pal.radius);
    bodyGrad.addColorStop(0, '#2a3832');
    bodyGrad.addColorStop(1, '#131815');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, pal.radius * 0.85, pal.radius, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute head tuft
    ctx.fillStyle = '#1b2420';
    ctx.beginPath();
    ctx.moveTo(-2, -pal.radius + 1);
    ctx.lineTo(-7, -pal.radius - 7);
    ctx.lineTo(3, -pal.radius + 2);
    ctx.closePath();
    ctx.fill();

    // Cream belly
    ctx.fillStyle = '#e6ece8';
    ctx.beginPath();
    ctx.ellipse(3, 5, pal.radius * 0.56, pal.radius * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cozy knitted scarf collar
    ctx.fillStyle = '#8fb99e';
    drawRoundedRect(ctx, -17, -4, 34, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = '#335942';
    ctx.fillRect(-10, -4, 4, 7);
    ctx.fillRect(2, -4, 4, 7);

    // Expressive wing/flipper
    const wingAngle =
      pal.state === 'jumping' || pal.state === 'dragged'
        ? Math.sin(pal.animTime * 16) * 0.65
        : pal.state === 'walking' || pal.state === 'chasing'
          ? Math.sin(pal.animTime * 9) * 0.3
          : 0.08;
    ctx.save();
    ctx.translate(-pal.radius * 0.35, 1);
    ctx.rotate(wingAngle);
    ctx.fillStyle = '#1b2420';
    ctx.beginPath();
    ctx.ellipse(0, 5, 6.5, 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(143, 185, 158, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Two-tone beak (opens when eating or dragged!)
    const mouthOpen = pal.state === 'eating' ? Math.abs(Math.sin(pal.animTime * 18)) * 4 : pal.state === 'dragged' ? 3 : 0;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(pal.radius * 0.48, -11);
    ctx.lineTo(pal.radius * 0.98, -8 - mouthOpen * 0.4);
    ctx.lineTo(pal.radius * 0.48, -5);
    ctx.closePath();
    ctx.fill();
    if (mouthOpen > 0.5) {
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(pal.radius * 0.48, -5);
      ctx.lineTo(pal.radius * 0.9, -4 + mouthOpen * 0.6);
      ctx.lineTo(pal.radius * 0.48, -2);
      ctx.closePath();
      ctx.fill();
    }

    // Rosy cheek
    ctx.fillStyle = 'rgba(240, 138, 138, 0.45)';
    ctx.beginPath();
    ctx.ellipse(pal.radius * 0.32, -5, 4.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye (blinking / sleeping / wide surprised)
    if (isBlinking) {
      ctx.strokeStyle = '#e6ece8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pal.radius * 0.22, -12);
      ctx.quadraticCurveTo(pal.radius * 0.34, -15, pal.radius * 0.46, -12);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#e6ece8';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.34, -12, pal.state === 'dragged' ? 4.8 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#131815';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.38, -12, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.41, -13.2, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (palType === 'barnaby') {
    if (pal.state === 'dragged') {
      ctx.rotate(Math.sin(pal.animTime * 9) * 0.14);
    }

    // Wagging fluffy tail (wag faster when chasing/eating!)
    const wagSpeed = pal.state === 'chasing' || pal.state === 'eating' ? 24 : pal.state === 'sleeping' ? 4 : 16;
    const tailWag = Math.sin(pal.animTime * wagSpeed) * (pal.state === 'sleeping' ? 0.18 : 0.55);
    ctx.save();
    ctx.translate(-pal.radius * 0.72, 1);
    ctx.rotate(tailWag - 0.45);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(-9, -4, 12, 4.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(-18, -6, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Animated little paws
    const stride =
      pal.state === 'walking' || pal.state === 'chasing'
        ? Math.sin(pal.animTime * 13) * 5
        : pal.state === 'dragged'
          ? Math.sin(pal.animTime * 16) * 4
          : 0;
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(-10 + stride, pal.radius - 4, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10 - stride, pal.radius - 4, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm shaded body
    const furGrad = ctx.createRadialGradient(-5, -2, 4, 0, 4, pal.radius);
    furGrad.addColorStop(0, '#d97706');
    furGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.ellipse(0, 3, pal.radius * 0.9, pal.radius * 0.76, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cream chest tuft
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(pal.radius * 0.34, 6, 9, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sage collar & brass bell tag
    ctx.fillStyle = '#335942';
    drawRoundedRect(ctx, -6, -3, 24, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#f0be67';
    ctx.beginPath();
    ctx.arc(pal.radius * 0.56, 5, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Head
    const headGrad = ctx.createRadialGradient(pal.radius * 0.25, -14, 3, pal.radius * 0.34, -8, pal.radius * 0.7);
    headGrad.addColorStop(0, '#f59e0b');
    headGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(pal.radius * 0.34, -9, pal.radius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Floppy animated ear
    const earBounce = Math.sin(pal.animTime * 11) * (isMoving ? 0.24 : 0.08);
    ctx.save();
    ctx.translate(pal.radius * 0.06, -15);
    ctx.rotate(earBounce);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(0, 10, 7.5, 14.5, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Snout & shiny nose
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(pal.radius * 0.66, -4, 9.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f1d0b';
    ctx.beginPath();
    ctx.arc(pal.radius * 0.87, -6.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(pal.radius * 0.83, -7.8, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Happy panting tongue
    const pant = pal.state === 'sleeping' ? 0 : Math.abs(Math.sin(pal.animTime * 9)) * 2;
    if (pal.state !== 'sleeping') {
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(pal.radius * 0.72, 2 + pant * 0.5, 3.5, 4.5 + pant * 0.4, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheek
    ctx.fillStyle = 'rgba(240, 138, 138, 0.35)';
    ctx.beginPath();
    ctx.ellipse(pal.radius * 0.38, -5, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyebrow & blinking eye
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pal.radius * 0.35, -17);
    ctx.lineTo(pal.radius * 0.55, -18.5);
    ctx.stroke();

    if (isBlinking) {
      ctx.strokeStyle = '#1b211d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pal.radius * 0.34, -11);
      ctx.quadraticCurveTo(pal.radius * 0.45, -14.5, pal.radius * 0.56, -11);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#131815';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.45, -11.5, pal.state === 'dragged' ? 4.2 : 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.49, -12.8, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Sprout the Forest Sprite
    const floatBob = pal.state === 'dragged' ? Math.sin(pal.animTime * 12) * 3 : Math.sin(pal.animTime * 5) * 1.5;
    ctx.translate(0, floatBob);

    // Subtle bioluminescent outer aura
    const aura = ctx.createRadialGradient(0, 0, pal.radius * 0.4, 0, 0, pal.radius * 1.35);
    aura.addColorStop(0, 'rgba(143, 185, 158, 0.3)');
    aura.addColorStop(1, 'rgba(143, 185, 158, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, pal.radius * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Stubby shuffling feet
    const step =
      pal.state === 'walking' || pal.state === 'chasing'
        ? Math.sin(pal.animTime * 11) * 4
        : 0;
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.ellipse(-8 + step, pal.radius * 0.78, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(8 - step, pal.radius * 0.78, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered jelly body
    const jellyGrad = ctx.createRadialGradient(-7, -8, 4, 0, 2, pal.radius);
    jellyGrad.addColorStop(0, '#a7f3c8');
    jellyGrad.addColorStop(0.55, '#52b788');
    jellyGrad.addColorStop(1, '#265c42');
    ctx.fillStyle = jellyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, pal.radius * 0.88, pal.radius * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy specular highlight on forehead
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-7, -9, 7, 3.5, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Twin-leaf animated sprout & glowing bud
    const leafSway = Math.sin(pal.animTime * (isMoving ? 9 : 5.5)) * (isMoving ? 0.34 : 0.18);
    ctx.save();
    ctx.translate(0, -pal.radius * 0.76);
    ctx.rotate(leafSway);
    ctx.strokeStyle = '#335942';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -10);
    ctx.stroke();

    ctx.fillStyle = '#7ad19a';
    ctx.beginPath();
    ctx.ellipse(-7, -11, 7, 3.8, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, -11, 7, 3.8, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.state === 'eating' || pal.state === 'chasing' ? '#fef08a' : '#f0be67';
    ctx.beginPath();
    ctx.arc(0, -14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cheek blush
    ctx.fillStyle = 'rgba(240, 138, 138, 0.55)';
    ctx.beginPath();
    ctx.ellipse(pal.radius * 0.44, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye & mouth
    if (isBlinking) {
      ctx.strokeStyle = '#0d110f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pal.radius * 0.18, -4);
      ctx.quadraticCurveTo(pal.radius * 0.3, -8, pal.radius * 0.42, -4);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#0d110f';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.3, -4, pal.state === 'dragged' ? 4.8 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2f6f3';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.34, -5.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8fb99e';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.27, -2.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth expression
    if (pal.state === 'dragged' || pal.state === 'eating') {
      ctx.fillStyle = '#0d110f';
      ctx.beginPath();
      ctx.arc(pal.radius * 0.54, 1, pal.state === 'eating' ? 3 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#0d110f';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pal.radius * 0.46, 0.5);
      ctx.quadraticCurveTo(pal.radius * 0.54, 4, pal.radius * 0.62, 0.5);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function renderBall(ctx: CanvasRenderingContext2D, ball: Ball): void {
  ctx.save();
  ctx.translate(ball.x, ball.y);

  const grad = ctx.createRadialGradient(-3, -4, 2, 0, 0, ball.radius);
  grad.addColorStop(0, '#add0b9');
  grad.addColorStop(0.6, '#8fb99e');
  grad.addColorStop(1, '#335942');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  // Playful tennis-style seam stripe
  ctx.strokeStyle = 'rgba(242, 246, 243, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ball.radius * 0.3, 0, ball.radius * 0.72, Math.PI * 0.75, Math.PI * 1.25);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(-4, -4, ball.radius * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderTreat(ctx: CanvasRenderingContext2D, treat: Treat): void {
  ctx.save();
  ctx.translate(treat.x, treat.y);
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const icon = treat.type === 'fish' ? '🐟' : treat.type === 'bone' ? '🦴' : '🫐';
  ctx.fillText(icon, 0, 0);
  ctx.restore();
}

export function renderParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  dt = 1
): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.gravity) {
      p.vy += p.gravity * dt;
    }
    const wobbleOffset = p.wobble !== undefined ? Math.sin(p.life * 0.14 + p.wobble) * 0.65 : 0;
    p.x += (p.vx + wobbleOffset) * dt;
    p.y += p.vy * dt;

    const progress = p.life / p.maxLife;
    const alpha = Math.max(0, 1 - progress);

    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.text) {
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    } else if (p.kind === 'ring' && p.color) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + progress * 24, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'bubble' && p.color) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.32, p.y - p.size * 0.32, p.size * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf' && p.color) {
      ctx.translate(p.x, p.y);
      ctx.rotate(progress * 5 + (p.wobble ?? 0));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark' && p.color) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.6 + Math.sin(progress * Math.PI) * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.color) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
    }
  }
}
