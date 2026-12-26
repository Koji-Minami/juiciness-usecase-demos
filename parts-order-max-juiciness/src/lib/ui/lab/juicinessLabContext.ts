import { createContext, useContext } from 'react';
import type { ToastKind } from './types';

export type ToastItem = {
  id: number;
  kind: ToastKind;
  message: string;
};

export type BlessingState = {
  title: string;
  body: string;
} | null;

export type ConfirmState = {
  title: string;
  body: string;
  resolve: (ok: boolean) => void;
} | null;

export type JuicinessLabValue = {
  annotationMode: boolean;
  setAnnotationMode: (on: boolean) => void;
  waitMs: number;
  infiniteCount: number;
  celebrationCount: number;
  submitStreak: number;
  loading: boolean;
  fakeProgress: number;
  toasts: ToastItem[];
  blessing: BlessingState;
  confirm: ConfirmState;
  addWait: (ms: number) => void;
  bumpCelebration: () => void;
  recordSubmit: () => void;
  theatricalWait: (ms: number) => Promise<void>;
  showToast: (kind: ToastKind, message: string) => void;
  showBlessing: (title: string, body: string) => Promise<void>;
  closeBlessing: () => void;
  askCelebrationConfirm: (title: string, body: string) => Promise<boolean>;
  resolveConfirm: (ok: boolean) => void;
};

export const JuicinessLabContext = createContext<JuicinessLabValue | null>(null);

export function useJuicinessLab() {
  const ctx = useContext(JuicinessLabContext);
  if (!ctx) {
    throw new Error('useJuicinessLab must be used within JuicinessLabProvider');
  }
  return ctx;
}
