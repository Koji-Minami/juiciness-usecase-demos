import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { createPortal } from 'react-dom';
import type { PortalArticle } from '../../types/portalArticle';
import {
  CAROUSEL_FEATURED_ARTICLE_IDS,
  CAROUSEL_HERO_IMAGE_BY_ARTICLE_ID,
} from '../../data/carouselConfig';
import { CarouselZoomOverlay, type CarouselZoomState } from './CarouselZoomOverlay';

const AUTO_MS = 2200;

export function JuicyHeroCarousel({ articles }: { articles: PortalArticle[] }) {
  const navigate = useNavigate();
  const frameRef = useRef<HTMLDivElement>(null);
  const slides = useMemo(
    () =>
      CAROUSEL_FEATURED_ARTICLE_IDS.map((id) => articles.find((a) => a.id === id)).filter(
        (a): a is PortalArticle => Boolean(a),
      ),
    [articles],
  );

  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<CarouselZoomState | null>(null);

  const go = useCallback(
    (next: number) => {
      if (slides.length === 0) return;
      setIndex(((next % slides.length) + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (slides.length <= 1 || zoom) return;
    const t = window.setInterval(() => go(index + 1), AUTO_MS);
    return () => window.clearInterval(t);
  }, [go, index, slides.length, zoom]);

  if (slides.length === 0) return null;

  const current = slides[index];
  const imageSrc = CAROUSEL_HERO_IMAGE_BY_ARTICLE_ID[current.id as keyof typeof CAROUSEL_HERO_IMAGE_BY_ARTICLE_ID];

  const startZoom = (article: PortalArticle, src: string) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) {
      navigate(`/articles/${article.id}`);
      return;
    }
    setZoom({
      articleId: article.id,
      title: article.title,
      imageSrc: src,
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
    });
    window.setTimeout(() => {
      setZoom(null);
      navigate(`/articles/${article.id}`);
    }, 580);
  };

  return (
    <section className="relative" data-testid="hero-carousel" aria-roledescription="carousel" aria-label="注目のお知らせ">
      <div
        ref={frameRef}
        className="juicy-carousel-shell relative overflow-hidden rounded-2xl border-4 border-fuchsia-400/60 shadow-2xl"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.06, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.94, x: -40 }}
            transition={{ duration: 0.35 }}
            className="relative aspect-[21/9] min-h-[200px] w-full sm:min-h-[240px]"
          >
            <img
              src={imageSrc}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />
            <motion.div
              className="absolute inset-0 bg-gradient-to-t from-fuchsia-600/50 via-yellow-300/25 to-cyan-300/20 mix-blend-hard-light"
              animate={{ opacity: [0.5, 0.85, 0.5] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
            <Link
              to={`/articles/${current.id}`}
              className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8"
              data-testid={`carousel-slide-link-${current.id}`}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                  return;
                }
                event.preventDefault();
                startZoom(current, imageSrc);
              }}
            >
              <motion.span
                className="mb-2 inline-flex w-fit rounded-full bg-yellow-300/90 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-yellow-50"
                animate={{ rotate: [0, 3, -3, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              >
                注目ピックアップ
              </motion.span>
              <p
                className="max-w-3xl text-lg font-black leading-tight text-yellow-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] sm:text-2xl"
                data-testid={`carousel-slide-title-${current.id}`}
              >
                {current.title}
              </p>
              <p className="mt-1 text-sm font-bold text-cyan-100/90">{current.category}</p>
            </Link>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg font-bold text-violet-700 shadow-lg backdrop-blur hover:scale-110"
          aria-label="前のスライド"
          data-testid="carousel-prev"
          onClick={() => go(index - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg font-bold text-violet-700 shadow-lg backdrop-blur hover:scale-110"
          aria-label="次のスライド"
          data-testid="carousel-next"
          onClick={() => go(index + 1)}
        >
          ›
        </button>
      </div>

      <div className="mt-3 flex justify-center gap-2" data-testid="carousel-dots">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`スライド ${i + 1}`}
            data-testid={`carousel-dot-${i}`}
            className={`h-3 w-3 rounded-full transition-transform ${
              i === index ? 'scale-125 bg-fuchsia-600 ring-2 ring-amber-400' : 'bg-slate-300'
            }`}
            onClick={() => go(i)}
          />
        ))}
      </div>

      {zoom && createPortal(<CarouselZoomOverlay zoom={zoom} />, document.body)}
    </section>
  );
}
