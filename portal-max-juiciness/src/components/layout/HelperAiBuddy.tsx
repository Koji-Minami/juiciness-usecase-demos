import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const LINES = [
  'きょうの注目、いっしょに見よ？',
  '検索窓、つかってみる？',
  '未読がのこってるかも！',
  'ショートカット、おしてみて！',
  '右下からずっと応援してるよ〜',
  'カルーセル、拡大しちゃうよ？',
];

/** やりすぎ演出: 右下をうろつき、吹き出しで話しかけ続けるスクリプト演出。外部 API は使わない。 */
export function HelperAiBuddy() {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIndex((i) => (i + 1) % LINES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      className="pointer-events-none fixed bottom-4 right-4 z-[45] flex max-w-[16rem] flex-col items-end gap-2"
      data-testid="helper-ai-buddy"
      animate={{
        x: [0, -18, 10, -8, 0],
        y: [0, -14, 6, -10, 0],
        rotate: [0, -4, 3, -2, 0],
      }}
      transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.p
        key={LINES[lineIndex]}
        initial={{ opacity: 0, y: 8, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="rounded-2xl rounded-br-sm border-2 border-fuchsia-400 bg-white px-3 py-2 text-xs font-bold leading-snug text-slate-800 shadow-lg"
        data-testid="helper-ai-bubble"
      >
        {LINES[lineIndex]}
      </motion.p>
      <motion.div
        className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-500 text-2xl shadow-xl ring-4 ring-white"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
        aria-hidden
      >
        🤖
        <span className="absolute -left-1 top-2 h-2.5 w-2.5 rounded-full bg-white" />
        <span className="absolute -right-1 top-3 h-2 w-2 rounded-full bg-amber-200" />
      </motion.div>
      <p className="sr-only">お助けキャラクターが話しかけています</p>
    </motion.div>
  );
}
