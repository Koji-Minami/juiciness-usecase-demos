import { useCallback, useRef, useState } from 'react';
import { portalAppShortcuts } from '../../data/appShortcuts';
import { DemoStubModal } from '../ui/DemoStubModal';
import { ShortcutLaunchCutIn } from '../ui/ShortcutLaunchCutIn';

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
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const busyRef = useRef(false);
  const launchingIdRef = useRef<string | null>(null);

  const launching = portalAppShortcuts.find((s) => s.id === launchingId);
  const active = portalAppShortcuts.find((s) => s.id === openId);

  const startLaunch = useCallback((id: string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    launchingIdRef.current = id;
    setLaunchingId(id);
  }, []);

  const handleComplete = useCallback(() => {
    const id = launchingIdRef.current;
    launchingIdRef.current = null;
    setLaunchingId(null);
    if (id) setOpenId(id);
  }, []);

  const handleCancel = useCallback(() => {
    busyRef.current = false;
    launchingIdRef.current = null;
    setLaunchingId(null);
  }, []);

  const handleCloseModal = useCallback(() => {
    busyRef.current = false;
    setOpenId(null);
  }, []);

  return (
    <section className="mb-8" data-testid="app-shortcuts">
      <h2 className="text-base font-semibold text-slate-900">社内アプリ</h2>
      <p className="mt-1 text-sm text-slate-600">よく使う業務システムへのショートカット</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {portalAppShortcuts.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="shortcut-tile flex h-full min-h-[88px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-4 text-center shadow-(--ui-shadow-rest) hover:border-slate-300 hover:shadow-(--ui-shadow-lift)"
              data-testid={`shortcut-tile-${item.id}`}
              onClick={() => startLaunch(item.id)}
            >
              <span className="text-2xl" aria-hidden>
                {shortcutIcons[item.id] ?? '▢'}
              </span>
              <span className="mt-2 text-sm font-medium text-slate-900">{item.label}</span>
              <span className="mt-1 line-clamp-1 text-xs text-slate-500">{item.description}</span>
            </button>
          </li>
        ))}
      </ul>
      {launching && (
        <ShortcutLaunchCutIn
          icon={shortcutIcons[launching.id] ?? '▢'}
          label={launching.label}
          description={launching.description}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
      )}
      {active && (
        <DemoStubModal
          title={active.label}
          description={active.description}
          onClose={handleCloseModal}
        />
      )}
    </section>
  );
}
