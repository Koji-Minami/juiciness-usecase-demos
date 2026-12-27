import { motion } from 'motion/react';

export type CarouselZoomState = {
  articleId: string;
  title: string;
  imageSrc: string;
  rect: { top: number; left: number; width: number; height: number };
};

/** やりすぎ演出: カルーセルから記事詳細へズームインする。 */
export function CarouselZoomOverlay({ zoom }: { zoom: CarouselZoomState }) {
  return (
    <motion.div
      className="fixed z-[65] overflow-hidden bg-slate-950"
      data-testid="carousel-zoom-overlay"
      initial={{
        top: zoom.rect.top,
        left: zoom.rect.left,
        width: zoom.rect.width,
        height: zoom.rect.height,
        borderRadius: 16,
      }}
      animate={{
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        borderRadius: 0,
      }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.img
        src={zoom.imageSrc}
        alt=""
        className="h-full w-full object-cover"
        initial={{ scale: 1 }}
        animate={{ scale: 1.35 }}
        transition={{ duration: 0.55, ease: 'easeIn' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-fuchsia-900/70 via-transparent to-cyan-400/20" />
      <p className="absolute bottom-10 left-8 right-8 text-2xl font-black text-white drop-shadow-lg">
        {zoom.title}
      </p>
    </motion.div>
  );
}
