export class Follower {
  private history: Array<{ x: number; y: number }> = [];
  public x = 112;
  public y = 176;
  public active = false;

  public reset(x: number, y: number): void {
    this.x = x;
    this.y = y - 18;
    this.history = [];
  }

  public update(targetX: number, targetY: number): void {
    if (!this.active) return;
    const last = this.history[this.history.length - 1];
    if (!last || Math.hypot(targetX - last.x, targetY - last.y) >= 2) {
      this.history.push({ x: targetX, y: targetY });
    }
    if (this.history.length > 10) {
      const next = this.history.shift();
      if (next) {
        this.x = next.x;
        this.y = next.y - 6;
      }
    }
  }
}
