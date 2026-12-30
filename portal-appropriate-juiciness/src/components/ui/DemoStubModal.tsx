import { useEffect } from 'react';

export function DemoStubModal({
  title,
  description,
  onClose,
}: {
  title: string;
  description: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-enter-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-stub-title"
      data-testid="shortcut-demo-modal"
      onClick={onClose}
    >
      <div
        className="modal-enter-card w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="demo-stub-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <p className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          本画面はデモのため未実装です。実際の社内システムへは接続されません。
        </p>
        <button
          type="button"
          className="ui-press mt-4 w-full rounded border border-slate-300 bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
          data-testid="shortcut-demo-close"
          onClick={onClose}
        >
          閉じる
        </button>
      </div>
    </div>
  );
}
