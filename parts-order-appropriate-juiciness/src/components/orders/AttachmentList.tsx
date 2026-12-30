import { useState } from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import type { Attachment } from '../../types/order';
import { formatFileSize } from '../../utils/totals';
import { Modal } from '../ui/Modal';

const categoryColors: Record<Attachment['category'], string> = {
  見積書: 'bg-blue-50 text-blue-800 border-blue-200',
  相見積書: 'bg-violet-50 text-violet-800 border-violet-200',
  '図面・仕様書': 'bg-slate-100 text-slate-800 border-slate-300',
  その他: 'bg-gray-50 text-gray-700 border-gray-300',
};

export function AttachmentList({ attachments, editable }: { attachments: Attachment[]; editable?: boolean; onChange?: (next: Attachment[]) => void }) {
  const { t, label } = useLocale();
  const [preview, setPreview] = useState<Attachment | null>(null);

  if (attachments.length === 0) {
    return <p className="text-sm text-slate-500">{t('attach.empty')}</p>;
  }

  return (
    <>
      <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
        {attachments.map((file) => (
          <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{file.fileName}</p>
              <p className="text-xs text-slate-500">{formatFileSize(file.sizeBytes)}</p>
            </div>
            <span className={`rounded border px-2 py-0.5 text-xs ${categoryColors[file.category]}`}>{label(file.category)}</span>
            <button
              type="button"
              className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
              onClick={() => setPreview(file)}
            >
              {t('attach.preview')}
            </button>
          </li>
        ))}
      </ul>
      <Modal open={!!preview} title={preview?.fileName ?? ''} onClose={() => setPreview(null)} wide>
        {preview?.previewContent ? (
          <iframe title={preview.fileName} src={preview.previewContent} className="h-[70vh] w-full rounded border border-slate-200" />
        ) : (
          <p className="text-sm text-slate-600">{t('attach.noPreview')}</p>
        )}
      </Modal>
      {editable && (
        <p className="mt-1 text-xs text-slate-500">{t('attach.readonly')}</p>
      )}
    </>
  );
}
