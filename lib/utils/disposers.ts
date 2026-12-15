/**
 * STRIKE XI — named disposer utilities for event listeners (TASK-052).
 * Every addEventListener goes through here so cleanup is guaranteed.
 */

export type Disposer = () => void;

export function addDisposableListener(
  target: EventTarget,
  type: string,
  listener: EventListenerOrEventListenerObject,
  options?: AddEventListenerOptions | boolean,
): Disposer {
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}

/** Collect disposers and flush them all at once. */
export class DisposerBag {
  private disposers: Disposer[] = [];

  add(d: Disposer): Disposer {
    this.disposers.push(d);
    return d;
  }

  flush(): void {
    for (const d of this.disposers) d();
    this.disposers = [];
  }
}