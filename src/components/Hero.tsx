import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

const HERO_SLIDES = [
  {
    id: 1,
    title: "NovaBook Pro 16",
    subtitle: "PERFORMANCE REDEFINED",
    description: "Packed with the new M3 Max architecture, stunning Mini-LED display, and silent engineering. Built exclusively for peak workflows.",
    buttonText: "Discover NovaBook",
    linkPage: "product-details" as const,
    linkId: "prod-novabook",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
    theme: "light",
  },
  {
    id: 2,
    title: "NovaPhone 15 Ultra",
    subtitle: "AEROSPACE GRADE TITANIUM",
    description: "The thinnest titanium contour ever. Housing an state-of-the-art 48MP zoom lens. Innovation in its purest raw form.",
    buttonText: "Shop Titanium",
    linkPage: "product-details" as const,
    linkId: "prod-novaphone",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80",
    theme: "dark",
  },
  {
    id: 3,
    title: "The Italian Cashmere",
    subtitle: "WINTER CAPSULE 2026",
    description: "Timeless tailoring meets double-brushed virgin cashmere. Designed for those who value structure, warmth, and absolute minimalism.",
    buttonText: "Browse Apparel",
    linkPage: "products" as const,
    linkId: "apparel",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=80",
    theme: "light",
  }
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const { navigateTo } = useNavigation();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const active = HERO_SLIDES[current];

  return (
    <div className="relative h-[480px] sm:h-[600px] w-full overflow-hidden bg-neutral-950 font-sans">
      {/* BACKGROUND IMAGES */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.6, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={active.image}
            alt={active.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80';
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* CONTROLS */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 cursor-pointer z-20 backdrop-blur-sm transition"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 cursor-pointer z-20 backdrop-blur-sm transition"
        aria-label="Next Slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* TEXT CONTENT */}
      <div className="absolute inset-0 flex items-center z-10">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 text-left text-white">
          <div className="max-w-xl space-y-4 sm:space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="space-y-3"
              >
                <span className="font-mono text-xs font-bold tracking-widest text-neutral-300 uppercase block">
                  {active.subtitle}
                </span>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                  {active.title}
                </h1>
                
                <p className="text-sm sm:text-lg text-neutral-300 font-light leading-relaxed">
                  {active.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="pt-2"
            >
              <button
                onClick={() => {
                  if (active.linkPage === 'product-details') {
                    navigateTo('product-details', { productId: active.linkId });
                  } else {
                    navigateTo('products', { categorySlug: active.linkId });
                  }
                }}
                className="bg-white text-neutral-950 px-6 py-3 rounded-full text-sm font-semibold flex items-center gap-2 hover:bg-neutral-100 transition shadow-lg cursor-pointer border border-transparent hover:border-white/20"
              >
                {active.buttonText}
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* INDICATORS */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
        {HERO_SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === current ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
