import {
  CompiledAnimations,
  CompiledFrame,
  CompiledLayer,
  compilePetAnimations,
  compileSingleFrame,
} from '../pets/spriteHelper';
import { AnimationState, ParticleStyle, PetDefinition } from '../pets/types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  style: ParticleStyle;
}

export interface RenderParams {
  animState: AnimationState;
  facing: 1 | -1;
  squashX: number;
  squashY: number;
  tiltRad: number;
  altitude: number;
  petSizePx: number;
  footX: number;
  footY: number;
  timeSec: number;
  dt: number;
}

const MAX_PARTICLES = 28;
const BAKE_PAD = 6;
const BAKE_SCALE = 2; // 2x crisp integer canvas per grid pixel for sub-pixel 2.5D steps & rim highlights

const ANIMATION_CACHE = new WeakMap<PetDefinition, CompiledAnimations>();
const FRAME_SPRITE_CACHE = new WeakMap<
  CompiledFrame,
  { pos?: HTMLCanvasElement; neg?: HTMLCanvasElement }
>();
const STATIC_PREVIEW_CACHE = new Map<string, HTMLCanvasElement>();

function paintLayerToOffscreen(
  ctx: CanvasRenderingContext2D,
  layer: CompiledLayer,
  gridSize: number,
  facing: 1 | -1,
): void {
  const s = BAKE_SCALE;
  const parallaxShift = layer.parallax * facing;
  const ox = BAKE_PAD + layer.offsetX * facing + parallaxShift;
  const oy = BAKE_PAD + layer.offsetY;

  ctx.globalAlpha = layer.opacity;

  if (layer.depth > 0) {
    for (let step = layer.depth; step >= 1; step--) {
      const dxStep = -facing * step * 0.65;
      const dyStep = -step * 0.35;
      for (let i = 0; i < layer.pixels.length; i++) {
        const px = layer.pixels[i];
        const gx = facing === 1 ? px.x : gridSize - 1 - px.x;
        const rx = Math.round((gx + ox + dxStep) * s);
        const ry = Math.round((px.y + oy + dyStep) * s);
        ctx.fillStyle = px.darkColor;
        ctx.fillRect(rx, ry, s, s);
      }
    }
  }

  for (let i = 0; i < layer.pixels.length; i++) {
    const px = layer.pixels[i];
    const gx = facing === 1 ? px.x : gridSize - 1 - px.x;
    const rx = Math.round((gx + ox) * s);
    const ry = Math.round((px.y + oy) * s);
    ctx.fillStyle = px.color;
    ctx.fillRect(rx, ry, s, s);

    if (layer.rimLight && px.isTopEdge) {
      ctx.fillStyle = px.rimColor;
      ctx.fillRect(rx, ry, s, Math.max(1, Math.round(s * 0.45)));
    }
  }

  ctx.globalAlpha = 1;
}

function getBakedFrameCanvas(
  frame: CompiledFrame,
  gridSize: number,
  facing: 1 | -1,
): HTMLCanvasElement {
  let pair = FRAME_SPRITE_CACHE.get(frame);
  if (!pair) {
    pair = {};
    FRAME_SPRITE_CACHE.set(frame, pair);
  }
  const existing = facing === 1 ? pair.pos : pair.neg;
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  const dim = (gridSize + BAKE_PAD * 2) * BAKE_SCALE;
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < frame.layers.length; i++) {
      paintLayerToOffscreen(ctx, frame.layers[i], gridSize, facing);
    }
  }

  if (facing === 1) {
    pair.pos = canvas;
  } else {
    pair.neg = canvas;
  }
  return canvas;
}

export class Pixel25DRenderer {
  private pet: PetDefinition | null = null;
  private compiled: CompiledAnimations | null = null;

  private animState: AnimationState = 'idle';
  private frameIndex = 0;
  private frameTimerMs = 0;
  private particleAccum = 0;

  // Slime inner core spring lag
  private coreLagX = 0;
  private coreLagY = 0;
  private prevFootX = 0;
  private prevFootY = 0;

  private readonly particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    maxLife: 1,
    size: 3,
    color: '#ffffff',
    style: 'spark',
  }));

  public setPet(pet: PetDefinition): void {
    if (this.pet?.id === pet.id) return;
    this.pet = pet;
    let cached = ANIMATION_CACHE.get(pet);
    if (!cached) {
      cached = compilePetAnimations(pet);
      ANIMATION_CACHE.set(pet, cached);
    }
    this.compiled = cached;
    this.frameIndex = 0;
    this.frameTimerMs = 0;
    this.particleAccum = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles[i].active = false;
    }
  }

  public spawnBurst(
    cx: number,
    cy: number,
    style: ParticleStyle,
    colors: readonly string[],
    count: number,
  ): void {
    let spawned = 0;
    for (let i = 0; i < MAX_PARTICLES && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      p.active = true;
      p.x = cx + (Math.random() - 0.5) * 20;
      p.y = cy + (Math.random() - 0.5) * 10;
      p.vx = (Math.random() - 0.5) * 38;
      p.vy =
        style === 'jet'
          ? 48 + Math.random() * 35
          : style === 'steam'
            ? -(16 + Math.random() * 20)
            : -(22 + Math.random() * 34);
      p.life = 0;
      p.maxLife = style === 'zzz' || style === 'steam' ? 1.55 : 0.75 + Math.random() * 0.45;
      p.size = style === 'zzz' ? 4 : 3;
      p.color = colors[spawned % colors.length] ?? '#ffffff';
      p.style = style;
      spawned++;
    }
  }

  private maybeEmitAmbientParticles(
    pet: PetDefinition,
    params: RenderParams,
    pxSize: number,
  ): void {
    const dt = params.dt;
    if (params.animState === 'sleep') {
      this.particleAccum += dt * 0.9;
      if (this.particleAccum >= 1) {
        this.particleAccum -= 1;
        this.spawnBurst(
          params.footX + params.facing * pxSize * 6,
          params.footY - params.petSizePx * 0.85,
          'zzz',
          ['#e2e8f0', '#94a3b8'],
          1,
        );
      }
      return;
    }

    if (
      pet.proceduralAccent === 'bytebot' &&
      (params.animState === 'grabbed' || params.animState === 'happy' || params.altitude > 6)
    ) {
      this.particleAccum += dt * 12;
      while (this.particleAccum >= 1) {
        this.particleAccum -= 1;
        this.spawnBurst(
          params.footX,
          params.footY - pxSize * 2,
          'jet',
          ['#38bdf8', '#22d3ee', '#fb923c'],
          1,
        );
      }
      return;
    }

    const profile = pet.particleProfile;
    if (!profile) return;

    const rate =
      params.animState === 'happy' || params.animState === 'interact'
        ? profile.idleRate * 1.8
        : params.animState === 'focus'
          ? profile.idleRate * 0.85
          : profile.idleRate * 0.55;

    this.particleAccum += dt * rate;
    while (this.particleAccum >= 1) {
      this.particleAccum -= 1;
      this.spawnBurst(
        params.footX,
        params.footY - params.petSizePx * 0.72,
        profile.style,
        profile.colors,
        1,
      );
    }
  }

  private stepAndDrawParticles(ctx: CanvasRenderingContext2D, dt: number, pxSize: number): void {
    const stepPx = Math.max(2, Math.round(pxSize));
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.style === 'zzz' || p.style === 'steam') {
        p.x += Math.sin(p.life * 4) * 12 * dt;
      }

      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = p.style === 'steam' ? alpha * 0.55 : alpha;
      ctx.fillStyle = p.color;

      const rx = Math.round(p.x);
      const ry = Math.round(p.y);

      if (p.style === 'zzz') {
        ctx.fillRect(rx, ry, stepPx * 3, stepPx);
        ctx.fillRect(rx + stepPx, ry + stepPx, stepPx, stepPx);
        ctx.fillRect(rx, ry + stepPx * 2, stepPx * 3, stepPx);
      } else if (p.style === 'heart') {
        const u = Math.max(1, Math.round(stepPx * 0.75));
        ctx.fillRect(rx, ry, u, u);
        ctx.fillRect(rx + u * 2, ry, u, u);
        ctx.fillRect(rx, ry + u, u * 3, u);
        ctx.fillRect(rx + u, ry + u * 2, u, u);
      } else if (p.style === 'star') {
        const u = Math.max(1, Math.round(stepPx * 0.75));
        ctx.fillRect(rx + u, ry, u, u * 3);
        ctx.fillRect(rx, ry + u, u * 3, u);
      } else if (p.style === 'ball') {
        const u = Math.max(2, Math.round(stepPx * 1.1));
        ctx.fillRect(rx, ry, u * 2, u * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx + Math.round(u * 0.5), ry + Math.round(u * 0.5), u, u);
      } else {
        const s = Math.max(2, Math.round(p.size * (pxSize / 3)));
        ctx.fillRect(rx, ry, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawGroundShadow(
    ctx: CanvasRenderingContext2D,
    params: RenderParams,
    pxSize: number,
  ): void {
    const altFactor = Math.max(0.28, 1 - params.altitude / 420);
    const halfW = Math.round(params.petSizePx * 0.34 * altFactor * params.squashX);
    const halfH = Math.max(2, Math.round(pxSize * 1.4 * altFactor));
    const cx = Math.round(params.footX);
    const cy = Math.round(params.footY + pxSize * 0.6);

    ctx.fillStyle = 'rgba(2, 6, 23, 1)';
    ctx.globalAlpha = 0.36 * altFactor;
    ctx.fillRect(cx - Math.round(halfW * 0.72), cy - halfH, Math.round(halfW * 1.44), halfH * 2);
    ctx.fillRect(cx - halfW, cy - Math.round(halfH * 0.6), halfW * 2, Math.max(2, Math.round(halfH * 1.2)));
    ctx.globalAlpha = 1;
  }

  private drawProceduralAccents(
    ctx: CanvasRenderingContext2D,
    pet: PetDefinition,
    params: RenderParams,
    pxSize: number,
    bobY: number,
  ): void {
    const half = pet.gridSize * 0.5;
    const f = params.facing;
    const rw = Math.ceil(pxSize);

    if (pet.proceduralAccent === 'bytebot') {
      const pulse = 0.5 + 0.5 * Math.sin(params.timeSec * 5.2);
      const gx = f === 1 ? 15 : 16;
      const rx = Math.round((gx - half) * pxSize);
      const ry = Math.round((2 - pet.gridSize + bobY) * pxSize);
      ctx.globalAlpha = 0.35 + pulse * 0.65;
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(rx - Math.round(pxSize * 0.4), ry - Math.round(pxSize * 0.4), rw * 2, rw);
      ctx.globalAlpha = 1;
    } else if (pet.proceduralAccent === 'kuroneko') {
      const baseTailX = f === 1 ? 7 : 24;
      const baseTailY = 25 + bobY;
      const speed = params.animState === 'happy' || params.animState === 'pounce' ? 10 : 3.5;

      for (let seg = 0; seg < 6; seg++) {
        const wave = Math.sin(params.timeSec * speed - seg * 0.65) * (0.7 + seg * 0.22);
        const sx = baseTailX - f * seg;
        const sy = baseTailY - seg * 1.1 + wave;
        const rx = Math.round((sx - half) * pxSize);
        const ry = Math.round((sy - pet.gridSize) * pxSize);

        ctx.fillStyle = '#09090b';
        ctx.fillRect(rx - f * Math.round(pxSize * 0.7), ry - Math.round(pxSize * 0.4), rw, rw);
        ctx.fillStyle = seg === 5 ? '#3f3f46' : '#18181b';
        ctx.fillRect(rx, ry, rw, rw);
      }
    } else if (pet.proceduralAccent === 'emberslime') {
      const lagX = Math.max(-2.2, Math.min(2.2, this.coreLagX));
      const lagY = Math.max(-2.2, Math.min(2.2, this.coreLagY));
      const pulse = Math.sin(params.timeSec * 4.5) * 0.35;
      const cx = Math.round((-2 + lagX) * pxSize);
      const cy = Math.round((-13 + bobY + lagY + pulse) * pxSize);

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx, cy, rw * 4, rw * 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx + rw, cy + rw, rw * 2, rw);
      ctx.globalAlpha = 1;
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    params: RenderParams,
  ): void {
    const pet = this.pet;
    const compiled = this.compiled;
    if (!pet || !compiled) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    if (this.animState !== params.animState) {
      this.animState = params.animState;
      this.frameIndex = 0;
      this.frameTimerMs = 0;
    }

    const frames = compiled[this.animState];
    if (!frames || frames.length === 0) return;

    this.frameTimerMs += params.dt * 1000;
    let currentFrame: CompiledFrame = frames[this.frameIndex % frames.length];
    if (this.frameTimerMs >= currentFrame.durationMs) {
      this.frameTimerMs %= currentFrame.durationMs;
      this.frameIndex = (this.frameIndex + 1) % frames.length;
      currentFrame = frames[this.frameIndex];
    }

    const dxFoot = params.footX - this.prevFootX;
    const dyFoot = params.footY - this.prevFootY;
    this.prevFootX = params.footX;
    this.prevFootY = params.footY;
    this.coreLagX += (-dxFoot * 0.12 - this.coreLagX) * Math.min(1, params.dt * 9);
    this.coreLagY += (-dyFoot * 0.12 - this.coreLagY) * Math.min(1, params.dt * 9);

    const pxSize = params.petSizePx / pet.gridSize;

    // Layer 0: Ground Shadow
    this.drawGroundShadow(ctx, params, pxSize);

    const breathBob =
      params.animState === 'idle' || params.animState === 'focus'
        ? Math.sin(params.timeSec * 2.8) * 0.3
        : 0;
    const totalBobY = currentFrame.bobY + breathBob;

    const totalScaleX = params.squashX * currentFrame.scaleX;
    const totalScaleY = params.squashY * currentFrame.scaleY;

    ctx.save();
    ctx.translate(Math.round(params.footX), Math.round(params.footY));
    if (Math.abs(params.tiltRad) > 0.004) {
      ctx.rotate(params.tiltRad);
    }
    ctx.scale(totalScaleX, totalScaleY);

    if (pet.proceduralAccent === 'kuroneko' || pet.proceduralAccent === 'emberslime') {
      this.drawProceduralAccents(ctx, pet, params, pxSize, totalBobY);
    }

    // Single drawImage call from offscreen 2.5D sprite cache
    const baked = getBakedFrameCanvas(currentFrame, pet.gridSize, params.facing);
    const totalSpan = (pet.gridSize + BAKE_PAD * 2) * pxSize;
    const drawX = Math.round((-pet.gridSize * 0.5 - BAKE_PAD) * pxSize);
    const drawY = Math.round((-pet.gridSize - BAKE_PAD + totalBobY) * pxSize);
    ctx.drawImage(baked, drawX, drawY, Math.round(totalSpan), Math.round(totalSpan));

    if (pet.proceduralAccent === 'bytebot') {
      this.drawProceduralAccents(ctx, pet, params, pxSize, totalBobY);
    }

    ctx.restore();

    this.maybeEmitAmbientParticles(pet, params, pxSize);
    this.stepAndDrawParticles(ctx, params.dt, pxSize);
  }
}

export function renderPetStaticPreview(
  ctx: CanvasRenderingContext2D,
  pet: PetDefinition,
  canvasWidth: number,
  canvasHeight: number,
  petSizePx: number,
): void {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  let baked = STATIC_PREVIEW_CACHE.get(pet.id);
  if (!baked) {
    const single = compileSingleFrame(pet, pet.animations.idle[0]);
    baked = getBakedFrameCanvas(single, pet.gridSize, 1);
    STATIC_PREVIEW_CACHE.set(pet.id, baked);
  }

  const pxSize = petSizePx / pet.gridSize;
  const footX = Math.round(canvasWidth * 0.5);
  const footY = Math.round(canvasHeight * 0.88);
  const halfW = Math.round(petSizePx * 0.34);
  const halfH = Math.max(2, Math.round(pxSize * 1.2));

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
  ctx.fillRect(footX - halfW, footY - halfH, halfW * 2, halfH * 2);

  // Inner molten core preview for EmberSlime
  if (pet.proceduralAccent === 'emberslime') {
    const rw = Math.ceil(pxSize);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(footX - rw * 2, footY - Math.round(13 * pxSize), rw * 4, rw * 3);
  }

  const totalSpan = Math.round((pet.gridSize + BAKE_PAD * 2) * pxSize);
  const drawX = Math.round(footX + (-pet.gridSize * 0.5 - BAKE_PAD) * pxSize);
  const drawY = Math.round(footY + (-pet.gridSize - BAKE_PAD) * pxSize);
  ctx.drawImage(baked, drawX, drawY, totalSpan, totalSpan);
}
