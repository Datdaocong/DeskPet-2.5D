import { createGrid, PixelGridBuilder } from '../pixelBuilder';
import {
  AnimationFrameSpec,
  ParticleProfile,
  PetAnimations,
  PetDefinition,
  PetThemeId,
  PixelLayerSpec,
} from '../types';

export type EyeMood = 'normal' | 'blink' | 'happy' | 'grabbed' | 'sleep' | 'focus';

export function buildChibiFace(mood: EyeMood, blush = true): string[] {
  return createGrid((g) => {
    switch (mood) {
      case 'normal': {
        g.rect(11, 13, 2, 3, 'E');
        g.rect(19, 13, 2, 3, 'E');
        g.set(11, 13, 'W');
        g.set(19, 13, 'W');
        if (blush) {
          g.rect(9, 16, 2, 1, 'R');
          g.rect(21, 16, 2, 1, 'R');
        }
        g.rect(15, 16, 2, 1, 'E');
        break;
      }
      case 'focus': {
        g.rect(11, 13, 2, 2, 'E');
        g.rect(19, 13, 2, 2, 'E');
        g.set(12, 13, 'W');
        g.set(20, 13, 'W');
        g.rect(14, 16, 4, 1, 'E');
        break;
      }
      case 'blink':
      case 'sleep': {
        g.rect(11, 14, 3, 1, 'E');
        g.rect(18, 14, 3, 1, 'E');
        g.rect(15, 16, 2, 1, 'E');
        break;
      }
      case 'happy': {
        g.set(11, 14, 'E');
        g.set(12, 13, 'E');
        g.set(13, 14, 'E');
        g.set(18, 14, 'E');
        g.set(19, 13, 'E');
        g.set(20, 14, 'E');
        if (blush) {
          g.rect(9, 16, 2, 1, 'R');
          g.rect(21, 16, 2, 1, 'R');
        }
        g.rect(14, 16, 4, 1, 'E');
        g.rect(15, 17, 2, 1, 'R');
        break;
      }
      case 'grabbed': {
        g.set(11, 13, 'E');
        g.set(13, 13, 'E');
        g.set(12, 14, 'E');
        g.set(11, 15, 'E');
        g.set(13, 15, 'E');
        g.set(18, 13, 'E');
        g.set(20, 13, 'E');
        g.set(19, 14, 'E');
        g.set(18, 15, 'E');
        g.set(20, 15, 'E');
        g.rect(15, 16, 2, 2, 'E');
        break;
      }
    }
  });
}

export function drawBaseChibiBody(
  g: PixelGridBuilder,
  opts?: {
    headColor?: string;
    torsoColor?: string;
    accentColor?: string;
    pantsColor?: string;
    shoeColor?: string;
    pose?: 'stand' | 'walkA' | 'walkB' | 'grab' | 'sit';
  },
): void {
  const head = opts?.headColor ?? 'F';
  const torso = opts?.torsoColor ?? 'C';
  const accent = opts?.accentColor ?? 'A';
  const pants = opts?.pantsColor ?? 'P';
  const shoe = opts?.shoeColor ?? 'D';
  const pose = opts?.pose ?? 'stand';

  // Head
  g.roundedRect(9, 8, 14, 11, head);
  // Torso
  g.roundedRect(10, 19, 12, 7, torso);
  g.rect(13, 19, 6, 2, accent);

  if (pose === 'stand') {
    // Arms
    g.rect(8, 20, 2, 5, torso);
    g.rect(22, 20, 2, 5, torso);
    g.rect(8, 24, 2, 2, head);
    g.rect(22, 24, 2, 2, head);
    // Legs
    g.rect(11, 26, 4, 3, pants);
    g.rect(17, 26, 4, 3, pants);
    g.rect(10, 29, 5, 2, shoe);
    g.rect(17, 29, 5, 2, shoe);
  } else if (pose === 'walkA') {
    g.rect(7, 20, 3, 4, torso);
    g.rect(22, 19, 3, 4, torso);
    g.rect(9, 26, 4, 3, pants);
    g.rect(18, 26, 4, 2, pants);
    g.rect(8, 29, 5, 2, shoe);
    g.rect(19, 28, 4, 2, shoe);
  } else if (pose === 'walkB') {
    g.rect(8, 19, 2, 4, torso);
    g.rect(22, 20, 3, 4, torso);
    g.rect(11, 26, 4, 2, pants);
    g.rect(17, 26, 4, 3, pants);
    g.rect(11, 28, 4, 2, shoe);
    g.rect(17, 29, 5, 2, shoe);
  } else if (pose === 'grab') {
    g.rect(6, 17, 3, 3, torso);
    g.rect(23, 17, 3, 3, torso);
    g.rect(6, 16, 2, 2, head);
    g.rect(24, 16, 2, 2, head);
    g.rect(10, 26, 3, 4, pants);
    g.rect(19, 26, 3, 4, pants);
    g.rect(9, 29, 4, 2, shoe);
    g.rect(19, 29, 4, 2, shoe);
  } else if (pose === 'sit') {
    g.rect(8, 21, 2, 4, torso);
    g.rect(22, 21, 2, 4, torso);
    g.rect(9, 26, 6, 3, pants);
    g.rect(17, 26, 6, 3, pants);
    g.rect(8, 28, 4, 2, shoe);
    g.rect(20, 28, 4, 2, shoe);
  }
}

export function buildStandardAnimations(opts: {
  standBody: string[];
  focusBody?: string[];
  walkABody: string[];
  walkBBody: string[];
  grabBody: string[];
  sleepBody: string[];
  propNormal?: string[];
  propFocus?: string[];
  propSleep?: string[];
  faceNormal?: string[];
  faceFocus?: string[];
  faceBlink?: string[];
  faceHappy?: string[];
  faceGrabbed?: string[];
  faceSleep?: string[];
  bodyDepth?: number;
  propDepth?: number;
}): PetAnimations {
  const fNorm = opts.faceNormal ?? buildChibiFace('normal');
  const fFocus = opts.faceFocus ?? buildChibiFace('focus');
  const fBlink = opts.faceBlink ?? buildChibiFace('blink');
  const fHappy = opts.faceHappy ?? buildChibiFace('happy');
  const fGrab = opts.faceGrabbed ?? buildChibiFace('grabbed');
  const fSleep = opts.faceSleep ?? buildChibiFace('sleep');

  const bodyDepth = opts.bodyDepth ?? 3;
  const propDepth = opts.propDepth ?? 2;

  const layers = (
    body: string[],
    face: string[],
    prop?: string[],
  ): PixelLayerSpec[] => {
    const out: PixelLayerSpec[] = [
      { grid: body, depth: bodyDepth, rimLight: true },
      { grid: face, depth: 0, parallax: 0.45, rimLight: false },
    ];
    if (prop) {
      out.push({ grid: prop, depth: propDepth, parallax: 0.55, rimLight: true });
    }
    return out;
  };

  const makeSingle = (
    durationMs: number,
    body: string[],
    face: string[],
    prop?: string[],
    bobY = 0,
    scaleX = 1,
    scaleY = 1,
  ): AnimationFrameSpec => ({
    durationMs,
    layers: layers(body, face, prop),
    bobY,
    scaleX,
    scaleY,
  });

  const fBody = opts.focusBody ?? opts.standBody;
  const pNorm = opts.propNormal;
  const pFocus = opts.propFocus ?? pNorm;
  const pSleep = opts.propSleep ?? pNorm;

  return {
    idle: [
      makeSingle(1100, opts.standBody, fNorm, pNorm, 0),
      makeSingle(170, opts.standBody, fBlink, pNorm, 0.15),
      makeSingle(950, opts.standBody, fNorm, pNorm, 0),
    ],
    focus: [
      makeSingle(520, fBody, fFocus, pFocus, 0, 1.01, 0.99),
      makeSingle(520, fBody, fFocus, pFocus, -0.25, 0.99, 1.01),
    ],
    walk: [
      makeSingle(170, opts.walkABody, fNorm, pNorm, -0.4, 0.98, 1.03),
      makeSingle(170, opts.walkBBody, fNorm, pNorm, 0.25, 1.03, 0.97),
    ],
    grabbed: [
      makeSingle(140, opts.grabBody, fGrab, pNorm, -0.4, 0.94, 1.07),
      makeSingle(140, opts.standBody, fGrab, pNorm, 0.3, 1.01, 0.99),
    ],
    happy: [
      makeSingle(170, opts.walkABody, fHappy, pFocus, -1.0, 0.96, 1.06),
      makeSingle(170, opts.standBody, fHappy, pFocus, 0.2, 1.05, 0.95),
    ],
    sleep: [
      makeSingle(950, opts.sleepBody, fSleep, pSleep, 0.4, 1.03, 0.96),
      makeSingle(950, opts.sleepBody, fSleep, pSleep, 0.7, 1.04, 0.94),
    ],
    pounce: [
      makeSingle(180, opts.walkABody, fHappy, pFocus, -1.2, 1.06, 0.94),
    ],
    interact: [
      makeSingle(220, opts.standBody, fHappy, pFocus, -0.5, 1.04, 0.96),
      makeSingle(220, opts.standBody, fNorm, pNorm, 0, 0.98, 1.02),
    ],
  };
}

export function createThemedPet(opts: {
  id: string;
  name: string;
  subtitle: string;
  theme: PetThemeId;
  badgeColor: string;
  palette: Readonly<Record<string, string>>;
  animations: PetAnimations;
  activityNames: readonly [string, string, string];
  particleProfile?: ParticleProfile;
  voiceLines: readonly string[];
  pokeLines?: readonly string[];
  patrolSpeed?: number;
}): PetDefinition {
  return {
    id: opts.id,
    name: opts.name,
    subtitle: opts.subtitle,
    theme: opts.theme,
    badgeColor: opts.badgeColor,
    gridSize: 32,
    palette: opts.palette,
    animations: opts.animations,
    activityNames: opts.activityNames,
    particleProfile: opts.particleProfile,
    idleBehaviors: {
      canPatrol: false,
      patrolSpeed: opts.patrolSpeed ?? 44,
      sleepAfterSec: 320,
      cycleMinSec: 300,
      cycleMaxSec: 420,
    },
    voiceLines: opts.voiceLines,
    pokeLines: opts.pokeLines,
    proceduralAccent: 'none',
  };
}
