import { motion } from 'motion/react';
import { portalShortcuts } from '../../data/portalShortcuts';

const tileMotion = [
  { scale: 1.08, rotate: -2, y: -4 },
  { scale: 0.92, rotate: 3, y: 2 },
  { scale: 1.12, rotate: -4, y: -6 },
  { scale: 0.95, rotate: 2, y: 0 },
  { scale: 1.05, rotate: -1, y: -3 },
  { scale: 1.1, rotate: 4, y: 4 },
  { scale: 0.9, rotate: -3, y: -2 },
  { scale: 1.15, rotate: 1, y: -5 },
];

const tileColors = [
  'from-rose-400 to-orange-500',
  'from-sky-400 to-indigo-600',
  'from-lime-400 to-emerald-600',
  'from-violet-400 to-fuchsia-600',
  'from-amber-300 to-yellow-500',
  'from-cyan-400 to-blue-600',
  'from-pink-400 to-rose-600',
  'from-teal-400 to-green-600',
];

export function JuicyAppShortcuts({ onShortcutClick }: { onShortcutClick: (label: string) => void }) {
  return (
    <section data-testid="app-shortcuts" className="space-y-3">
      <motion.h2
        className="text-lg font-bold text-slate-900"
        animate={{ x: [0, 4, 0] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      >
        社内アプリ・よく使うメニュー
      </motion.h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {portalShortcuts.map((item, i) => (
          <motion.li key={item.id}>
            <motion.button
              type="button"
              data-testid={`shortcut-${item.id}`}
              onClick={() => onShortcutClick(item.label)}
              animate={{
                scale: [tileMotion[i].scale, tileMotion[i].scale * 1.04, tileMotion[i].scale],
                rotate: [tileMotion[i].rotate, -tileMotion[i].rotate, tileMotion[i].rotate],
                y: [tileMotion[i].y, tileMotion[i].y - 3, tileMotion[i].y],
              }}
              transition={{ duration: 1.2 + (i % 4) * 0.15, repeat: Infinity, ease: 'easeInOut' }}
              className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-white/50 bg-gradient-to-br ${tileColors[i]} p-4 text-center text-white shadow-xl`}
            >
              <span className="text-3xl" aria-hidden>
                {item.icon}
              </span>
              <span className="mt-2 text-sm font-black">{item.label}</span>
              <span className="mt-0.5 text-[10px] font-medium opacity-90">{item.description}</span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}