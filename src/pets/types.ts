export type AnimationState =
  | 'idle'
  | 'walk'
  | 'grabbed'
  | 'happy'
  | 'sleep'
  | 'pounce';

export type PetProceduralAccent = 'bytebot' | 'kuroneko' | 'emberslime' | 'none';

export type ParticleStyle = 'spark' | 'jet' | 'note' | 'zzz' | 'droplet';

export interface PixelLayerSpec {
  /** Pixel matrix of length gridSize, each row length gridSize; '.' or ' ' is transparent */
  grid: readonly string[];
  /** 2.5D Z-extrusion steps behind this layer (0 = flat, 1..4 = volumetric 2.5D thickness) */
  depth?: number;
  /** Horizontal parallax shift in pixel units when facing left/right */
  parallax?: number;
  /** Layer alpha 0..1 (e.g. 0.78 for translucent slime shell) */
  opacity?: number;
  /** Whether to apply automatic top-edge rim highlight */
  rimLight?: boolean;
  /** Optional micro-offset in grid pixels */
  offsetX?: number;
  offsetY?: number;
}

export interface AnimationFrameSpec {
  durationMs: number;
  layers: readonly PixelLayerSpec[];
  /** Vertical bob offset in grid units */
  bobY?: number;
  /** Frame-level squash & stretch multipliers */
  scaleX?: number;
  scaleY?: number;
}

export interface IdleBehaviorConfig {
  canPatrol: boolean;
  /** Horizontal patrol speed in logical px/s */
  patrolSpeed: number;
  /** If true, pet hops rhythmically while patrolling (e.g. EmberSlime) */
  hopPatrol?: boolean;
  /** Seconds without interaction before falling asleep */
  sleepAfterSec: number;
  /** Optional: seconds cursor must stay still near pet before pouncing (e.g. KuroNeko) */
  pounceCursorAfterSec?: number;
  /** Optional: detection radius in logical px for cursor pounce */
  pounceRadiusPx?: number;
}

export interface ParticleProfile {
  colors: readonly string[];
  style: ParticleStyle;
  /** Average particles spawned per second during active/idle */
  idleRate: number;
}

export interface PetDefinition {
  id: string;
  name: string;
  subtitle: string;
  badgeColor: string;
  gridSize: number;
  palette: Readonly<Record<string, string>>;
  depthPaletteOverrides?: Readonly<Record<string, string>>;
  rimPaletteOverrides?: Readonly<Record<string, string>>;
  animations: Readonly<Record<AnimationState, readonly AnimationFrameSpec[]>>;
  idleBehaviors: IdleBehaviorConfig;
  particleProfile?: ParticleProfile;
  voiceLines: readonly string[];
  pokeLines?: readonly string[];
  pounceLines?: readonly string[];
  proceduralAccent?: PetProceduralAccent;
}
