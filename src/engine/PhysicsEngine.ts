import { WorkArea } from './TauriBridge';

interface DragSample {
  x: number;
  y: number;
  t: number;
}

export interface PhysicsSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  altitude: number;
  squashX: number;
  squashY: number;
  tiltRad: number;
  facing: 1 | -1;
}

const MAX_DRAG_SAMPLES = 5;

export class PhysicsEngine {
  public x = 900;
  public y = 600;
  public vx = 0;
  public vy = 0;
  public grounded = true;
  public facing: 1 | -1 = 1;

  public squashX = 1;
  public squashY = 1;
  private squashVx = 0;
  private squashVy = 0;
  public tiltRad = 0;

  public windowWidth = 220;
  public windowHeight = 212;
  public footMarginBottom = 12;
  public horizontalPadding = 24;

  public workArea: WorkArea = {
    left: 0,
    top: 0,
    right: 1920,
    bottom: 1032,
  };

  private dragging = false;
  private dragOffsetX = 0;
  private dragOffsetY = 0;

  // Fixed ring buffer to avoid per-frame allocations
  private readonly samples: DragSample[] = Array.from({ length: MAX_DRAG_SAMPLES }, () => ({
    x: 0,
    y: 0,
    t: 0,
  }));
  private sampleHead = 0;
  private sampleCount = 0;

  private readonly gravity = 1680;
  private readonly bounce = 0.36;
  private readonly floorFriction = 0.84;

  public onLandCallback: ((impactSpeed: number) => void) | null = null;

  public getFloorY(): number {
    return this.workArea.bottom - this.windowHeight + this.footMarginBottom;
  }

  public getMinX(): number {
    return this.workArea.left - this.horizontalPadding;
  }

  public getMaxX(): number {
    return this.workArea.right - this.windowWidth + this.horizontalPadding;
  }

  public getAltitude(): number {
    return Math.max(0, this.getFloorY() - this.y);
  }

  public resetToCorner(): void {
    const maxX = this.getMaxX();
    const minX = this.getMinX();
    this.x = Math.max(minX, maxX - 36);
    this.y = this.getFloorY();
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;
    this.tiltRad = 0;
    this.impulseSquash(1.18, 0.84);
  }

  public resizePreservingFoot(newWidth: number, newHeight: number): void {
    const oldFootX = this.x + this.windowWidth * 0.5;
    const oldFootY = this.y + this.windowHeight - this.footMarginBottom;

    this.windowWidth = newWidth;
    this.windowHeight = newHeight;

    this.x = oldFootX - newWidth * 0.5;
    this.y = oldFootY - (newHeight - this.footMarginBottom);
    this.clampToWorkArea();
  }

  public clampToWorkArea(): void {
    const minX = this.getMinX();
    const maxX = this.getMaxX();
    const floorY = this.getFloorY();
    const minY = this.workArea.top;

    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    if (this.y < minY) this.y = minY;
    if (this.y >= floorY) {
      this.y = floorY;
      this.grounded = true;
    }
  }

  public startDrag(cursorX: number, cursorY: number, winX: number, winY: number): void {
    this.x = winX;
    this.y = winY;
    this.dragging = true;
    this.grounded = false;
    this.vx = 0;
    this.vy = 0;
    this.dragOffsetX = cursorX - winX;
    this.dragOffsetY = cursorY - winY;
    this.sampleHead = 0;
    this.sampleCount = 0;
    this.recordSample(winX, winY, performance.now());
    this.impulseSquash(0.86, 1.18);
  }

  private recordSample(x: number, y: number, t: number): void {
    const slot = this.samples[this.sampleHead];
    slot.x = x;
    slot.y = y;
    slot.t = t;
    this.sampleHead = (this.sampleHead + 1) % MAX_DRAG_SAMPLES;
    if (this.sampleCount < MAX_DRAG_SAMPLES) {
      this.sampleCount++;
    }
  }

  public updateDrag(cursorX: number, cursorY: number, dt: number): void {
    if (!this.dragging) return;
    const targetX = cursorX - this.dragOffsetX;
    const targetY = cursorY - this.dragOffsetY;
    const dx = targetX - this.x;

    this.x = targetX;
    this.y = targetY;

    if (Math.abs(dx) > 1.5) {
      this.facing = dx > 0 ? 1 : -1;
    }

    const velX = dt > 0 ? dx / dt : 0;
    const targetTilt = Math.max(-0.26, Math.min(0.26, velX * 0.00028));
    this.tiltRad += (targetTilt - this.tiltRad) * Math.min(1, dt * 14);
    this.recordSample(this.x, this.y, performance.now());
    this.stepSquashSpring(dt);
  }

  public endDrag(): void {
    if (!this.dragging) return;
    this.dragging = false;

    if (this.sampleCount >= 2) {
      const oldestIdx =
        this.sampleCount < MAX_DRAG_SAMPLES
          ? 0
          : this.sampleHead;
      const newestIdx =
        (this.sampleHead - 1 + MAX_DRAG_SAMPLES) % MAX_DRAG_SAMPLES;
      const oldest = this.samples[oldestIdx];
      const newest = this.samples[newestIdx];
      const elapsedSec = Math.max(0.016, (newest.t - oldest.t) / 1000);
      if (elapsedSec < 0.25) {
        this.vx = Math.max(-1100, Math.min(1100, (newest.x - oldest.x) / elapsedSec));
        this.vy = Math.max(-950, Math.min(700, (newest.y - oldest.y) / elapsedSec));
      }
    }

    const floorY = this.getFloorY();
    if (this.y >= floorY - 2) {
      this.y = floorY;
      this.grounded = true;
      this.vy = 0;
      this.impulseSquash(1.22, 0.8);
    } else {
      this.grounded = false;
    }
  }

  public jump(vyImpulse: number, vxImpulse = 0): void {
    this.vy = vyImpulse;
    if (vxImpulse !== 0) {
      this.vx = vxImpulse;
      this.facing = vxImpulse > 0 ? 1 : -1;
    }
    this.grounded = false;
    this.impulseSquash(0.84, 1.2);
  }

  public impulseSquash(targetX: number, targetY: number): void {
    this.squashX = targetX;
    this.squashY = targetY;
  }

  private stepSquashSpring(dt: number): void {
    const stiffness = 175;
    const damping = 14;
    const ax = (1 - this.squashX) * stiffness - this.squashVx * damping;
    const ay = (1 - this.squashY) * stiffness - this.squashVy * damping;
    this.squashVx += ax * dt;
    this.squashVy += ay * dt;
    this.squashX = Math.max(0.62, Math.min(1.45, this.squashX + this.squashVx * dt));
    this.squashY = Math.max(0.62, Math.min(1.45, this.squashY + this.squashVy * dt));
  }

  public step(dt: number, patrolVx = 0): boolean {
    if (this.dragging) {
      return true;
    }

    const prevX = this.x;
    const prevY = this.y;
    const floorY = this.getFloorY();
    const minX = this.getMinX();
    const maxX = this.getMaxX();
    const minY = this.workArea.top;

    this.stepSquashSpring(dt);
    this.tiltRad *= Math.max(0, 1 - dt * 10);

    if (!this.grounded) {
      this.vy += this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (this.x <= minX) {
        this.x = minX;
        this.vx = Math.abs(this.vx) * 0.55;
        this.facing = 1;
      } else if (this.x >= maxX) {
        this.x = maxX;
        this.vx = -Math.abs(this.vx) * 0.55;
        this.facing = -1;
      }

      if (this.y < minY) {
        this.y = minY;
        this.vy = Math.abs(this.vy) * 0.4;
      }

      if (this.y >= floorY) {
        this.y = floorY;
        const impact = Math.abs(this.vy);
        if (impact > 210) {
          this.vy = -impact * this.bounce;
          this.vx *= 0.72;
          const sq = Math.min(0.32, impact / 1800);
          this.impulseSquash(1 + sq, 1 - sq * 0.85);
          this.onLandCallback?.(impact);
        } else {
          this.vy = 0;
          this.vx *= this.floorFriction;
          this.grounded = true;
          if (impact > 90) {
            this.impulseSquash(1.16, 0.86);
            this.onLandCallback?.(impact);
          }
        }
      }
    } else {
      if (patrolVx !== 0) {
        this.x += patrolVx * dt;
        this.facing = patrolVx > 0 ? 1 : -1;
      } else if (Math.abs(this.vx) > 2) {
        this.x += this.vx * dt;
        this.vx *= Math.pow(0.05, dt);
      } else {
        this.vx = 0;
      }

      if (this.x <= minX) {
        this.x = minX;
        this.facing = 1;
        this.vx = 0;
      } else if (this.x >= maxX) {
        this.x = maxX;
        this.facing = -1;
        this.vx = 0;
      }

      // Snap cleanly to floor if taskbar or work area shifted
      if (Math.abs(this.y - floorY) > 1) {
        if (this.y < floorY - 2) {
          this.grounded = false;
        } else {
          this.y = floorY;
        }
      }
    }

    return (
      Math.abs(this.x - prevX) > 0.15 ||
      Math.abs(this.y - prevY) > 0.15
    );
  }
}
