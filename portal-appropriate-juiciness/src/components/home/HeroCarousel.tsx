import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalCarouselFeatured } from '../../data/portalCarouselFeatured';
import { prefersReducedMotion } from '../../lib/ui/prefersReducedMotion';
import type { PortalArticle } from '../../types/portalArticle';
import { ImportanceBadge } from '../articles/ImportanceBadge';

const AUTO_MS = 6000;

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
        className="relative aspect-[1200/420] w-full bg-slate-100"
        data-testid="carousel-frame"
      >
        {slides.map((slide, i) => (
          <div
            className={`absolute inset-0 ${
              i === index
                ? animKey === 0
                  ? ''
                  : slideAnimClass
                : 'pointer-events-none opacity-0'
            }`}
            data-testid={`carousel-slide-${i}`}
            data-active={i === index ? 'true' : 'false'}
            aria-hidden={i !== index}
            key={`${slide.articleId}-${i === index ? animKey : 'idle'}`}
          >
            <img
              src={`/${slide.imageFile}`}
              alt={slide.imageAlt}
              className="h-full w-full object-cover object-top"
              data-testid={`carousel-image-${slide.articleId}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/25 to-transparent" />
            <SlideCaption slide={slide} visible={i === index} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="ui-press absolute left-2 top-1/2 z-10 -mt-5 rounded-full border border-white/40 bg-slate-900/50 px-3 py-2 text-lg text-white hover:bg-slate-900/70"
        aria-label="前のスライド"
        data-testid="carousel-prev"
        onClick={() => go(index - 1, 'prev')}
      >
        ‹
      </button>
      <button
        type="button"
        className="ui-press absolute right-2 top-1/2 z-10 -mt-5 rounded-full border border-white/40 bg-slate-900/50 px-3 py-2 text-lg text-white hover:bg-slate-900/70"
        aria-label="次のスライド"
        data-testid="carousel-next"
        onClick={() => go(index + 1, 'next')}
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
            onClick={() => go(i, i >= index ? 'next' : 'prev')}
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
    <p className="absolute bottom-12 left-4 right-16 max-w-3xl sm:left-6">
      <span className="mb-2 flex flex-wrap items-center gap-2">
        <ImportanceBadge importance={slide.article.importance} />
        <span className="text-xs font-medium text-slate-200">{slide.article.category}</span>
      </span>
      <Link
        to={`/articles/${slide.article.id}`}
        className="block text-lg font-semibold leading-snug text-white hover:underline sm:text-xl"
        data-testid={`carousel-link-${slide.article.id}`}
      >
        {slide.article.title}
      </Link>
    </p>
  );
}
