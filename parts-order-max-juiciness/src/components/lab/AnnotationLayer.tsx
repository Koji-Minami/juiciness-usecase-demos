import { useEffect, useState } from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import { translateSpecimen } from '../../i18n/specimens';
import { useJuicinessLab } from '../../lib/ui/lab/juicinessLabContext';

type OverlayLabel = {
  key: string;
  text: string;
  index: number;
  pinTop: number;
  pinLeft: number;
};

type Box = { top: number; left: number; right: number; bottom: number };

const RAIL_WIDTH = 292;
const PIN = 18;
const GAP = 3;

function pinBox(top: number, left: number): Box {
  return { top, left, right: left + PIN, bottom: top + PIN };
}

function overlaps(a: Box, b: Box, gap = 0) {
  return a.left < b.right + gap && a.right + gap > b.left && a.top < b.bottom + gap && a.bottom + gap > b.top;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function contentBoxes(): Box[] {
  return Array.from(document.querySelectorAll<HTMLElement>('h1, h2, p, button, a, input, select, textarea, th'))
    .map((node) => node.getBoundingClientRect())
    .filter((rect) => rect.width >= 8 && rect.height >= 8 && rect.bottom > 0 && rect.top < window.innerHeight);
}

function placePin(
  rect: DOMRect,
  placed: OverlayLabel[],
  avoid: Box[],
  railLeft: number,
): { pinTop: number; pinLeft: number } {
  const maxLeft = Math.max(4, railLeft - PIN - 4);
  const maxTop = Math.max(4, window.innerHeight - PIN - 4);

  const rawCandidates = [
    { top: rect.top - PIN - GAP, left: rect.left },
    { top: rect.top - PIN - GAP, left: rect.left - PIN - GAP },
    { top: rect.top, left: rect.left - PIN - GAP },
    { top: rect.top - PIN - GAP, left: rect.right - PIN },
    { top: rect.top, left: rect.right + GAP },
    { top: rect.bottom + GAP, left: rect.left },
    { top: rect.bottom + GAP, left: rect.right - PIN },
    { top: rect.top + GAP, left: Math.min(rect.right, railLeft) - PIN - GAP },
    { top: Math.min(rect.bottom, window.innerHeight) - PIN - GAP, left: rect.left - PIN - GAP },
  ];

  const candidates = rawCandidates.map((candidate) => ({
    top: clamp(candidate.top, 4, maxTop),
    left: clamp(candidate.left, 4, maxLeft),
  }));

  const blocked = (top: number, left: number) => {
    const box = pinBox(top, left);
    if (avoid.some((other) => overlaps(box, other, 1))) return true;
    return placed.some((prev) => overlaps(box, pinBox(prev.pinTop, prev.pinLeft), 2));
  };

  for (const candidate of candidates) {
    if (!blocked(candidate.top, candidate.left)) return { pinTop: candidate.top, pinLeft: candidate.left };
  }

  let pinTop = clamp(rect.top - PIN - GAP, 4, maxTop);
  let pinLeft = clamp(Math.min(rect.right, railLeft) - PIN - GAP, 4, maxLeft);
  for (let step = 0; step < 64; step += 1) {
    if (!blocked(pinTop, pinLeft)) return { pinTop, pinLeft };
    pinLeft -= PIN + GAP;
    if (pinLeft < 4) {
      pinLeft = maxLeft;
      pinTop = clamp(pinTop + PIN + GAP, 4, maxTop);
    }
  }

  return { pinTop: clamp(rect.top, 4, maxTop), pinLeft: clamp(rect.left, 4, maxLeft) };
}

function collectLabels(): OverlayLabel[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-specimen]'));
  const seen = new Set<string>();
  const placed: OverlayLabel[] = [];
  const railLeft = window.innerWidth - RAIL_WIDTH;
  const avoid: Box[] = contentBoxes();

  for (const selector of ['[data-testid="juiciness-meter"]', '[data-testid="annotation-mode-toggle"]']) {
    const box = document.querySelector<HTMLElement>(selector)?.getBoundingClientRect();
    if (box) avoid.push(box);
  }

  let index = 0;

  for (const node of nodes) {
    const raw = node.dataset.specimen;
    if (!raw || seen.has(raw)) continue;
    const [category, name, harm] = raw.split('|');
    if (!category || !name || !harm) continue;
    const rect = node.getBoundingClientRect();
    if (rect.bottom < 8 || rect.top > window.innerHeight - 8 || rect.width < 8 || rect.height < 8) continue;
    seen.add(raw);
    index += 1;

    if (rect.left >= railLeft - 4) {
      placed.push({
        key: raw,
        text: `[${category}] ${name} — ${harm}`,
        index,
        pinTop: -40,
        pinLeft: -40,
      });
      continue;
    }

    const { pinTop, pinLeft } = placePin(rect, placed, avoid, railLeft);
    placed.push({
      key: raw,
      text: `[${category}] ${name} — ${harm}`,
      index,
      pinTop,
      pinLeft,
    });
  }

  return placed;
}

export function AnnotationLayer() {
  const { annotationMode, waitMs, infiniteCount, celebrationCount } = useJuicinessLab();
  const { t, locale } = useLocale();
  const [labels, setLabels] = useState<OverlayLabel[]>([]);

  useEffect(() => {
    if (!annotationMode) {
      setLabels([]);
      document.body.style.paddingRight = '';
      return;
    }
    document.body.style.paddingRight = `${RAIL_WIDTH}px`;
    const refresh = () =>
      setLabels(
        collectLabels().map((item) => {
          const [category, name, harm] = item.key.split('|');
          return {
            ...item,
            text: `[${translateSpecimen(locale, category)}] ${translateSpecimen(locale, name)} — ${translateSpecimen(locale, harm)}`,
          };
        }),
      );
    refresh();
    const timer = window.setInterval(refresh, 250);
    window.addEventListener('scroll', refresh, true);
    window.addEventListener('resize', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', refresh, true);
      window.removeEventListener('resize', refresh);
      document.body.style.paddingRight = '';
    };
  }, [annotationMode, locale]);

  if (!annotationMode) return null;

  const visiblePins = labels.filter((label) => label.pinTop >= 0 && label.pinLeft >= 0);

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true" data-testid="annotation-layer">
      {visiblePins.map((label) => (
        <span
          key={`pin-${label.key}`}
          className="absolute flex h-[18px] w-[18px] items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-white shadow"
          style={{ top: label.pinTop, left: label.pinLeft }}
        >
          {label.index}
        </span>
      ))}
      <aside className="absolute top-0 right-0 z-[83] flex h-full w-[292px] flex-col border-l border-amber-300 bg-amber-50/95 p-3 pb-20 shadow-xl">
        <p className="text-[11px] font-black text-amber-950">{t('lab.annotation')}</p>
        <p className="mb-2 text-[10px] leading-snug text-amber-900">{t('lab.annotationLead')}</p>
        <div
          className="relative z-[84] mb-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] leading-relaxed text-slate-800"
          data-testid="juiciness-meter"
          data-specimen="注意の競合|演出メーター常時表示|作業中も計測値が視界の端で主張し続ける"
        >
          <p>
            {t('lab.waitMs')} <span className="font-bold tabular-nums">{waitMs}</span> ms
          </p>
          <p>
            {t('lab.infinite')} <span className="font-bold tabular-nums">{infiniteCount}</span> {t('lab.infiniteUnit')}
          </p>
          <p>
            {t('lab.celebrations')} <span className="font-bold tabular-nums">{celebrationCount}</span> {t('lab.celebrationUnit')}
          </p>
        </div>
        <ol className="min-h-0 flex-1 space-y-1.5 overflow-auto">
          {labels.map((label) => (
            <li
              key={label.key}
              className="rounded-md border border-amber-400 bg-white/90 px-2 py-1 text-[10px] leading-snug font-semibold text-amber-950"
            >
              <span className="mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-black text-white">
                {label.index}
              </span>
              {label.text}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
