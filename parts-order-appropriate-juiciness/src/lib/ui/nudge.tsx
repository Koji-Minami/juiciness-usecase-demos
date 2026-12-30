import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import {
  NUDGE_A_COOLDOWN_MS,
  NUDGE_A_THEN_B_SKIP_MS,
  NUDGE_B_COOLDOWN_MS,
  NUDGE_MS,
} from './motionTokens';

export interface NudgeTargetState {
  id: string;
  invalid: boolean;
}

interface RegisteredTarget {
  id: string;
  isInvalid: () => boolean;
  nudge: (fromPlanB: boolean) => boolean;
  showHint: () => void;
}

interface NudgeGroupValue {
  register: (target: RegisteredTarget) => () => void;
  triggerPlanB: () => number;
  hintCount: number;
}

const NudgeGroupContext = createContext<NudgeGroupValue | null>(null);

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function NudgeGroup({ children }: { children: ReactNode }) {
  const targets = useRef(new Map<string, RegisteredTarget>());
  const lastPlanBAt = useRef(0);
  const lastMissingKey = useRef('');
  const planBCount = useRef(0);
  const [hintCount, setHintCount] = useState(0);

  const register = useCallback((target: RegisteredTarget) => {
    targets.current.set(target.id, target);
    return () => {
      targets.current.delete(target.id);
    };
  }, []);

  const triggerPlanB = useCallback(() => {
    const missing = [...targets.current.values()].filter((t) => t.isInvalid());
    const key = missing
      .map((t) => t.id)
      .sort()
      .join('|');
    setHintCount(missing.length);
    if (missing.length === 0) {
      lastMissingKey.current = '';
      planBCount.current = 0;
      return 0;
    }
    if (key !== lastMissingKey.current) {
      lastMissingKey.current = key;
      planBCount.current = 0;
    }
    const now = Date.now();
    if (now - lastPlanBAt.current < NUDGE_B_COOLDOWN_MS) {
      missing.forEach((t) => t.showHint());
      return missing.length;
    }
    lastPlanBAt.current = now;
    const shouldShake = planBCount.current < 2;
    planBCount.current += 1;
    missing.forEach((t) => {
      t.showHint();
      if (shouldShake) t.nudge(true);
    });
    return missing.length;
  }, []);

  const value = useMemo(
    () => ({ register, triggerPlanB, hintCount }),
    [register, triggerPlanB, hintCount],
  );

  return <NudgeGroupContext.Provider value={value}>{children}</NudgeGroupContext.Provider>;
}

export function useNudgeGroup() {
  return useContext(NudgeGroupContext);
}

export function useNudgeTarget(id: string, invalid: boolean) {
  const group = useNudgeGroup();
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(false);
  const [hinted, setHinted] = useState(false);
  const lastPlanAAt = useRef(0);
  const planALocked = useRef(false);
  const timer = useRef<number | null>(null);
  const invalidRef = useRef(invalid);
  useEffect(() => {
    invalidRef.current = invalid;
  }, [invalid]);

  const clearTimer = () => {
    if (timer.current != null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const playNudge = useCallback((fromPlanB: boolean) => {
    if (!invalidRef.current) return false;
    const now = Date.now();
    if (fromPlanB && now - lastPlanAAt.current < NUDGE_A_THEN_B_SKIP_MS) {
      setHinted(true);
      return false;
    }
    if (!fromPlanB) {
      if (planALocked.current) {
        setHinted(true);
        return false;
      }
      if (now - lastPlanAAt.current < NUDGE_A_COOLDOWN_MS) {
        setHinted(true);
        return false;
      }
      lastPlanAAt.current = now;
      planALocked.current = true;
    }
    setHinted(true);
    setCount((c) => c + 1);
    if (!prefersReducedMotion()) {
      setActive(true);
      clearTimer();
      timer.current = window.setTimeout(() => setActive(false), NUDGE_MS);
    }
    return true;
  }, []);

  const showHint = useCallback(() => {
    if (invalidRef.current) setHinted(true);
  }, []);

  if (!invalid && (hinted || active)) {
    setHinted(false);
    setActive(false);
  }

  useEffect(() => {
    if (!invalid) planALocked.current = false;
  }, [invalid]);

  useEffect(() => () => clearTimer(), []);

  useEffect(() => {
    if (!group) return;
    return group.register({
      id,
      isInvalid: () => invalidRef.current,
      nudge: playNudge,
      showHint,
    });
  }, [group, id, playNudge, showHint]);

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    const related = event.relatedTarget as HTMLElement | null;
    if (related?.closest('[data-nudge-skip="true"]')) return;
    if (!invalidRef.current) return;
    playNudge(false);
  };

  return {
    count,
    active,
    hinted,
    playNudge,
    onBlur,
    attrs: {
      'data-nudge-active': active ? 'true' : 'false',
      'data-nudge-count': String(count),
      'data-nudge-hint': hinted && invalid ? 'true' : 'false',
    } as const,
    className: [
      'tactile-nudge-target',
      active ? 'tactile-nudge-active' : '',
      hinted && invalid ? 'border-amber-500 bg-amber-50/30' : '',
    ]
      .filter(Boolean)
      .join(' '),
  };
}

export function NudgeHint({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <p className={`mt-1 min-h-4 text-xs ${show ? 'tactile-hint text-amber-800' : 'invisible'}`} aria-hidden={!show}>
      {children}
    </p>
  );
}

export function NudgeSummaryHint({ count }: { count: number }) {
  const { t } = useLocale();
  return (
    <p
      className={`min-h-4 text-xs ${count > 0 ? 'tactile-hint text-amber-800' : 'invisible'}`}
      data-testid={count > 0 ? 'nudge-summary-hint' : undefined}
      aria-live="polite"
    >
      {count > 0 ? t('nudge.summary', { count }) : '\u00a0'}
    </p>
  );
}
