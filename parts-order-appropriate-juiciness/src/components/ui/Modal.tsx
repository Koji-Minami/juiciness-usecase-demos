import { useEffect, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { modalTransition } from '../../lib/ui/motionTokens';
import { useLocale } from '../../i18n/LocaleProvider';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export function Modal({ open, title, onClose, children, wide }: ModalProps) {
  const { t } = useLocale();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <motion.button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        aria-label={t('modal.close')}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={modalTransition}
      />
      <motion.div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col rounded-lg border border-slate-200 bg-white shadow-lg ${wide ? 'max-w-4xl' : 'max-w-lg'}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={modalTransition}
      >
        <ModalHeader title={title} onClose={onClose} />
        <div className="overflow-auto p-4">{children}</div>
      </motion.div>
    </div>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const { t } = useLocale();
  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        className="tactile-press rounded border border-slate-300 px-2 py-1 text-sm text-slate-700 hover:bg-slate-50"
      >
        {t('modal.close')}
      </button>
    </div>
  );
}
