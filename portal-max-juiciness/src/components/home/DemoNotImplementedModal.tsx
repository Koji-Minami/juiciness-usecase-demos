import { motion } from 'motion/react';
export function DemoNotImplementedModal({
  appLabel,
  onClose,
}: {
  appLabel: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      data-testid="demo-not-implemented-modal"
    >
      <motion.div
        initial={{ scale: 0.8, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        className="max-w-md rounded-2xl border-4 border-violet-400 bg-white p-6 shadow-2xl"
      >
        <h3 id="demo-modal-title" className="text-lg font-bold text-slate-900">
          {appLabel}
        </h3>
        <p className="mt-2 text-sm text-slate-700" data-testid="demo-not-implemented-message">
          このデモでは外部システムへは接続していません。実装予定の画面へのショートカットです。
        </p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            data-testid="demo-modal-close"
            onClick={onClose}
            className="rounded-lg border border-blue-600 bg-gradient-to-b from-blue-500 to-blue-700 px-4 py-2 text-sm font-medium text-white shadow-md"
          >
            閉じる
          </button>
        </div>
      </motion.div>
    </div>
  );
}