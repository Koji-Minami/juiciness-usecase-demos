import { useEffect, useState } from 'react';
import { useJuicinessLab } from '../../lib/ui/lab/juicinessLabContext';

type OverlayLabel = {
  key: string;
  text: string;
  top: number;
  left: number;
};

function collectLabels(): OverlayLabel[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-specimen]'));
  const seen = new Set<string>();
  const placed: OverlayLabel[] = [];

  for (const node of nodes) {
    const raw = node.dataset.specimen;
    if (!raw || seen.has(raw)) continue;
    const [category, name, harm] = raw.split('|');
    if (!category || !name || !harm) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 8 && rect.height < 8) continue;
    seen.add(raw);

    let top = Math.max(8, rect.top - 22);
    const left = Math.min(window.innerWidth - 300, Math.max(8, rect.left));
    for (const prev of placed) {
      const overlapX = Math.abs(prev.left - left) < 280;
      const overlapY = Math.abs(prev.top - top) < 36;
      if (overlapX && overlapY) top = prev.top + 38;
    }
    placed.push({
      key: raw,
      text: `[${category}] ${name} — ${harm}`,
      top,
      left,
    });
  }

  return placed;
}

export function AnnotationLayer() {
  const { annotationMode } = useJuicinessLab();
  const [labels, setLabels] = useState<OverlayLabel[]>([]);

  useEffect(() => {
    if (!annotationMode) {
      setLabels([]);
      return;
    }
    const refresh = () => setLabels(collectLabels());
    refresh();
    const timer = window.setInterval(refresh, 250);
    window.addEventListener('scroll', refresh, true);
    window.addEventListener('resize', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', refresh, true);
      window.removeEventListener('resize', refresh);
    };
  }, [annotationMode]);

  if (!annotationMode) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true" data-testid="annotation-layer">
      {labels.map((label) => (
        <div
          key={label.key}
          className="absolute max-w-[292px] rounded-md border border-amber-400 bg-amber-50/95 px-2 py-1 text-[10px] leading-snug font-semibold text-amber-950 shadow-md"
          style={{ top: label.top, left: label.left }}
        >
          {label.text}
        </div>
      ))}
    </div>
  );
}
