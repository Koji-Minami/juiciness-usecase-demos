import { useState } from 'react';
import { portalAppShortcuts } from '../../data/appShortcuts';
import { DemoStubModal } from '../ui/DemoStubModal';

const shortcutIcons: Record<string, string> = {
  attendance: '🕐',
  expense: '💴',
  'meeting-room': '📅',
  'parts-order': '⚙️',
  'year-end-tax': '📝',
  helpdesk: '💬',
  payslip: '📄',
  'hr-request': '👤',
};

export function AppShortcutGrid() {
  const [openId, setOpenId] = useState<string | null>(null);
  const active = portalAppShortcuts.find((s) => s.id === openId);

  return (
    <section className="mb-8" data-testid="app-shortcuts">
      <h2 className="text-base font-semibold text-slate-900">社内アプリ</h2>
      <p className="mt-1 text-sm text-slate-600">よく使う業務システムへのショートカット</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {portalAppShortcuts.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="flex h-full min-h-[88px] w-full flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-4 text-center shadow-sm hover:border-slate-300 hover:bg-slate-50"
              data-testid={`shortcut-tile-${item.id}`}
              onClick={() => setOpenId(item.id)}
            >
              <span className="text-2xl" aria-hidden>
                {shortcutIcons[item.id] ?? '▢'}
              </span>
              <span className="mt-2 text-sm font-medium text-slate-900">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {active && (
        <DemoStubModal
          title={active.label}
          description={active.description}
          onClose={() => setOpenId(null)}
        />
      )}
    </section>
  );
}