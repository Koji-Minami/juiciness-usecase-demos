import { useCallback, useState } from 'react';
import { LOADING_MS } from './motionTokens';

export function useConfirmCutin() {
  const [busy, setBusy] = useState(false);
  const [cutin, setCutin] = useState<{ title: string; subtitle?: string } | null>(null);

  const run = useCallback(async (title: string, action: () => void, subtitle?: string) => {
    if (busy) return;
    setBusy(true);
    setCutin({ title, subtitle });
    await new Promise((resolve) => window.setTimeout(resolve, LOADING_MS));
    action();
    setCutin(null);
    setBusy(false);
  }, [busy]);

  return { busy, cutin, run };
}
