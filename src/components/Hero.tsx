import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { FALLBACK_IMAGE } from '../lib/format';

const HERO_SLIDES = [
  {
    id: 1,
    title: 'NovaCore Arc 15',
    subtitle: 'BUILT FOR DEEP WORK',
    description:
      'A 15.6-inch 2.8K OLED workstation laptop powered by the Vektor X7 processor, 24GB memory, and silent dual-vapor cooling.',
    buttonText: 'Explore Arc 15',
    linkPage: 'product-details' as const,
    linkId: 'novacore-arc-15-creator-laptop',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 2,
    title: 'NovaCore Terra 5G',
    subtitle: 'TITANIUM FRAME FLAGSHIP',
    description:
      'Engineered with a matte titanium frame, 50MP triple-lens camera system, dual-SIM 5G support for Indian bands, and 80W fast charging.',
    buttonText: 'View Terra 5G',
    linkPage: 'product-details' as const,
    linkId: 'novacore-terra-5g-smartphone',
    image:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 3,
    title: 'Aurelia Winter Capsule',
    subtitle: 'MERINO & CASHMERE BLEND',
    description:
      'Clean silhouettes tailored from responsibly sourced merino wool and breathable linings designed for effortless layering.',
    buttonText: 'Shop Apparel',
    linkPage: 'products' as const,
    linkId: 'apparel',
    image:
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1400&q=80',
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const { navigateTo } = useNavigation();

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const active = HERO_SLIDES[current];

  return (
    <section
      aria-label="Featured collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="relative min-h-[460px] sm:min-h-[560px] w-full overflow-hidden bg-neutral-950 font-sans flex items-center"
    >
      {/* BACKGROUND IMAGES */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 0.58, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={active.image}
            alt={active.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
        </motion.div>
      </AnimatePresence>

      {/* PREV / NEXT CONTROLS */}
      <button
        type="button"
        onClick={handlePrev}
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white border border-white/15 cursor-pointer z-20 backdrop-blur-sm transition focus:outline-none focus:ring-2 focus:ring-white/60"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white border border-white/15 cursor-pointer z-20 backdrop-blur-sm transition focus:outline-none focus:ring-2 focus:ring-white/60"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* TEXT CONTENT (padded horizontally so arrows never overlap text on 360px screens) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-14 sm:px-16 lg:px-20 py-14 text-left text-white">
        <div className="max-w-xl space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="space-y-3"
            >
              <span className="font-mono text-[11px] font-bold tracking-widest text-neutral-300 uppercase block">
                {active.subtitle}
              </span>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] break-words">
                {active.title}
              </h1>

              <p className="text-sm sm:text-base text-neutral-200 font-light leading-relaxed max-w-lg">
                {active.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (active.linkPage === 'product-details') {
                  navigateTo('product-details', { productId: active.linkId });
                } else {
                  navigateTo('products', { categorySlug: active.linkId });
                }
              }}
              className="bg-white text-neutral-950 px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 hover:bg-neutral-100 transition shadow-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              {active.buttonText}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('products')}
              className="bg-white/10 text-white border border-white/25 px-5 py-3 rounded-full text-sm font-semibold hover:bg-white/20 transition cursor-pointer backdrop-blur-sm"
            >
              Shop All
            </button>
          </div>
        </div>
      </div>

      {/* SLIDE INDICATORS */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center space-x-2 z-20">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            type="button"
            key={slide.id}
            onClick={() => setCurrent(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === current ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            aria-current={idx === current ? 'true' : undefined}
          />
        ))}
      </div>
    </section>
  );
}
