import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { portalCarouselFeatured } from '../../data/portalCarouselFeatured';
import { prefersReducedMotion } from '../../lib/ui/prefersReducedMotion';
import type { PortalArticle } from '../../types/portalArticle';
import { ImportanceBadge } from '../articles/ImportanceBadge';

const AUTO_MS = 6000;
const SWIPE_THRESHOLD_PX = 40;
const DRAG_START_PX = 8;

export function HeroCarousel({ articlesById }: { articlesById: Map<string, PortalArticle> }) {
  const slides = useMemo(
    () =>
      portalCarouselFeatured
        .map((feat) => {
          const article = articlesById.get(feat.articleId);
          if (!article) return null;
          return { ...feat, article };
        })
        .filter(Boolean) as Array<
        (typeof portalCarouselFeatured)[number] & { article: PortalArticle }
      >,
    [articlesById],
  );

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [animKey, setAnimKey] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? prefersReducedMotion() : false,
  );
  const len = slides.length;
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const draggedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const go = useCallback(
    (next: number, dir: 'next' | 'prev') => {
      if (len === 0) return;
      setDirection(dir);
      setIndex(((next % len) + len) % len);
      setAnimKey((k) => k + 1);
    },
    [len],
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (len <= 1 || hovered || focused || reducedMotion) return;
    const id = window.setInterval(() => {
      setDirection('next');
      setIndex((i) => (i + 1) % len);
      setAnimKey((k) => k + 1);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [len, hovered, focused, reducedMotion]);

  if (len === 0) return null;

  const active = slides[index];
  const slideAnimClass = reducedMotion
    ? 'carousel-slide-next'
    : direction === 'prev'
      ? 'carousel-slide-prev'
      : 'carousel-slide-next';

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    draggedRef.current = false;
    suppressClickRef.current = false;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const start = pointerStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) >= DRAG_START_PX) {
      draggedRef.current = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (draggedRef.current && Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      suppressClickRef.current = true;
      go(index + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev');
    } else if (draggedRef.current) {
      suppressClickRef.current = true;
    }
  }

  function onSlideClick(e: MouseEvent<HTMLAnchorElement>) {
    if (suppressClickRef.current || draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
      draggedRef.current = false;
    }
  }

  return (
    <section
      className="relative mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      data-testid="hero-carousel"
      aria-roledescription="carousel"
      aria-label="注目のお知らせ"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div
        className="relative aspect-[1200/420] w-full touch-pan-y bg-slate-100"
        data-testid="carousel-frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          if (draggedRef.current) {
            suppressClickRef.current = true;
          }
          pointerStartRef.current = null;
          draggedRef.current = false;
        }}
      >
        {slides.map((slide, i) => {
          const activeSlide = i === index;
          return (
            <div
              className={`absolute inset-0 ${
                activeSlide
                  ? animKey === 0
                    ? ''
                    : slideAnimClass
                  : 'pointer-events-none opacity-0'
              }`}
              data-testid={`carousel-slide-${i}`}
              data-active={activeSlide ? 'true' : 'false'}
              aria-hidden={!activeSlide}
              key={`${slide.articleId}-${activeSlide ? animKey : 'idle'}`}
            >
              <Link
                to={`/articles/${slide.article.id}`}
                className="carousel-slide-hit group absolute inset-0 block cursor-pointer"
                data-testid={activeSlide ? `carousel-link-${slide.article.id}` : undefined}
                tabIndex={activeSlide ? 0 : -1}
                draggable={false}
                aria-label={`${slide.article.title} の詳細を開く`}
                onClick={onSlideClick}
              >
                <img
                  src={`/${slide.imageFile}`}
                  alt={slide.imageAlt}
                  className="h-full w-full object-cover object-top"
                  data-testid={`carousel-image-${slide.articleId}`}
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/25 to-transparent transition-colors duration-[120ms] group-hover:from-slate-900/85 group-hover:via-slate-900/35" />
                <SlideCaption slide={slide} visible={activeSlide} />
              </Link>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="ui-press absolute left-2 top-1/2 z-10 -mt-5 rounded-full border border-white/40 bg-slate-900/50 px-3 py-2 text-lg text-white hover:bg-slate-900/70"
        aria-label="前のスライド"
        data-testid="carousel-prev"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          go(index - 1, 'prev');
        }}
      >
        ‹
      </button>
      <button
        type="button"
        className="ui-press absolute right-2 top-1/2 z-10 -mt-5 rounded-full border border-white/40 bg-slate-900/50 px-3 py-2 text-lg text-white hover:bg-slate-900/70"
        aria-label="次のスライド"
        data-testid="carousel-next"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          go(index + 1, 'next');
        }}
      >
        ›
      </button>

      <div className="absolute bottom-3 left-0 right-0 z-10 flex justify-center gap-2" data-testid="carousel-dots">
        {slides.map((slide, i) => (
          <button
            key={slide.articleId}
            type="button"
            aria-label={`スライド ${i + 1}`}
            data-testid={`carousel-dot-${i}`}
            aria-current={i === index}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              go(i, i >= index ? 'next' : 'prev');
            }}
            className={`ui-press h-2.5 w-2.5 rounded-full border border-white/80 transition-colors duration-[180ms] ${
              i === index ? 'bg-white' : 'bg-white/35 hover:bg-white/60'
            }`}
          />
        ))}
      </div>

      <p className="sr-only" data-testid="carousel-active-article-id">
        {active.article.id}
      </p>
    </section>
  );
}

function SlideCaption({
  slide,
  visible,
}: {
  slide: { article: PortalArticle; imageAlt: string };
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <p className="pointer-events-none absolute bottom-12 left-4 right-16 max-w-3xl sm:left-6">
      <span className="mb-2 flex flex-wrap items-center gap-2">
        <ImportanceBadge importance={slide.article.importance} />
        <span className="text-xs font-medium text-slate-200">{slide.article.category}</span>
      </span>
      <span className="block text-lg font-semibold leading-snug text-white group-hover:underline sm:text-xl">
        {slide.article.title}
      </span>
    </p>
  );
}
