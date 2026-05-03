"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialIsDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    setIsDark(initialIsDark);
    if (initialIsDark) document.documentElement.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    const nextIsDark = !isDark;

    // 1. Dispatch custom event to trigger global layout animation
    window.dispatchEvent(new CustomEvent('theme-changed'));

    // 2. Precise iOS-style timing
    // We toggle the class mid-animation (approx 100ms into 200ms)
    setTimeout(() => {
      setIsDark(nextIsDark);
      if (nextIsDark) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    }, 100);

    // 3. Reset animation state
    setTimeout(() => {
      setIsAnimating(false);
    }, 250);
  };

  return (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      animate={isAnimating ? { scale: [1, 0.96, 1] } : { scale: 1 }}
      transition={{ 
        duration: 0.15, 
        ease: [0.4, 0, 0.2, 1] 
      }}
      onClick={toggleTheme}
      className="relative w-12 h-12 rounded-2xl bg-secondary/80 flex items-center justify-center text-text-main transition-all shadow-soft group border border-border/50 backdrop-blur-md z-[100] overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {isDark ? (
          <motion.div 
            key="sun"
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1, scale: [1, 1.1, 1] }}
            exit={{ rotate: 180, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </motion.div>
        ) : (
          <motion.div 
            key="moon"
            initial={{ rotate: -180, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1, scale: [1, 1.1, 1] }}
            exit={{ rotate: 180, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tactile Scale Feedback Overlay */}
      <motion.div 
        animate={isAnimating ? { opacity: [0, 0.1, 0] } : { opacity: 0 }}
        className="absolute inset-0 bg-primary pointer-events-none"
      />
    </motion.button>
  );
}
