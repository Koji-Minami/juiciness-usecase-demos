import confetti from 'canvas-confetti';

/** Max 版：記事を開いたときなど、軽い祝福エフェクト（演出過多の比較用）。 */
export function burstPortalSparkle() {
  void confetti({
    particleCount: 55,
    spread: 58,
    startVelocity: 28,
    origin: { y: 0.55, x: 0.5 },
    colors: ['#2563eb', '#7c3aed', '#f472b6', '#fbbf24', '#ffffff'],
    disableForReducedMotion: false,
    zIndex: 9999,
  });
}