export class PixelGridBuilder {
  public readonly size: number;
  private readonly rows: string[][];

  constructor(size = 32, fill = '.') {
    this.size = size;
    this.rows = Array.from({ length: size }, () => Array(size).fill(fill));
  }

  public set(x: number, y: number, ch: string): this {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (rx >= 0 && rx < this.size && ry >= 0 && ry < this.size) {
      this.rows[ry][rx] = ch;
    }
    return this;
  }

  public rect(x: number, y: number, w: number, h: number, ch: string): this {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.set(px, py, ch);
      }
    }
    return this;
  }

  public roundedRect(x: number, y: number, w: number, h: number, ch: string): this {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    this.rect(x0, y0, rw, rh, ch);
    if (rw >= 4 && rh >= 4) {
      this.set(x0, y0, '.');
      this.set(x0 + rw - 1, y0, '.');
      this.set(x0, y0 + rh - 1, '.');
      this.set(x0 + rw - 1, y0 + rh - 1, '.');
    }
    return this;
  }

  public ellipse(cx: number, cy: number, rx: number, ry: number, ch: string): this {
    if (rx <= 0 || ry <= 0) return this;
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const nx = (px - cx) / rx;
        const ny = (py - cy) / ry;
        if (nx * nx + ny * ny <= 1.02) {
          this.set(px, py, ch);
        }
      }
    }
    return this;
  }

  public line(x0: number, y0: number, x1: number, y1: number, ch: string): this {
    let ax = Math.round(x0);
    let ay = Math.round(y0);
    const bx = Math.round(x1);
    const by = Math.round(y1);
    const dx = Math.abs(bx - ax);
    const dy = -Math.abs(by - ay);
    const sx = ax < bx ? 1 : -1;
    const sy = ay < by ? 1 : -1;
    let err = dx + dy;

    while (true) {
      this.set(ax, ay, ch);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ax += sx;
      }
      if (e2 <= dx) {
        err += dx;
        ay += sy;
      }
    }
    return this;
  }

  public stamp(ox: number, oy: number, pattern: readonly string[]): this {
    for (let dy = 0; dy < pattern.length; dy++) {
      const line = pattern[dy];
      for (let dx = 0; dx < line.length; dx++) {
        const ch = line[dx];
        if (ch !== '.' && ch !== ' ') {
          this.set(ox + dx, oy + dy, ch);
        }
      }
    }
    return this;
  }

  public mirrorX(): this {
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < Math.floor(this.size / 2); x++) {
        const opp = this.size - 1 - x;
        const left = this.rows[y][x];
        const right = this.rows[y][opp];
        if (left !== '.' && right === '.') {
          this.rows[y][opp] = left;
        } else if (right !== '.' && left === '.') {
          this.rows[y][x] = right;
        }
      }
    }
    return this;
  }

  public clone(): PixelGridBuilder {
    const copy = new PixelGridBuilder(this.size);
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        copy.rows[y][x] = this.rows[y][x];
      }
    }
    return copy;
  }

  public build(): string[] {
    return this.rows.map((r) => r.join(''));
  }
}

export function createGrid(
  draw: (g: PixelGridBuilder) => void,
  size = 32,
): string[] {
  const g = new PixelGridBuilder(size);
  draw(g);
  return g.build();
}
