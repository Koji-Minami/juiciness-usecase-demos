import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { onCelebration } from '../confetti';
import {
  JuicinessLabContext,
  type BlessingState,
  type ConfirmState,
  type ToastItem,
} from './juicinessLabContext';
import type { ToastKind } from './types';

function countInfiniteAnimations() {
  if (typeof document === 'undefined' || typeof document.getAnimations !== 'function') return 0;
  return document.getAnimations().filter((animation) => {
    const timing = animation.effect?.getComputedTiming();
    return timing?.iterations === Infinity && animation.playState === 'running';
  }).length;
}

export function JuicinessLabProvider({ children }: { children: ReactNode }) {
  const [annotationMode, setAnnotationModeState] = useState(() => {
    try {
      return sessionStorage.getItem('parts-order-max-annotation') === '1';
    } catch {
      return false;
    }
  });

  const setAnnotationMode = (on: boolean) => {
    setAnnotationModeState(on);
    try {
      sessionStorage.setItem('parts-order-max-annotation', on ? '1' : '0');
    } catch {
      /* ignore quota / private mode */
    }
  };
  const [waitMs, setWaitMs] = useState(0);
  const [infiniteCount, setInfiniteCount] = useState(0);
  const [celebrationCount, setCelebrationCount] = useState(0);
  const [submitStreak, setSubmitStreak] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fakeProgress, setFakeProgress] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [blessing, setBlessing] = useState<BlessingState>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const toastId = useRef(0);
  const blessingWaiter = useRef<(() => void) | null>(null);
  const loadingLock = useRef(0);

  const addWait = useCallback((ms: number) => {
    setWaitMs((current) => current + Math.max(0, Math.round(ms)));
  }, []);

  const bumpCelebration = useCallback(() => {
    setCelebrationCount((current) => current + 1);
  }, []);

  const recordSubmit = useCallback(() => {
    setSubmitStreak((current) => current + 1);
  }, []);

  const theatricalWait = useCallback(
    async (ms: number) => {
      const capped = Math.min(900, Math.max(0, ms));
      loadingLock.current += 1;
      setLoading(true);
      setFakeProgress(8);
      const started = performance.now();
      const rush = window.setTimeout(() => setFakeProgress(90), 180);
      await new Promise((resolve) => window.setTimeout(resolve, capped));
      window.clearTimeout(rush);
      setFakeProgress(100);
      addWait(performance.now() - started);
      loadingLock.current -= 1;
      if (loadingLock.current <= 0) {
        loadingLock.current = 0;
        window.setTimeout(() => {
          setLoading(false);
          setFakeProgress(0);
        }, 80);
      }
    },
    [addWait],
  );

  const showToast = useCallback((kind: ToastKind, message: string) => {
    const id = ++toastId.current;
    setToasts((current) => [...current, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2800);
  }, []);

  const showBlessing = useCallback((title: string, body: string) => {
    setBlessing({ title, body });
    setCelebrationCount((current) => current + 1);
    return new Promise<void>((resolve) => {
      blessingWaiter.current = resolve;
    });
  }, []);

  const closeBlessing = useCallback(() => {
    setBlessing(null);
    blessingWaiter.current?.();
    blessingWaiter.current = null;
  }, []);

  const askCelebrationConfirm = useCallback((title: string, body: string) => {
    return new Promise<boolean>((resolve) => {
      setConfirm({ title, body, resolve });
    });
  }, []);

  const resolveConfirm = useCallback((ok: boolean) => {
    setConfirm((current) => {
      current?.resolve(ok);
      return null;
    });
  }, []);

  useEffect(() => {
    const tick = () => setInfiniteCount(countInfiniteAnimations());
    tick();
    const timer = window.setInterval(tick, 400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return onCelebration(() => setCelebrationCount((current) => current + 1));
  }, []);

  const value = useMemo(
    () => ({
      annotationMode,
      setAnnotationMode,
      waitMs,
      infiniteCount,
      celebrationCount,
      submitStreak,
      loading,
      fakeProgress,
      toasts,
      blessing,
      confirm,
      addWait,
      bumpCelebration,
      recordSubmit,
      theatricalWait,
      showToast,
      showBlessing,
      closeBlessing,
      askCelebrationConfirm,
      resolveConfirm,
    }),
    [
      annotationMode,
      waitMs,
      infiniteCount,
      celebrationCount,
      submitStreak,
      loading,
      fakeProgress,
      toasts,
      blessing,
      confirm,
      addWait,
      bumpCelebration,
      recordSubmit,
      theatricalWait,
      showToast,
      showBlessing,
      closeBlessing,
      askCelebrationConfirm,
      resolveConfirm,
    ],
  );

  return <JuicinessLabContext.Provider value={value}>{children}</JuicinessLabContext.Provider>;
}
