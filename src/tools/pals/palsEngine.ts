import { playWithAudio, type AudioController } from '../../shared/utils/audio';
import type {
  Ball,
  EnvInteractionState,
  EnvironmentType,
  PalEntity,
  PalMood,
  PalType,
  PalsPrefs,
  Particle,
  Platform,
  Treat,
} from './types';

export const PALS_STORAGE_KEY = 'tools_hub_desktop_pals';

export const VIRTUAL_WIDTH = 800;
export const VIRTUAL_HEIGHT = 450;
export const FLOOR_Y = 405;
export const GRAVITY = 0.42;
export const FRAME_BASELINE_MS = 1000 / 60;
export const MAX_FRAME_DELTA_MS = 50;

export const DEFAULT_PALS_PREFS: PalsPrefs = {
  pal: 'pip',
  env: 'city',
  soundEnabled: false,
  snacksCount: 0,
};

export interface CityBuilding {
  x: number;
  y: number;
  w: number;
  h: number;
  windowCols: number;
  windowRows: number;
  antenna?: boolean;
  tank?: boolean;
}

export const CITY_BUILDINGS: readonly CityBuilding[] = [
  { x: 28, y: 185, w: 96, h: 220, windowCols: 3, windowRows: 5, antenna: true },
  { x: 140, y: 120, w: 118, h: 285, windowCols: 3, windowRows: 7, tank: true },
  { x: 274, y: 158, w: 126, h: 247, windowCols: 4, windowRows: 6 },
  { x: 420, y: 98, w: 108, h: 307, windowCols: 3, windowRows: 8, antenna: true },
  { x: 544, y: 142, w: 124, h: 263, windowCols: 4, windowRows: 6 },
  { x: 682, y: 174, w: 92, h: 231, windowCols: 2, windowRows: 5, tank: true },
];

export const ENV_PLATFORMS: Record<EnvironmentType, Platform[]> = {
  city: [
    { id: 'floor', x: 0, y: FLOOR_Y, width: VIRTUAL_WIDTH, height: 45, type: 'brick' },
    { id: 'c1', x: 80, y: 310, width: 140, height: 18, type: 'brick', label: 'AC Unit' },
    { id: 'c2', x: 320, y: 220, width: 160, height: 18, type: 'solid', label: 'Water Tower' },
    { id: 'c3', x: 570, y: 290, width: 150, height: 18, type: 'brick', label: 'Fire Escape' },
  ],
  forest: [
    { id: 'floor', x: 0, y: FLOOR_Y, width: VIRTUAL_WIDTH, height: 45, type: 'solid' },
    { id: 'f1', x: 90, y: 295, width: 130, height: 22, type: 'mushroom', label: 'Big Shroom' },
    { id: 'f2', x: 310, y: 200, width: 180, height: 20, type: 'solid', label: 'Ancient Branch' },
    { id: 'f3', x: 580, y: 295, width: 130, height: 22, type: 'mushroom', label: 'Glow Cap' },
  ],
  playground: [
    { id: 'floor', x: 0, y: FLOOR_Y, width: VIRTUAL_WIDTH, height: 45, type: 'solid' },
    { id: 'p1', x: 90, y: 310, width: 130, height: 20, type: 'solid', label: 'Play Block' },
    { id: 'p2', x: 330, y: 325, width: 140, height: 18, type: 'bouncy', label: 'Bouncy Trampoline' },
    { id: 'p3', x: 560, y: 220, width: 150, height: 20, type: 'solid', label: 'High Fort' },
  ],
};

export function createEnvInteractionState(): EnvInteractionState {
  return {
    pointerX: VIRTUAL_WIDTH / 2,
    pointerY: VIRTUAL_HEIGHT / 2,
    litBuildings: [0, 1, 1, 1, 0, 1],
    platformPulses: {},
    shootingStars: [],
    flagFlutter: 0,
    ferrisBoost: 0,
    moonGlow: 0,
  };
}

export function stepEnvInteraction(envState: EnvInteractionState, dt: number): void {
  if (dt <= 0) return;

  const decay = Math.pow(0.92, dt);
  for (const key of Object.keys(envState.platformPulses)) {
    const nextVal = envState.platformPulses[key] * decay;
    if (nextVal < 0.01) {
      delete envState.platformPulses[key];
    } else {
      envState.platformPulses[key] = nextVal;
    }
  }

  envState.flagFlutter = Math.max(0, envState.flagFlutter * Math.pow(0.94, dt));
  envState.ferrisBoost = Math.max(0, envState.ferrisBoost * Math.pow(0.96, dt));
  envState.moonGlow = Math.max(0, envState.moonGlow * Math.pow(0.95, dt));

  for (let i = envState.shootingStars.length - 1; i >= 0; i--) {
    const star = envState.shootingStars[i];
    star.x += star.vx * dt;
    star.y += star.vy * dt;
    star.life += dt;
    if (star.life >= star.maxLife) {
      envState.shootingStars.splice(i, 1);
    }
  }
}

export interface EnvInteractionResult {
  handled: boolean;
  reaction:
    | 'none'
    | 'shooting-star'
    | 'building-lights'
    | 'platform-pulse'
    | 'firefly-burst'
    | 'moon-glow'
    | 'bubble-burst'
    | 'fort-flag';
  mood?: PalMood;
}

export function triggerEnvironmentInteraction(
  env: EnvironmentType,
  x: number,
  y: number,
  envState: EnvInteractionState,
  particles: Particle[],
  platforms: Platform[]
): EnvInteractionResult {
  // 1. Check elevated platform hits first across all environments
  for (const plat of platforms) {
    if (plat.id === 'floor') continue;
    const hitX = x >= plat.x - 6 && x <= plat.x + plat.width + 6;
    const hitY = y >= plat.y - 18 && y <= plat.y + plat.height + 16;
    if (hitX && hitY) {
      envState.platformPulses[plat.id] = 1;
      if (plat.type === 'mushroom') {
        for (let i = 0; i < 8; i++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 40,
            y: plat.y - 2,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -1.4 - Math.random() * 2.2,
            life: 0,
            maxLife: 45 + Math.random() * 20,
            color: i % 2 === 0 ? '#a3e635' : '#fde68a',
            size: 2.5 + Math.random() * 2,
            kind: 'spark',
            wobble: Math.random() * Math.PI * 2,
          });
        }
      } else if (plat.type === 'bouncy') {
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: plat.x + plat.width * (0.2 + i * 0.12),
            y: plat.y - 4,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -2.2 - Math.random() * 1.8,
            life: 0,
            maxLife: 34,
            text: i % 2 === 0 ? '⭐' : '✨',
            size: 13,
          });
        }
      } else if (env === 'playground' && plat.id === 'p3') {
        envState.flagFlutter = 1;
        for (let i = 0; i < 7; i++) {
          particles.push({
            x: plat.x + plat.width - 20,
            y: plat.y - 28,
            vx: -1.2 - Math.random() * 2.4,
            vy: -1.5 - Math.random() * 1.5,
            life: 0,
            maxLife: 38,
            color: i % 2 === 0 ? '#f0be67' : '#8fb99e',
            size: 3 + Math.random() * 1.5,
            kind: 'spark',
            wobble: Math.random() * Math.PI * 2,
          });
        }
        return { handled: true, reaction: 'fort-flag', mood: 'Joyful' };
      } else {
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 28,
            y: plat.y - 2,
            vx: (Math.random() - 0.5) * 2,
            vy: -1.1 - Math.random() * 1.3,
            life: 0,
            maxLife: 32,
            color: env === 'city' ? 'rgba(210, 218, 212, 0.55)' : 'rgba(173, 208, 185, 0.65)',
            size: 4 + Math.random() * 3,
            kind: 'dot',
          });
        }
      }
      particles.push({
        x,
        y: plat.y,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 24,
        color: '#8fb99e',
        size: 10,
        kind: 'ring',
      });
      return { handled: true, reaction: 'platform-pulse', mood: 'Joyful' };
    }
  }

  // 2. Environment-specific background interactions
  if (env === 'city') {
    const moonDist = Math.hypot(x - 675, y - 78);
    if (moonDist < 48 || y < 145) {
      envState.moonGlow = 1;
      envState.shootingStars.push({
        x: Math.max(80, Math.min(720, x)),
        y: Math.max(24, Math.min(120, y)),
        vx: x > VIRTUAL_WIDTH / 2 ? -8.5 : 8.5,
        vy: 3.2,
        life: 0,
        maxLife: 46,
      });
      particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 28,
        color: '#e6ece8',
        size: 12,
        kind: 'ring',
      });
      return { handled: true, reaction: 'shooting-star', mood: 'Joyful' };
    }

    for (let i = 0; i < CITY_BUILDINGS.length; i++) {
      const b = CITY_BUILDINGS[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        envState.litBuildings[i] = envState.litBuildings[i] ? 0 : 1;
        const turningOn = Boolean(envState.litBuildings[i]);
        for (let p = 0; p < 5; p++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 26,
            y: y + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -0.9 - Math.random() * 1.4,
            life: 0,
            maxLife: 30,
            color: turningOn ? '#f0be67' : '#8fb99e',
            size: 2.5 + Math.random() * 2,
            kind: 'spark',
            wobble: Math.random() * Math.PI * 2,
          });
        }
        return { handled: true, reaction: 'building-lights', mood: 'Joyful' };
      }
    }

    envState.shootingStars.push({
      x: 120 + Math.random() * 480,
      y: 35 + Math.random() * 55,
      vx: 7.5,
      vy: 2.8,
      life: 0,
      maxLife: 44,
    });
    return { handled: true, reaction: 'shooting-star', mood: 'Joyful' };
  }

  if (env === 'forest') {
    const moonDist = Math.hypot(x - 700, y - 82);
    if (moonDist < 54) {
      envState.moonGlow = 1;
      particles.push({
        x: 700,
        y: 82,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 36,
        color: '#fef08a',
        size: 32,
        kind: 'ring',
      });
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        particles.push({
          x: 700 + Math.cos(ang) * 28,
          y: 82 + Math.sin(ang) * 28,
          vx: Math.cos(ang) * 1.5,
          vy: Math.sin(ang) * 1.5,
          life: 0,
          maxLife: 42,
          color: '#fef08a',
          size: 3,
          kind: 'spark',
          wobble: ang,
        });
      }
      return { handled: true, reaction: 'moon-glow', mood: 'Joyful' };
    }

    const leafPalette = ['#4ade80', '#8fb99e', '#a3e635', '#f0be67'];
    for (let i = 0; i < 8; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 44,
        y: y + (Math.random() - 0.5) * 26,
        vx: (Math.random() - 0.5) * 2.1,
        vy: -1.4 - Math.random() * 1.4,
        life: 0,
        maxLife: 56 + Math.random() * 24,
        color: leafPalette[i % leafPalette.length],
        size: i % 2 === 0 ? 4 : 3,
        kind: i % 2 === 0 ? 'leaf' : 'spark',
        gravity: i % 2 === 0 ? 0.045 : 0,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    return { handled: true, reaction: 'firefly-burst', mood: 'Joyful' };
  }

  // Playground: bubbles, confetti, and Ferris wheel speed boost!
  const ferrisDist = Math.hypot(x - 190, y - 225);
  if (ferrisDist < 95) {
    envState.ferrisBoost = 1;
  }
  const bubbleColors = ['#8fb99e', '#f0be67', '#f472b6', '#7dd3fc', '#c4b5fd'];
  for (let i = 0; i < 7; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -1.3 - Math.random() * 1.8,
      life: 0,
      maxLife: 58 + Math.random() * 22,
      color: bubbleColors[i % bubbleColors.length],
      size: 5 + Math.random() * 5,
      kind: 'bubble',
      wobble: Math.random() * Math.PI * 2,
    });
  }
  particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 24,
    color: '#f0be67',
    size: 10,
    kind: 'ring',
  });
  return { handled: true, reaction: 'bubble-burst', mood: 'Joyful' };
}

export function validatePalsPrefs(raw: unknown): PalsPrefs {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_PALS_PREFS;
  }
  const obj = raw as Record<string, unknown>;
  const pal: PalType =
    obj.pal === 'pip' || obj.pal === 'barnaby' || obj.pal === 'sprout'
      ? obj.pal
      : DEFAULT_PALS_PREFS.pal;
  const env: EnvironmentType =
    obj.env === 'city' || obj.env === 'forest' || obj.env === 'playground'
      ? obj.env
      : DEFAULT_PALS_PREFS.env;
  const soundEnabled = typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : false;
  const snacksCount =
    typeof obj.snacksCount === 'number' && Number.isFinite(obj.snacksCount) && obj.snacksCount >= 0
      ? Math.floor(obj.snacksCount)
      : 0;

  return { pal, env, soundEnabled, snacksCount };
}

export function clampPalPosition(pal: PalEntity): void {
  pal.x = Math.max(20 + pal.radius, Math.min(VIRTUAL_WIDTH - 20 - pal.radius, pal.x));
  pal.y = Math.max(pal.radius, Math.min(FLOOR_Y - pal.radius, pal.y));
}

export function normalizeFrameDelta(
  timestamp: number,
  lastTimestamp: number | null
): { dt: number; nextTimestamp: number } {
  if (lastTimestamp === null || !Number.isFinite(timestamp)) {
    return { dt: 1, nextTimestamp: Number.isFinite(timestamp) ? timestamp : 0 };
  }
  const elapsed = Math.max(0, Math.min(MAX_FRAME_DELTA_MS, timestamp - lastTimestamp));
  return {
    dt: elapsed / FRAME_BASELINE_MS,
    nextTimestamp: timestamp,
  };
}

export function playPetSound(controller: AudioController, enabled: boolean): void {
  if (!enabled) return;
  void playWithAudio(controller, (ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.15);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  });
}

export function playBounceSound(controller: AudioController, enabled: boolean, high = false): void {
  if (!enabled) return;
  void playWithAudio(controller, (ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const startFreq = high ? 520 : 320;
    const endFreq = high ? 180 : 120;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  });
}

export function playEatSound(controller: AudioController, enabled: boolean): void {
  if (!enabled) return;
  void playWithAudio(controller, (ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  });
}

export function playWhistleSound(controller: AudioController, enabled: boolean): void {
  if (!enabled) return;
  void playWithAudio(controller, (ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.linearRampToValueAtTime(1320, now + 0.12);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.25);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  });
}

export interface PhysicsStepInput {
  pal: PalEntity;
  ball: Ball | null;
  treat: Treat | null;
  particles: Particle[];
  platforms: Platform[];
  selectedPal: PalType;
  dt: number;
  tickCount: number;
  soundEnabled: boolean;
  audioController: AudioController;
  onEatTreat: () => void;
  onSetMood: (mood: PalMood) => void;
  onBoostEnergy: (delta: number) => void;
  envState?: EnvInteractionState;
}

export function stepPalsPhysics({
  pal,
  ball,
  treat,
  particles,
  platforms,
  selectedPal,
  dt,
  tickCount,
  soundEnabled,
  audioController,
  onEatTreat,
  onSetMood,
  onBoostEnergy,
  envState,
}: PhysicsStepInput): { consumedTreat: boolean } {
  let consumedTreat = false;

  if (dt > 0) {
    if (pal.state !== 'dragged') {
      pal.vy += GRAVITY * dt;
      pal.x += pal.vx * dt;
      pal.y += pal.vy * dt;

      pal.vx *= Math.pow(0.94, dt);

      let grounded = false;
      for (const plat of platforms) {
        const prevY = pal.y - pal.vy * dt;
        const isAbove = prevY <= plat.y;
        const withinX =
          pal.x + pal.radius * 0.7 >= plat.x && pal.x - pal.radius * 0.7 <= plat.x + plat.width;
        if (isAbove && pal.y + pal.radius >= plat.y && withinX && pal.vy >= 0) {
          pal.y = plat.y - pal.radius;
          grounded = true;

          if (plat.type === 'bouncy') {
            pal.vy = -14.5;
            playBounceSound(audioController, soundEnabled, true);
            pal.stretch = 1.4;
            pal.squash = 0.7;
            if (envState) {
              envState.platformPulses[plat.id] = 1;
            }
            particles.push({
              x: pal.x,
              y: plat.y,
              vx: (Math.random() - 0.5) * 3,
              vy: -2,
              life: 0,
              maxLife: 30,
              text: '⭐',
              size: 14,
            });
          } else {
            if (plat.type === 'mushroom' && pal.vy > 2.5 && envState) {
              envState.platformPulses[plat.id] = 0.85;
            }
            if (pal.vy > 5) {
              playBounceSound(audioController, soundEnabled, false);
              pal.squash = 1.25;
              pal.stretch = 0.8;
            }
            pal.vy = 0;
          }
          break;
        }
      }

      // Hard floor safety clamp so dragging or fast deltas can never tunnel below FLOOR_Y
      if (pal.y + pal.radius >= FLOOR_Y) {
        pal.y = FLOOR_Y - pal.radius;
        if (pal.vy > 0) {
          pal.vy = 0;
        }
        grounded = true;
      }

      pal.isGrounded = grounded;

      if (pal.x - pal.radius < 20) {
        pal.x = 20 + pal.radius;
        pal.vx = Math.abs(pal.vx) * 0.7;
        pal.facing = 'right';
      } else if (pal.x + pal.radius > VIRTUAL_WIDTH - 20) {
        pal.x = VIRTUAL_WIDTH - 20 - pal.radius;
        pal.vx = -Math.abs(pal.vx) * 0.7;
        pal.facing = 'left';
      }

      pal.stateTimer -= dt;
      if (pal.stateTimer <= 0) {
        if (treat) {
          pal.state = 'chasing';
          pal.stateTimer = 120;
        } else if (ball) {
          pal.state = 'chasing';
          pal.stateTimer = 140;
        } else {
          const rand = Math.random();
          if (rand < 0.36) {
            pal.state = 'walking';
            pal.facing = Math.random() > 0.5 ? 'right' : 'left';
            pal.stateTimer = 60 + Math.floor(Math.random() * 90);
          } else if (rand < 0.6 && selectedPal === 'pip') {
            pal.state = 'sliding';
            pal.facing = Math.random() > 0.5 ? 'right' : 'left';
            pal.stateTimer = 50 + Math.floor(Math.random() * 50);
          } else if (rand < 0.78) {
            pal.state = 'idle';
            pal.stateTimer = 60 + Math.floor(Math.random() * 90);
          } else if (rand < 0.86) {
            pal.state = 'sleeping';
            pal.stateTimer = 110 + Math.floor(Math.random() * 70);
          } else if (pal.isGrounded) {
            pal.vy = -9 - Math.random() * 3;
            pal.vx = (pal.facing === 'right' ? 3 : -3) * (0.8 + Math.random() * 0.5);
            pal.state = 'jumping';
            pal.stateTimer = 60;
          }
        }
      }

      if (pal.state === 'sleeping' && Math.floor(tickCount) % 45 === 0 && !treat && !ball) {
        particles.push({
          x: pal.x + (pal.facing === 'right' ? 12 : -12),
          y: pal.y - pal.radius - 4,
          vx: 0.4,
          vy: -0.65,
          life: 0,
          maxLife: 58,
          text: 'z',
          size: 13,
        });
      }

      if (pal.state === 'walking') {
        const speed = selectedPal === 'pip' ? 1.6 : selectedPal === 'barnaby' ? 2.4 : 1.8;
        pal.vx = pal.facing === 'right' ? speed : -speed;
      } else if (pal.state === 'sliding') {
        const speed = 4.0;
        pal.vx = pal.facing === 'right' ? speed : -speed;
        if (pal.isGrounded && Math.floor(tickCount) % 4 === 0) {
          particles.push({
            x: pal.x - (pal.facing === 'right' ? 20 : -20),
            y: pal.y + 15,
            vx: (pal.facing === 'right' ? -1 : 1) * (1 + Math.random()),
            vy: -0.5,
            life: 0,
            maxLife: 20,
            color: 'rgba(255,255,255,0.45)',
            size: 4,
          });
        }
      } else if (pal.state === 'chasing') {
        const targetX = treat ? treat.x : ball ? ball.x : 400;
        const dx = targetX - pal.x;
        pal.facing = dx > 0 ? 'right' : 'left';
        const chaseSpeed = 3.2;
        pal.vx = dx > 10 ? chaseSpeed : dx < -10 ? -chaseSpeed : 0;

        if (treat && Math.hypot(pal.x - treat.x, pal.y - treat.y) < 35) {
          consumedTreat = true;
          playEatSound(audioController, soundEnabled);
          onEatTreat();
          onSetMood('Joyful');
          onBoostEnergy(15);
          pal.state = 'eating';
          pal.stateTimer = 50;

          for (let i = 0; i < 6; i++) {
            particles.push({
              x: pal.x + (Math.random() - 0.5) * 20,
              y: pal.y,
              vx: (Math.random() - 0.5) * 3,
              vy: -1 - Math.random() * 2,
              life: 0,
              maxLife: 35,
              text: '✨',
              size: 12,
            });
          }
        }

        if (ball && Math.hypot(pal.x - ball.x, pal.y - ball.y) < pal.radius + ball.radius + 6) {
          ball.vx = (pal.facing === 'right' ? 1 : -1) * (5 + Math.random() * 4);
          ball.vy = -6 - Math.random() * 3;
          playBounceSound(audioController, soundEnabled);
          pal.vy = -4;
        }
      }
    }

    const restoreBlend = Math.min(1, 0.12 * dt);
    pal.squash += (1 - pal.squash) * restoreBlend;
    pal.stretch += (1 - pal.stretch) * restoreBlend;
    pal.animTime += 0.08 * dt;

    if (ball) {
      ball.vy += GRAVITY * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.vx *= Math.pow(0.98, dt);

      for (const plat of platforms) {
        const isAbove = ball.y - ball.vy * dt <= plat.y;
        const withinX =
          ball.x + ball.radius >= plat.x && ball.x - ball.radius <= plat.x + plat.width;
        if (isAbove && ball.y + ball.radius >= plat.y && withinX && ball.vy >= 0) {
          ball.y = plat.y - ball.radius;
          if (plat.type === 'bouncy') {
            ball.vy = -13;
            playBounceSound(audioController, soundEnabled, true);
            if (envState) {
              envState.platformPulses[plat.id] = 0.85;
            }
          } else {
            ball.vy = -ball.vy * 0.75;
          }
          if (Math.abs(ball.vy) < 1) ball.vy = 0;
          break;
        }
      }

      if (ball.y + ball.radius > FLOOR_Y) {
        ball.y = FLOOR_Y - ball.radius;
        ball.vy = Math.abs(ball.vy) > 1 ? -Math.abs(ball.vy) * 0.75 : 0;
      }

      if (ball.x - ball.radius < 10) {
        ball.x = 10 + ball.radius;
        ball.vx = -ball.vx * 0.8;
      } else if (ball.x + ball.radius > VIRTUAL_WIDTH - 10) {
        ball.x = VIRTUAL_WIDTH - 10 - ball.radius;
        ball.vx = -ball.vx * 0.8;
      }
    }

    if (treat && !consumedTreat) {
      treat.vy += GRAVITY * 0.8 * dt;
      treat.x += treat.vx * dt;
      treat.y += treat.vy * dt;
      treat.vx *= Math.pow(0.95, dt);

      for (const plat of platforms) {
        if (
          treat.y + 12 >= plat.y &&
          treat.x >= plat.x &&
          treat.x <= plat.x + plat.width &&
          treat.vy >= 0
        ) {
          treat.y = plat.y - 12;
          treat.vy = 0;
          treat.vx = 0;
          break;
        }
      }

      if (treat.y + 12 > FLOOR_Y) {
        treat.y = FLOOR_Y - 12;
        treat.vy = 0;
        treat.vx = 0;
      }
    }
  }

  return { consumedTreat };
}

export {
  renderBall,
  renderEnvironmentBackground,
  renderPal,
  renderParticles,
  renderPlatforms,
  renderTreat,
} from './palsRenderer';
