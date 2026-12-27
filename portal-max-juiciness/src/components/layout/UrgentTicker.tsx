import { Link } from 'react-router-dom';
import { usePortal } from '../../context/PortalContext';

/** 効果的な演出: 緊急連絡をヘッダー付近で常時流し、到達導線を残す。 */
export function UrgentTicker() {
  const { articles } = usePortal();
  const urgent = articles.find((article) => article.importance === '緊急');
  if (!urgent) return null;

  const line = `緊急連絡　${urgent.title}　発信: ${urgent.publisherDepartment}　詳細を確認してください`;

  return (
    <div
      className="border-b border-red-800 bg-red-700 text-white"
      data-testid="urgent-ticker"
      role="status"
      aria-live="polite"
    >
      <Link
        to={`/articles/${urgent.id}`}
        className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-1.5 hover:bg-red-800"
        data-testid="urgent-ticker-link"
      >
        <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[11px] font-black tracking-wide text-red-700">
          緊急
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="juicy-ticker-track pointer-events-none flex w-max gap-16 whitespace-nowrap text-sm font-semibold">
            <span>{line}</span>
            <span aria-hidden>{line}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
