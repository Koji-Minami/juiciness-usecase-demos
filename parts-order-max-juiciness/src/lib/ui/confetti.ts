import confetti from 'canvas-confetti';

function defaultOrigin() {
  return { y: 0.65, x: 0.5 };
}

/** 申請送信・マイルストーン達成向けの華やかな紙吹雪（読みやすさ優先の明るい配色）。 */
export function burstCelebration(variant: 'submit' | 'approval' | 'inspection' = 'submit') {
  const palette =
    variant === 'inspection'
      ? ['#0ea5e9', '#22c55e', '#fbbf24', '#ffffff']
      : ['#2563eb', '#7c3aed', '#22c55e', '#f472b6', '#ffffff'];

  void confetti({
    particleCount: variant === 'submit' ? 120 : 80,
    spread: 72,
    startVelocity: variant === 'submit' ? 48 : 36,
    origin: defaultOrigin(),
    colors: palette,
    disableForReducedMotion: true,
    zIndex: 9999,
  });

  if (variant === 'submit') {
    window.setTimeout(() => {
      void confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: palette,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
      void confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: palette,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
    }, 180);
  }
}