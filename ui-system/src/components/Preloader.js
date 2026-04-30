"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export default function Preloader() {
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [percent, setPercent] = useState(0);

  const icons = [
    { emoji: "🥤", label: "Brewing Drinks...", color: "#00d2ff" },
    { emoji: "🍔", label: "Grilling Burgers...", color: "#ff9f43" },
    { emoji: "🥟", label: "Frying Samosas...", color: "#feca57" },
    { emoji: "🍕", label: "Baking Pizza...", color: "#ff6b6b" }
  ];

  useEffect(() => {
    // Cycle through icons every 1.5 seconds for a more relaxed feel
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % icons.length);
    }, 1500);

    // Update percentage smoothly
    const pInterval = setInterval(() => {
      setPercent(prev => {
        if (prev >= 100) return 100;
        // Faster start, slower finish
        const increment = prev < 80 ? 1 : 0.5;
        return Math.min(100, prev + increment);
      });
    }, 40);

    // Hide preloader after 5 seconds to ensure students see the work
    const timeout = setTimeout(() => {
      setIsVisible(false);
    }, 5500);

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
            transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] }
          }}
          className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Ambient Background Glow - more subtle and expansive */}
          <motion.div 
            animate={{ 
              backgroundColor: icons[index].color,
              opacity: [0.03, 0.08, 0.03],
              scale: [1, 1.3, 1]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-[800px] h-[800px] rounded-full blur-[150px] pointer-events-none"
          />

          <div className="relative w-48 h-48 flex items-center justify-center">
            {/* Double Outer Rings for depth */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-[1px] border-dashed border-primary/20 rounded-full"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-6 border-[1px] border-primary/5 rounded-full"
            />
            
            {/* The Transformer Icon */}
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ scale: 0, opacity: 0, rotate: -45, y: 10 }}
                animate={{ 
                  scale: [0, 1.1, 1], 
                  opacity: 1, 
                  rotate: 0, 
                  y: 0 
                }}
                exit={{ 
                  scale: 0.5, 
                  opacity: 0, 
                  rotate: 45, 
                  y: -10,
                  transition: { duration: 0.4 }
                }}
                transition={{ 
                  duration: 0.6, 
                  ease: "easeOut"
                }}
                className="text-8xl select-none"
              >
                <motion.span
                  animate={{ 
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{ display: 'inline-block' }}
                >
                  {icons[index].emoji}
                </motion.span>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 flex flex-col items-center z-10"
          >
            {/* Branded Tag */}
            <div className="overflow-hidden mb-4">
              <motion.p 
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="text-[11px] font-black text-primary tracking-[0.4em] uppercase opacity-60"
              >
                Smart Canteen
              </motion.p>
            </div>

            {/* Transitioning Label */}
            <div className="h-8 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={index}
                  initial={{ opacity: 0, filter: "blur(5px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(5px)" }}
                  transition={{ duration: 0.4 }}
                  className="text-base text-main font-semibold tracking-tight"
                >
                  {icons[index].label}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Progress Bar & Percentage */}
          <div className="absolute bottom-24 flex flex-col items-center gap-5">
            <motion.span 
              key={percent}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="text-[10px] font-mono text-muted/50 tabular-nums tracking-widest"
            >
              INITIALIZING SYSTEM {percent}%
            </motion.span>
            
            <div className="w-56 h-[3px] bg-secondary/30 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                className="h-full bg-primary relative"
              >
                {/* Glow effect at the tip of progress */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full blur-md opacity-50" />
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
