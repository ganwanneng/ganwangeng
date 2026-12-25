// Types for the net bridge installed by bridge-source.js (inside game.js).
export interface NetBridge {
  on: boolean;
  isHost: boolean;
  onLeaveCb: (() => void) | null;
  applySnapshot: (snap: unknown, mePid: string) => void;
  getLocalState: () => Record<string, unknown>;
  getHostBots: () => unknown[] | undefined;
  drainEvents: () => Record<string, unknown>[];
  exitNet: () => void;
}

export function netBridge(): NetBridge | null {
  const w = window as unknown as { __WQ_NET?: NetBridge };
  return w.__WQ_NET ?? null;
}
