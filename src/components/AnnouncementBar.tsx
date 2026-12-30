import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

const MESSAGES = [
  'Free standard shipping across India on orders of ₹999 or more.',
  'Use code WELCOME500 for ₹500 off orders above ₹2,499.',
  'Transparent INR pricing with GST invoice on every order.',
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-neutral-900 text-neutral-100 text-xs py-2 px-4 flex items-center justify-center font-mono overflow-hidden h-8 relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="text-center tracking-tight truncate max-w-full"
        >
          {MESSAGES[index]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
