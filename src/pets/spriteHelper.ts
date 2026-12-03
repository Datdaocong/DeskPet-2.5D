import {
  AnimationFrameSpec,
  AnimationState,
  PetDefinition,
  PixelLayerSpec,
} from './types';

export interface CompiledPixel {
  x: number;
  y: number;
  color: string;
  darkColor: string;
  rimColor: string;
  isTopEdge: boolean;
}

export interface CompiledLayer {
  pixels: readonly CompiledPixel[];
  depth: number;
  parallax: number;
  opacity: number;
  rimLight: boolean;
  offsetX: number;
  offsetY: number;
}

export interface CompiledFrame {
  durationMs: number;
  layers: readonly CompiledLayer[];
  bobY: number;
  scaleX: number;
  scaleY: number;
}

export type CompiledAnimations = Record<AnimationState, readonly CompiledFrame[]>;

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseColor(css: string): [number, number, number, number] | null {
  const trimmed = css.trim();
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        1,
      ];
    }
    if (hex.length === 8) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        parseInt(hex.slice(6, 8), 16) / 255,
      ];
    }
  }

  const rgbaMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (rgbaMatch) {
    return [
      Number(rgbaMatch[1]),
      Number(rgbaMatch[2]),
      Number(rgbaMatch[3]),
      rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    ];
  }

  return null;
}

function formatColor(r: number, g: number, b: number, a: number): string {
  if (a >= 0.999) {
    return `rgb(${clampByte(r)}, ${clampByte(g)}, ${clampByte(b)})`;
  }
  return `rgba(${clampByte(r)}, ${clampByte(g)}, ${clampByte(b)}, ${Number(a.toFixed(3))})`;
}

export function shadeColor(css: string, factor: number): string {
  const parsed = parseColor(css);
  if (!parsed) return css;
  const [r, g, b, a] = parsed;
  if (factor < 1) {
    return formatColor(r * factor, g * factor, b * factor, a);
  }
  const t = Math.min(1, factor - 1);
  return formatColor(
    r + (255 - r) * t,
    g + (255 - g) * t,
    b + (255 - b) * t,
    a,
  );
}

function isOpaqueCell(ch: string | undefined, palette: Readonly<Record<string, string>>): boolean {
  if (!ch || ch === '.' || ch === ' ') return false;
  return ch in palette;
}

function buildPaletteLookups(pet: PetDefinition): {
  darkPalette: Record<string, string>;
  rimPalette: Record<string, string>;
} {
  const darkPalette: Record<string, string> = {};
  const rimPalette: Record<string, string> = {};
  for (const [key, value] of Object.entries(pet.palette)) {
    darkPalette[key] = pet.depthPaletteOverrides?.[key] ?? shadeColor(value, 0.72);
    rimPalette[key] = pet.rimPaletteOverrides?.[key] ?? shadeColor(value, 1.32);
  }
  return { darkPalette, rimPalette };
}

export function compileLayer(
  spec: PixelLayerSpec,
  pet: PetDefinition,
  darkPalette: Readonly<Record<string, string>>,
  rimPalette: Readonly<Record<string, string>>,
): CompiledLayer {
  const size = pet.gridSize;
  const pixels: CompiledPixel[] = [];

  for (let y = 0; y < size; y++) {
    const row = spec.grid[y] ?? '';
    const prevRow = y > 0 ? (spec.grid[y - 1] ?? '') : '';
    for (let x = 0; x < size; x++) {
      const ch = row[x];
      if (!isOpaqueCell(ch, pet.palette)) continue;
      const color = pet.palette[ch];
      const aboveCh = prevRow[x];
      const isTopEdge = !isOpaqueCell(aboveCh, pet.palette);

      pixels.push({
        x,
        y,
        color,
        darkColor: darkPalette[ch] ?? color,
        rimColor: rimPalette[ch] ?? color,
        isTopEdge,
      });
    }
  }

  return {
    pixels,
    depth: spec.depth ?? 0,
    parallax: spec.parallax ?? 0,
    opacity: spec.opacity ?? 1,
    rimLight: spec.rimLight ?? false,
    offsetX: spec.offsetX ?? 0,
    offsetY: spec.offsetY ?? 0,
  };
}

export function compileSingleFrame(
  pet: PetDefinition,
  frame: AnimationFrameSpec,
): CompiledFrame {
  const { darkPalette, rimPalette } = buildPaletteLookups(pet);
  return {
    durationMs: frame.durationMs,
    bobY: frame.bobY ?? 0,
    scaleX: frame.scaleX ?? 1,
    scaleY: frame.scaleY ?? 1,
    layers: frame.layers.map((layer) => compileLayer(layer, pet, darkPalette, rimPalette)),
  };
}

export function compilePetAnimations(pet: PetDefinition): CompiledAnimations {
  const { darkPalette, rimPalette } = buildPaletteLookups(pet);

  const compileFrames = (rawFrames: readonly AnimationFrameSpec[]): readonly CompiledFrame[] =>
    rawFrames.map((frame) => ({
      durationMs: frame.durationMs,
      bobY: frame.bobY ?? 0,
      scaleX: frame.scaleX ?? 1,
      scaleY: frame.scaleY ?? 1,
      layers: frame.layers.map((layer) => compileLayer(layer, pet, darkPalette, rimPalette)),
    }));

  const idleCompiled = compileFrames(pet.animations.idle);
  const happyCompiled = compileFrames(pet.animations.happy);

  return {
    idle: idleCompiled,
    focus: pet.animations.focus ? compileFrames(pet.animations.focus) : idleCompiled,
    walk: compileFrames(pet.animations.walk),
    grabbed: compileFrames(pet.animations.grabbed),
    happy: happyCompiled,
    sleep: compileFrames(pet.animations.sleep),
    pounce: compileFrames(pet.animations.pounce),
    interact: pet.animations.interact ? compileFrames(pet.animations.interact) : happyCompiled,
  };
}
