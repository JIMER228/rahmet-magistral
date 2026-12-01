// language: TypeScript, file: src/systems/StainBus.ts, target: Web (React 19 + Vite)

export interface SludgeStain {
  id: number;
  xNorm: number; // 0..1 от ширины экрана
  yNorm: number; // 0..1 от высоты экрана
  radius: number;
  alpha: number;
  dripLen: number;
  golden?: boolean;
}

export interface SparkEvent {
  xNorm: number;
  yNorm: number;
  color: string;
  count: number;
}

type Listener = (sp: SparkEvent) => void;

class StainBusImpl {
  public stains: SludgeStain[] = [];
  private nextId = 1;
  private listeners = new Set<Listener>();

  public addStain(xNorm: number, yNorm: number, radius = 26, golden = false): void {
    if (this.stains.length > 65) {
      this.stains.shift();
    }
    this.stains.push({
      id: this.nextId++,
      xNorm,
      yNorm,
      radius,
      alpha: 0.92,
      dripLen: 15 + Math.random() * 55,
      golden,
    });
  }

  public wipeNear(xNorm: number, yNorm: number, radiusNorm = 0.14): number {
    const before = this.stains.length;
    this.stains = this.stains.filter((s) => {
      const dx = s.xNorm - xNorm;
      const dy = s.yNorm - yNorm;
      return Math.hypot(dx, dy) > radiusNorm;
    });
    return before - this.stains.length;
  }

  public clearAll(): void {
    this.stains = [];
  }

  public emitSpark(sp: SparkEvent): void {
    this.listeners.forEach((fn) => fn(sp));
  }

  public subscribeSparks(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const StainBus = new StainBusImpl();
