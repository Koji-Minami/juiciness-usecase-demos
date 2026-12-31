import type { KeyboardEvent, MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';

const INTERACTIVE_SELECTOR = 'a, button, input, select, textarea, [role="button"]';

export function useClickableRow(to: string) {
  const navigate = useNavigate();

  const open = () => {
    void navigate(to);
  };

  return {
    tabIndex: 0 as const,
    onClick: (event: MouseEvent<HTMLTableRowElement>) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) return;
      open();
    },
    onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (event.key !== 'Enter') return;
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      open();
    },
  };
}
