import { AnimationState, PetDefinition } from '../pets/types';
import { PhysicsEngine } from './PhysicsEngine';
import { SoundSynth } from './SoundSynth';

export type BehaviorMode =
  | 'idle'
  | 'patrol'
  | 'sleep'
  | 'grabbed'
  | 'falling'
  | 'happy'
  | 'pounce';

export interface MachineTickOutput {
  mode: BehaviorMode;
  animState: AnimationState;
  patrolVx: number;
  targetFps: number;
  speechText: string | null;
}

export class PetStateMachine {
  public mode: BehaviorMode = 'idle';
  private modeElapsedSec = 0;
  private modeDurationSec = 5;
  private idleSinceSec = 0;

  private patrolDir: 1 | -1 = 1;
  private hopCooldownSec = 0;

  // Cursor stillness tracker for KuroNeko pounce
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

  public showSpeech(text: string, durationSec = 2.8): void {
    this.currentSpeech = text;
    this.speechTimerSec = durationSec;
  }

  public resetForPet(pet: PetDefinition): void {
    this.mode = 'idle';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 4 + Math.random() * 4;
    this.idleSinceSec = 0;
    this.cursorStillSec = 0;
    this.pounceCooldownSec = 2;
    this.showSpeech(this.pickLine(pet.voiceLines), 2.5);
  }

  public onGrab(): void {
    this.mode = 'grabbed';
    this.modeElapsedSec = 0;
    this.idleSinceSec = 0;
  }

  public onRelease(physics: PhysicsEngine): void {
    this.idleSinceSec = 0;
    if (physics.grounded) {
      this.mode = 'idle';
      this.modeElapsedSec = 0;
      this.modeDurationSec = 3.5;
    } else {
      this.mode = 'falling';
      this.modeElapsedSec = 0;
    }
  }

  public triggerMischief(pet: PetDefinition, physics: PhysicsEngine, sound: SoundSynth): void {
    this.mode = 'happy';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 1.9;
    this.idleSinceSec = 0;

    if (physics.grounded) {
      physics.jump(-420, (Math.random() > 0.5 ? 1 : -1) * 65);
      sound.play('poke');
    } else {
      physics.impulseSquash(1.2, 0.82);
      sound.play('poke');
    }

    const pool = pet.pokeLines && pet.pokeLines.length > 0 ? pet.pokeLines : pet.voiceLines;
    this.showSpeech(this.pickLine(pool), 2.8);
  }

  private triggerPounce(
    pet: PetDefinition,
    physics: PhysicsEngine,
    sound: SoundSynth,
    cursorX: number,
  ): void {
    this.mode = 'pounce';
    this.modeElapsedSec = 0;
    this.modeDurationSec = 1.4;
    this.idleSinceSec = 0;
    this.cursorStillSec = 0;
    this.pounceCooldownSec = 14;

    const petCenterX = physics.x + physics.windowWidth * 0.5;
    const dx = cursorX - petCenterX;
    const dir: 1 | -1 = dx >= 0 ? 1 : -1;
    physics.facing = dir;

    const vx = Math.max(-360, Math.min(360, dx * 1.45));
    physics.jump(-380, vx);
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

    if (this.pounceCooldownSec > 0) {
      this.pounceCooldownSec = Math.max(0, this.pounceCooldownSec - dt);
    }

    this.modeElapsedSec += dt;

    // Track cursor stillness for pounce-capable pets (e.g. KuroNeko)
    const pounceAfter = pet.idleBehaviors.pounceCursorAfterSec;
    if (pounceAfter && (this.mode === 'idle' || this.mode === 'patrol')) {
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
        const radius = pet.idleBehaviors.pounceRadiusPx ?? 280;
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

    switch (this.mode) {
      case 'grabbed': {
        break;
      }
      case 'falling': {
        if (physics.grounded) {
          this.mode = 'idle';
          this.modeElapsedSec = 0;
          this.modeDurationSec = 4 + Math.random() * 4;
        }
        break;
      }
      case 'happy':
      case 'pounce': {
        if (this.modeElapsedSec >= this.modeDurationSec && physics.grounded) {
          this.mode = 'idle';
          this.modeElapsedSec = 0;
          this.modeDurationSec = 4 + Math.random() * 4;
        }
        break;
      }
      case 'sleep': {
        // Wake up occasionally or stay cozy sleeping
        if (this.modeElapsedSec > 18 + Math.random() * 10) {
          this.mode = 'idle';
          this.modeElapsedSec = 0;
          this.modeDurationSec = 5;
          this.idleSinceSec = 0;
        }
        break;
      }
      case 'patrol': {
        this.idleSinceSec += dt;
        const minX = physics.getMinX() + 6;
        const maxX = physics.getMaxX() - 6;

        if (physics.x <= minX) {
          this.patrolDir = 1;
        } else if (physics.x >= maxX) {
          this.patrolDir = -1;
        }

        if (pet.idleBehaviors.hopPatrol) {
          this.hopCooldownSec -= dt;
          if (physics.grounded && this.hopCooldownSec <= 0) {
            physics.jump(-250, this.patrolDir * pet.idleBehaviors.patrolSpeed * 1.45);
            this.hopCooldownSec = 0.62;
          }
        } else {
          patrolVx = this.patrolDir * pet.idleBehaviors.patrolSpeed;
        }

        if (this.modeElapsedSec >= this.modeDurationSec && physics.grounded) {
          this.mode = 'idle';
          this.modeElapsedSec = 0;
          this.modeDurationSec = 4 + Math.random() * 5;
        }
        break;
      }
      case 'idle': {
        this.idleSinceSec += dt;
        if (this.idleSinceSec >= pet.idleBehaviors.sleepAfterSec) {
          this.mode = 'sleep';
          this.modeElapsedSec = 0;
          this.showSpeech('Zzz...', 2.2);
        } else if (
          pet.idleBehaviors.canPatrol &&
          this.modeElapsedSec >= this.modeDurationSec &&
          physics.grounded
        ) {
          // 70% patrol, 30% speak a subtle tip and keep chilling
          if (Math.random() < 0.7) {
            this.mode = 'patrol';
            this.patrolDir = Math.random() > 0.5 ? 1 : -1;
            this.modeElapsedSec = 0;
            this.modeDurationSec = 3.5 + Math.random() * 4.5;
            this.hopCooldownSec = 0.05;
          } else {
            this.modeElapsedSec = 0;
            this.modeDurationSec = 4.5 + Math.random() * 4;
            if (Math.random() < 0.55) {
              this.showSpeech(this.pickLine(pet.voiceLines), 2.7);
            }
          }
        }
        break;
      }
    }

    const animState: AnimationState =
      this.mode === 'patrol'
        ? 'walk'
        : this.mode === 'falling'
          ? 'grabbed'
          : this.mode;

    const isLowPower = (this.mode === 'idle' || this.mode === 'sleep') && physics.grounded && !menuOpen;
    const targetFps = isLowPower ? 14 : 30;

    return {
      mode: this.mode,
      animState,
      patrolVx,
      targetFps,
      speechText: this.currentSpeech,
    };
  }
}
