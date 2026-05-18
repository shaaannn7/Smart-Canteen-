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
    <header className="fixed top-4 inset-x-4 md:inset-x-auto md:w-full md:max-w-4xl md:left-1/2 md:-translate-x-1/2 z-[60] glass border border-white/5 shadow-soft rounded-[2rem]">
      <div className="px-5 h-16 flex items-center justify-between">
        <Link href="/menu" className="group flex items-center gap-4 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 rounded-xl">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: -5 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-10 h-10 bg-text-main rounded-xl flex items-center justify-center text-background font-black shadow-lg shadow-black/10 group-hover:shadow-[0_0_15px_rgba(255,90,43,0.3)] transition-all"
          >
            SC
          </motion.div>
          <div>
            <h1 className="text-base font-black text-text-main tracking-tighter leading-none group-hover:text-primary transition-colors">Smart Canteen</h1>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs font-black text-text-muted uppercase tracking-[0.3em] opacity-80">Campus A</span>
              {tableNumber && (
                <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em] px-2 py-0.5 glass-vibrant rounded-lg">Table {tableNumber}</span>
              )}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
