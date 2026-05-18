"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export default function Preloader() {
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [percent, setPercent] = useState(0);

  const icons = [
    { emoji: "🥤", label: "Brewing Drinks...", color: "var(--color-primary)" },
    { emoji: "🍔", label: "Grilling Burgers...", color: "var(--color-primary)" },
    { emoji: "🥟", label: "Frying Samosas...", color: "var(--color-primary)" },
    { emoji: "🍕", label: "Baking Pizza...", color: "var(--color-primary)" }
  ];

  useEffect(() => {
    // Cycle through icons
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % icons.length);
    }, 1500);

    // Update percentage smoothly
    const pInterval = setInterval(() => {
      setPercent(prev => {
        if (prev >= 100) return 100;
        const increment = prev < 80 ? 2 : 1;
        return Math.min(100, prev + increment);
      });
    }, 30);

    // Hide preloader
    const timeout = setTimeout(() => {
      setIsVisible(false);
    }, 1200);

    return () => {
      clearInterval(interval);
      clearInterval(pInterval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            scale: 1.05,
            filter: "blur(20px)",
            transition: { duration: 0.8, ease: "easeInOut" }
          }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Ambient Background Glow */}
          <motion.div 
            animate={{ 
              opacity: [0.05, 0.1, 0.05],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-[600px] h-[600px] rounded-full blur-[120px] bg-primary pointer-events-none"
          />

          <div className="relative w-40 h-40 flex items-center justify-center">
            {/* Outer Ring */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border border-primary/20 rounded-full"
            />
            
            {/* Icon */}
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ scale: 0.8, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.8, opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="text-7xl select-none"
              >
                {icons[index].emoji}
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 flex flex-col items-center z-10"
          >
            {/* Branded Tag */}
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-xs md:text-sm font-bold text-primary tracking-[0.4em] uppercase"
            >
              Smart Canteen
            </motion.p>

            {/* Transitioning Label */}
            <div className="h-10 mt-2 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={index}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.3 }}
                  className="text-sm text-text-main font-semibold"
                >
                  {icons[index].label}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Progress Bar */}
          <div className="absolute bottom-20 flex flex-col items-center gap-4">
            <span className="text-xs md:text-sm font-bold text-text-muted tracking-widest uppercase">
              Initializing {percent}%
            </span>
            
            <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                className="h-full bg-primary"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

