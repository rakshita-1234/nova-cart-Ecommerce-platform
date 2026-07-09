import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

const MESSAGES = [
  "Complimentary worldwide shipping on orders over $150.",
  "Discover NovaBook Pro 16: Engineered for peak engineering.",
  "Premium design, seamless utility. Welcome to the future of commerce."
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-neutral-900 text-neutral-100 text-xs py-2 px-4 flex items-center justify-center font-mono select-none overflow-hidden h-8 relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -15, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="text-center tracking-tight"
        >
          {MESSAGES[index]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
