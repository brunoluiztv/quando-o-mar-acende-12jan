export class Follower {
  private history: Array<{ x: number; y: number; dir: 'down' | 'up' | 'left' | 'right' }> = [];
  public x = 112;
  public y = 176;
  public dir: 'down' | 'up' | 'left' | 'right' = 'down';
  public active = false;

  public reset(x: number, y: number): void {
    this.x = x - 18;
    this.y = y - 14;
    this.dir = 'down';
    this.history = [];
  }

  public update(targetX: number, targetY: number, dir: 'down' | 'up' | 'left' | 'right'): void {
    if (!this.active) return;
    const last = this.history[this.history.length - 1];
    if (!last || Math.hypot(targetX - last.x, targetY - last.y) >= 2.5) {
      this.history.push({ x: targetX, y: targetY, dir });
    }
    if (this.history.length > 11) {
      const next = this.history.shift();
      if (next) {
        this.x = next.x - 10;
        this.y = next.y - 8;
        this.dir = next.dir;
      }
    }
  }
}
