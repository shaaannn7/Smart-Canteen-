"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [tableNumber, setTableNumber] = useState(null);

  useEffect(() => {
    setTableNumber(localStorage.getItem('tableNumber'));
    const handleStorage = () => {
      setTableNumber(localStorage.getItem('tableNumber'));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <header className="fixed top-2 sm:top-4 inset-x-2 sm:inset-x-4 md:inset-x-auto md:w-full md:max-w-4xl md:left-1/2 md:-translate-x-1/2 z-[60] glass border border-white/10 shadow-soft rounded-2xl sm:rounded-[2rem]">
      <div className="px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between">
        <Link href="/menu" className="group flex items-center gap-2.5 sm:gap-4 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 rounded-xl">
          <motion.div 
            whileHover={{ scale: 1.08, rotate: -4 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-9 h-9 sm:w-10 sm:h-10 bg-text-main rounded-xl flex items-center justify-center text-background font-black text-sm sm:text-base shadow-lg shadow-black/10 group-hover:shadow-[0_0_15px_rgba(255,90,43,0.3)] transition-all shrink-0"
          >
            LC
          </motion.div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-black text-text-main tracking-tight leading-none group-hover:text-primary transition-colors truncate">
              Luna Cafe
            </h1>
            <div className="flex items-center gap-1.5 sm:gap-2 mt-1">
              <span className="text-[10px] sm:text-xs font-bold text-text-muted uppercase tracking-wider opacity-80">Cafe & Dining</span>
              {tableNumber && (
                <span className="text-[9px] sm:text-[10px] font-black text-primary uppercase tracking-wider px-2 py-0.5 glass-vibrant rounded-md">
                  T{tableNumber}
                </span>
              )}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
