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
    <header className="fixed top-0 inset-x-0 z-[60] glass border-b border-border/50">
      <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/menu" className="group flex items-center gap-4 active:scale-95 transition-all">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: -5 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-12 h-12 bg-text-main rounded-2xl flex items-center justify-center text-background font-black shadow-xl shadow-black/10 group-hover:shadow-primary/20 transition-all"
          >
            SC
          </motion.div>
          <div>
            <h1 className="text-base font-black text-text-main tracking-tighter leading-none group-hover:text-primary transition-colors">Smart Canteen</h1>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[9px] font-black text-text-muted uppercase tracking-[0.3em] opacity-40">Campus A</span>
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
