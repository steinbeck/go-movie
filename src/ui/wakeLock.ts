export interface WakeLockControl {
  set(on: boolean): void;
  destroy(): void;
}

/** Hält den Bildschirm an, solange gewünscht; fehlende Unterstützung oder Ablehnung werden ignoriert. */
export function createWakeLock(): WakeLockControl {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  let sentinel: WakeLockSentinel | null = null;
  let wanted = false;
  let pending = false;

  async function acquire() {
    if (!supported || !wanted || sentinel || pending || document.visibilityState !== 'visible') return;
    pending = true;
    try {
      const s = await navigator.wakeLock.request('screen');
      s.addEventListener('release', () => {
        if (sentinel === s) sentinel = null;
      });
      if (wanted) sentinel = s;
      else void s.release().catch(() => undefined);
    } catch {
      // abgelehnt, z.B. im Stromsparmodus
    } finally {
      pending = false;
    }
  }

  function release() {
    const s = sentinel;
    sentinel = null;
    if (s) void s.release().catch(() => undefined);
  }

  const onVisibility = () => {
    void acquire();
  };
  if (supported) document.addEventListener('visibilitychange', onVisibility);

  return {
    set(on) {
      wanted = on;
      if (on) void acquire();
      else release();
    },
    destroy() {
      wanted = false;
      release();
      if (supported) document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
