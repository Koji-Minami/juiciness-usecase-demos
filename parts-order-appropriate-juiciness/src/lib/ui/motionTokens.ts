export const tactileEaseOut = [0.22, 1, 0.36, 1] as const;
export const tactileEaseInOut = [0.4, 0, 0.2, 1] as const;

export const enterTransition = {
  duration: 0.18,
  ease: tactileEaseOut,
};

export const stepTransition = {
  duration: 0.16,
  ease: tactileEaseOut,
};

export const modalTransition = {
  duration: 0.16,
  ease: tactileEaseOut,
};

export const LOADING_MS = 350;
export const NUDGE_MS = 240;
export const NUDGE_A_COOLDOWN_MS = 1500;
export const NUDGE_B_COOLDOWN_MS = 2000;
export const NUDGE_A_THEN_B_SKIP_MS = 600;
export const COMPLETION_BANNER_MS = 4000;
