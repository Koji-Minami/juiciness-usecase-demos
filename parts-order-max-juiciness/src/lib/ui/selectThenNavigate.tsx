import { motion } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../../i18n/LocaleProvider';
import { useJuicinessLab } from './lab/juicinessLabContext';
import { WAIT_MS } from './lab/types';

const RUSH_MS = 340;
const EXIT_MS = 520;
const BACK_MS = 860;

type FlightRect = { top: number; left: number; width: number; height: number };

type FlightState = {
  html: string;
  rect: FlightRect;
};

type SelectTransitionValue = {
  selectedId: string | null;
  pulling: boolean;
  go: (to: string, id: string, row: HTMLElement) => void;
  goBack: (to: string) => void;
};

const SelectTransitionContext = createContext<SelectTransitionValue | null>(null);

function snapshotRow(row: HTMLElement): FlightState {
  const rect = row.getBoundingClientRect();
  const clone = row.cloneNode(true) as HTMLTableRowElement;
  clone.style.opacity = '1';
  clone.style.transform = 'none';
  clone.style.filter = 'none';
  clone.removeAttribute('hidden');
  const sourceCells = row.querySelectorAll('td');
  const cloneCells = clone.querySelectorAll('td');
  sourceCells.forEach((cell, index) => {
    const cloneCell = cloneCells[index];
    if (!cloneCell) return;
    cloneCell.style.width = `${cell.getBoundingClientRect().width}px`;
  });
  clone.querySelectorAll('a').forEach((anchor) => {
    anchor.removeAttribute('href');
  });
  const table = document.createElement('table');
  table.className = 'min-w-full text-sm';
  table.style.width = `${rect.width}px`;
  table.style.borderCollapse = 'collapse';
  const body = document.createElement('tbody');
  body.appendChild(clone);
  table.appendChild(body);
  return {
    html: table.outerHTML,
    rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
  };
}

export function interceptPlainClick(event: MouseEvent, action: () => void) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return;
  }
  event.preventDefault();
  action();
}

export function rowFromEventTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest('tr');
}

export function SelectTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { addWait } = useJuicinessLab();
  const { t } = useLocale();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flight, setFlight] = useState<FlightState | null>(null);
  const [pulling, setPulling] = useState(false);
  const [backing, setBacking] = useState(false);
  const locking = useRef(false);

  const go = useCallback(
    (to: string, id: string, row: HTMLElement) => {
      if (locking.current) return;
      locking.current = true;
      const snapshot = snapshotRow(row);
      setSelectedId(id);
      setFlight(snapshot);
      addWait(WAIT_MS.listLock);
      window.setTimeout(() => {
        setPulling(true);
        navigate(to);
      }, RUSH_MS);
      window.setTimeout(() => {
        setFlight(null);
        setSelectedId(null);
        setPulling(false);
        locking.current = false;
      }, RUSH_MS + EXIT_MS);
    },
    [addWait, navigate],
  );

  const goBack = useCallback(
    (to: string) => {
      if (locking.current) return;
      locking.current = true;
      setBacking(true);
      addWait(WAIT_MS.back);
      window.setTimeout(() => {
        navigate(to);
      }, 340);
      window.setTimeout(() => {
        setBacking(false);
        locking.current = false;
      }, BACK_MS);
    },
    [addWait, navigate],
  );

  const value = useMemo(() => ({ selectedId, pulling, go, goBack }), [selectedId, pulling, go, goBack]);

  return (
    <SelectTransitionContext.Provider value={value}>
      {children}
      {flight && createPortal(<RowFlight flight={flight} />, document.body)}
      {backing &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-violet-900/20">
            <div className="rounded-2xl border border-violet-300 bg-white px-6 py-4 text-sm font-bold text-violet-900 shadow-xl">
              {t('lab.backing')}
            </div>
          </div>,
          document.body,
        )}
    </SelectTransitionContext.Provider>
  );
}

export function useSelectThenNavigate() {
  const ctx = useContext(SelectTransitionContext);
  if (!ctx) {
    throw new Error('useSelectThenNavigate must be used within SelectTransitionProvider');
  }
  return ctx;
}

function RowFlight({ flight }: { flight: FlightState }) {
  return (
    <motion.div
      className="pointer-events-none fixed z-[70] overflow-hidden rounded-xl border-2 border-violet-400 bg-white shadow-[0_28px_60px_rgb(79_70_229_/_0.45)]"
      style={{
        top: flight.rect.top,
        left: flight.rect.left,
        width: flight.rect.width,
        minHeight: flight.rect.height,
      }}
      initial={{ scale: 1, x: 0, y: 0, rotate: 0, opacity: 1 }}
      animate={{
        scale: [1, 1.18, 1.1],
        y: [0, -28, -10],
        x: [0, 0, -window.innerWidth * 1.15],
        rotate: [0, -1.5, -11],
        opacity: [1, 1, 0.92],
      }}
      transition={{ duration: (RUSH_MS + EXIT_MS) / 1000, times: [0, RUSH_MS / (RUSH_MS + EXIT_MS), 1], ease: [0.22, 1, 0.36, 1] }}
    >
      <div dangerouslySetInnerHTML={{ __html: flight.html }} />
    </motion.div>
  );
}

export function requiredShakeClass(empty: boolean) {
  return empty ? 'juicy-required-shake juicy-required-empty' : '';
}

export function ambiguousAlertClass() {
  return 'juicy-required-shake juicy-required-empty rounded border border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-900';
}
