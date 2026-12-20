import confetti from 'canvas-confetti';

type CelebrationListener = () => void;

const listeners = new Set<CelebrationListener>();

export function onCelebration(listener: CelebrationListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyCelebration() {
  listeners.forEach((listener) => listener());
}

function defaultOrigin() {
  return { y: 0.65, x: 0.5 };
}

const palette = ['#2563eb', '#7c3aed', '#22c55e', '#f472b6', '#ffffff'];

/** 節目の祝福。reduced-motion でも止めない標本仕様。 */
export function burstCelebration(variant: 'submit' | 'approval' | 'inspection' = 'submit') {
  const colors =
    variant === 'inspection' ? ['#0ea5e9', '#22c55e', '#fbbf24', '#ffffff'] : palette;

  notifyCelebration();

  void confetti({
    particleCount: variant === 'submit' ? 120 : 80,
    spread: 72,
    startVelocity: variant === 'submit' ? 48 : 36,
    origin: defaultOrigin(),
    colors,
    disableForReducedMotion: false,
    zIndex: 9999,
  });

  if (variant === 'submit') {
    window.setTimeout(() => {
      void confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors,
        disableForReducedMotion: false,
        zIndex: 9999,
      });
      void confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors,
        disableForReducedMotion: false,
        zIndex: 9999,
      });
    }, 180);
  }
}

/** 下書き保存・チェック・フィルタなど、些細な操作向けの紙吹雪。 */
export function burstMinorCelebration() {
  notifyCelebration();
  void confetti({
    particleCount: 46,
    spread: 64,
    startVelocity: 32,
    origin: defaultOrigin(),
    colors: palette,
    disableForReducedMotion: false,
    zIndex: 9999,
  });
}