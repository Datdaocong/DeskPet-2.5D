import { AnimationState, ParticleStyle, PetDefinition } from '../pets/types';
import { PhysicsEngine } from './PhysicsEngine';
import { SoundSynth } from './SoundSynth';

export type BehaviorMode =
  | 'idle'
  | 'focus'
  | 'sleep'
  | 'grabbed'
  | 'falling'
  | 'happy'
  | 'pounce'
  | 'interact';

export interface MachineTickOutput {
  mode: BehaviorMode;
  animState: AnimationState;
  patrolVx: number;
  targetFps: number;
  speechText: string | null;
  burstRequest: {
    style: ParticleStyle;
    colors: readonly string[];
    count: number;
  } | null;
}

type CalmActivity = 'idle' | 'focus' | 'sleep';
const CALM_ORDER: readonly CalmActivity[] = ['idle', 'focus', 'sleep'];

export class PetStateMachine {
  public mode: BehaviorMode = 'idle';
  private calmIndex = 0;
  private modeElapsedSec = 0;
  private modeDurationSec = 340; // 5-7 min calm cycle

  // Buddy interaction state
  private interactDir: 1 | -1 = 1;
  private interactShouldApproach = false;
  private interactTargetX = 0;
  private pendingSpeechText: string | null = null;
  private pendingSpeechDelaySec = 0;
  private pendingBurst: {
    style: ParticleStyle;
    colors: readonly string[];
    count: number;
  } | null = null;

  // Cursor stillness tracker for pounce-capable pets (e.g. KuroNeko)
  private lastCursorX = 0;
  private lastCursorY = 0;
  private cursorStillSec = 0;
  private pounceCooldownSec = 0;

  private speechTimerSec = 0;
  private currentSpeech: string | null = null;
  private lineIndex = 0;

  private pickLine(lines: readonly string[]): string {
    if (lines.length === 0) return '...';
    const idx = this.lineIndex % lines.length;
    this.lineIndex++;
    return lines[idx];
  }

  private rollCalmDuration(pet: PetDefinition): number {
    const min = pet.idleBehaviors.cycleMinSec ?? 300; // 5 minutes
    const max = pet.idleBehaviors.cycleMaxSec ?? 420; // 7 minutes
    return min + Math.random() * Math.max(10, max - min);
  }

  public showSpeech(text: string, durationSec = 2.8): void {
    this.currentSpeech = text;
    this.speechTimerSec = durationSec;
  }

  public resetForPet(pet: PetDefinition): void {
    this.calmIndex = 0;
    this.mode = 'idle';
    this.modeElapsedSec = 0;
    this.modeDurationSec = this.rollCalmDuration(pet);
    this.cursorStillSec = 0;
    this.pounceCooldownSec = 4;
    this.pendingSpeechText = null;
    this.pendingSpeechDelaySec = 0;
    this.pendingBurst = null;
    this.showSpeech(this.pickLine(pet.voiceLines), 2.5);
  }

  public onGrab(): void {
    this.mode = 'grabbed';
    this.modeElapsedSec = 0;
    this.pendingSpeechText = null;
  }

  public onRelease(physics: PhysicsEngine): void {
    if (physics.grounded) {
      this.mode = CALM_ORDER[this.calmIndex];
      this.modeElapsedSec = 0;
    } else {
      this.mode = 'falling';
      this.modeElapsedSec = 0;
    }
  }

  public triggerMischief(pet: PetDefinition, physics: PhysicsEngine, sound: SoundSynth): void {
    this.mode = 'happy';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 1.9;
    this.pendingSpeechText = null;

    if (physics.grounded) {
      physics.jump(-340, 0);
      sound.play('poke');
    } else {
      physics.impulseSquash(1.18, 0.84);
      sound.play('poke');
    }

    const pool = pet.pokeLines && pet.pokeLines.length > 0 ? pet.pokeLines : pet.voiceLines;
    this.showSpeech(this.pickLine(pool), 2.8);
  }

  public startBuddyInteraction(
    targetCenterX: number,
    myCenterX: number,
    speechLine: string,
    delaySpeechMs: number,
    particleStyle: ParticleStyle,
    particleColors: readonly string[],
    physics: PhysicsEngine,
  ): void {
    if (this.mode === 'grabbed' || this.mode === 'falling') return;

    this.mode = 'interact';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 3.8;

    const dx = targetCenterX - myCenterX;
    this.interactDir = dx >= 0 ? 1 : -1;
    physics.facing = this.interactDir;

    // Only walk gently closer if far apart (> 190px), stop cleanly around 110px gap
    const dist = Math.abs(dx);
    if (dist > 190) {
      this.interactShouldApproach = true;
      this.interactTargetX = targetCenterX - this.interactDir * 110;
    } else {
      this.interactShouldApproach = false;
    }

    this.pendingBurst = {
      style: particleStyle,
      colors: particleColors,
      count: 6,
    };

    if (delaySpeechMs <= 40) {
      this.pendingSpeechText = null;
      this.showSpeech(speechLine, 3.0);
      physics.impulseSquash(1.12, 0.9);
    } else {
      this.pendingSpeechText = speechLine;
      this.pendingSpeechDelaySec = delaySpeechMs / 1000;
    }
  }

  private triggerPounce(
    pet: PetDefinition,
    physics: PhysicsEngine,
    sound: SoundSynth,
    cursorX: number,
  ): void {
    this.mode = 'pounce';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 1.5;
    this.cursorStillSec = 0;
    this.pounceCooldownSec = 18;

    const petCenterX = physics.x + physics.windowWidth * 0.5;
    const dx = cursorX - petCenterX;
    const dir: 1 | -1 = dx >= 0 ? 1 : -1;
    physics.facing = dir;

    const vx = Math.max(-320, Math.min(320, dx * 1.35));
    physics.jump(-340, vx);
    sound.play('pounce');

    const lines = pet.pounceLines && pet.pounceLines.length > 0 ? pet.pounceLines : pet.voiceLines;
    this.showSpeech(this.pickLine(lines), 2.8);
  }

  public update(
    dt: number,
    pet: PetDefinition,
    physics: PhysicsEngine,
    sound: SoundSynth,
    cursorX: number,
    cursorY: number,
    menuOpen: boolean,
  ): MachineTickOutput {
    if (this.speechTimerSec > 0) {
      this.speechTimerSec -= dt;
      if (this.speechTimerSec <= 0) {
        this.speechTimerSec = 0;
        this.currentSpeech = null;
      }
    }

    if (this.pendingSpeechText !== null) {
      this.pendingSpeechDelaySec -= dt;
      if (this.pendingSpeechDelaySec <= 0) {
        this.showSpeech(this.pendingSpeechText, 3.0);
        this.pendingSpeechText = null;
        physics.impulseSquash(1.12, 0.9);
      }
    }

    if (this.pounceCooldownSec > 0) {
      this.pounceCooldownSec = Math.max(0, this.pounceCooldownSec - dt);
    }

    this.modeElapsedSec += dt;

    // Optional cursor pounce (e.g. KuroNeko) only when awake & still
    const pounceAfter = pet.idleBehaviors.pounceCursorAfterSec;
    if (pounceAfter && (this.mode === 'idle' || this.mode === 'focus')) {
      const moved = Math.hypot(cursorX - this.lastCursorX, cursorY - this.lastCursorY);
      if (moved < 12) {
        this.cursorStillSec += dt;
      } else {
        this.cursorStillSec = 0;
      }
      this.lastCursorX = cursorX;
      this.lastCursorY = cursorY;

      if (this.cursorStillSec >= pounceAfter && this.pounceCooldownSec <= 0 && physics.grounded) {
        const petCenterX = physics.x + physics.windowWidth * 0.5;
        const petCenterY = physics.y + physics.windowHeight - physics.windowWidth * 0.3;
        const dist = Math.hypot(cursorX - petCenterX, cursorY - petCenterY);
        const radius = pet.idleBehaviors.pounceRadiusPx ?? 260;
        if (dist <= radius) {
          this.triggerPounce(pet, physics, sound, cursorX);
        }
      }
    } else {
      this.lastCursorX = cursorX;
      this.lastCursorY = cursorY;
      this.cursorStillSec = 0;
    }

    let patrolVx = 0;
    const isCalm = this.mode === 'idle' || this.mode === 'focus' || this.mode === 'sleep';

    switch (this.mode) {
      case 'grabbed': {
        break;
      }
      case 'falling': {
        if (physics.grounded) {
          this.mode = CALM_ORDER[this.calmIndex];
          this.modeElapsedSec = 0;
          this.modeDurationSec = this.rollCalmDuration(pet);
        }
        break;
      }
      case 'happy':
      case 'pounce': {
        if (this.modeElapsedSec >= this.modeDurationSec && physics.grounded) {
          this.mode = CALM_ORDER[this.calmIndex];
          this.modeElapsedSec = 0;
          this.modeDurationSec = this.rollCalmDuration(pet);
        }
        break;
      }
      case 'interact': {
        if (this.interactShouldApproach && physics.grounded) {
          const myCenterX = physics.x + physics.windowWidth * 0.5;
          const remaining = this.interactTargetX - myCenterX;
          if (Math.abs(remaining) > 16) {
            patrolVx = (remaining >= 0 ? 1 : -1) * Math.min(54, Math.max(32, pet.idleBehaviors.patrolSpeed));
          } else {
            this.interactShouldApproach = false;
            physics.facing = this.interactDir;
          }
        }
        if (this.modeElapsedSec >= this.modeDurationSec && physics.grounded) {
          this.interactShouldApproach = false;
          this.mode = CALM_ORDER[this.calmIndex];
          this.modeElapsedSec = 0;
          this.modeDurationSec = this.rollCalmDuration(pet);
        }
        break;
      }
      case 'idle':
      case 'focus':
      case 'sleep': {
        // Calmly hold the current fixed activity for 5-7 minutes, then switch
        if (this.modeElapsedSec >= this.modeDurationSec && physics.grounded) {
          this.calmIndex = (this.calmIndex + 1) % CALM_ORDER.length;
          this.mode = CALM_ORDER[this.calmIndex];
          this.modeElapsedSec = 0;
          this.modeDurationSec = this.rollCalmDuration(pet);
          if (this.mode === 'sleep') {
            this.showSpeech('Zzz...', 2.0);
          }
        }
        break;
      }
    }

    const animState: AnimationState =
      this.mode === 'interact'
        ? patrolVx !== 0
          ? 'walk'
          : 'interact'
        : this.mode === 'falling'
          ? 'grabbed'
          : this.mode;

    const targetFps = isCalm && physics.grounded && !menuOpen ? 14 : 30;
    const burstRequest = this.pendingBurst;
    this.pendingBurst = null;

    return {
      mode: this.mode,
      animState,
      patrolVx,
      targetFps,
      speechText: this.currentSpeech,
      burstRequest,
    };
  }
}
