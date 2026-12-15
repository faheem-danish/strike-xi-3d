/**
 * STRIKE XI — resource disposal governance (TASK-052, design §2.3.6).
 * Runtime-created geometries/materials/textures are tracked and disposed
 * on unmount. Module-cached shared assets (materials) live for the whole
 * session and are never disposed mid-session.
 */

export interface Disposable {
  dispose(): void;
}

export class DisposalGroup {
  private items: Disposable[] = [];

  /** Track a disposable resource; returns it unchanged for inline use. */
  track<T extends Disposable>(item: T): T {
    this.items.push(item);
    return item;
  }

  /** Dispose everything tracked. Safe to call once, on unmount. */
  disposeAll(): void {
    for (const item of this.items) {
      try {
        item.dispose();
      } catch {
        // A disposed dependency may already be gone — never throw here.
      }
    }
    this.items = [];
  }

  get size(): number {
    return this.items.length;
  }
}