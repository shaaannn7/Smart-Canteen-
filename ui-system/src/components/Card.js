import { memo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

function Card({ 
  title, 
  subtitle, 
  image, 
  price, 
  oldPrice, 
  rating, 
  time, 
  className = '', 
  onAdd, 
  quantity = 0 
}) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -10 }}
      whileTap={{ scale: 0.97 }}
      transition={{ 
        type: "spring", 
        stiffness: 200, 
        damping: 25,
        mass: 0.6
      }}
      className={`group bg-surface rounded-[3rem] border border-border/40 overflow-hidden hover-elevate cursor-pointer ${className}`}
    >
      {/* ─── Image Canvas ─── */}
      <div className="relative w-full h-64 bg-secondary overflow-hidden">
        {image ? (
          <Image 
            src={image} 
            alt={title} 
            fill 
            className="object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110" 
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-surface animate-pulse border-b border-border/20">
            <div className="w-16 h-16 rounded-full bg-secondary mb-4 shadow-inner" />
            <div className="w-32 h-4 rounded-full bg-secondary/80" />
          </div>
        )}
        
        {/* Floating Contextual Badges */}
        <div className="absolute inset-x-0 top-0 p-6 flex justify-between items-start pointer-events-none z-10">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-vibrant px-4 py-2 rounded-2xl flex items-center gap-2 shadow-xl border border-white/20"
          >
            <span className="text-primary text-xs drop-shadow-sm">★</span>
            <span className="text-sm md:text-base font-black text-text-main tracking-tight">{rating || "4.8"}</span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-vibrant px-4 py-2 rounded-2xl flex items-center gap-2 shadow-xl border border-white/20 whitespace-nowrap"
          >
            <span className="text-primary text-xs drop-shadow-sm">⏱</span>
            <span className="text-sm md:text-base font-black text-text-main tracking-tight">{time || "12m"}</span>
          </motion.div>
        </div>

        {/* Gradient Overlay for Text Legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      </div>

      {/* ─── Content Section ─── */}
      <div className="p-6 md:p-8 flex flex-col gap-4 md:gap-6">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-4">
            <h3 className="text-xl font-black text-text-main leading-[1.1] tracking-tighter group-hover:text-primary transition-colors duration-300 italic">{title}</h3>
            <div className="flex items-center gap-3 mt-3">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shadow-[0_0_8px_rgba(255,90,43,0.8)] animate-pulse" />
              <p className="text-xs md:text-sm font-semibold text-text-muted uppercase tracking-[0.2em]">{subtitle}</p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            {oldPrice && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                className="text-sm md:text-base text-text-muted line-through font-black italic mb-1"
              >
                {oldPrice}
              </motion.span>
            )}
            <span className="font-black text-text-main text-2xl tracking-tighter italic">
              {price}
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center min-w-0">
            {quantity === 0 ? (
              <>
                <div className="flex -space-x-2 shrink-0">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-6 h-6 rounded-full border-2 border-surface bg-secondary flex items-center justify-center text-[8px] font-black overflow-hidden opacity-80">
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-indigo-500/20" />
                    </div>
                  ))}
                </div>
                <span className="pl-3 text-xs font-black text-text-muted/80 uppercase tracking-widest self-center truncate">Hot Now</span>
              </>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(255,90,43,0.8)] animate-pulse" />
                <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-wider self-center">Selected</span>
              </div>
            )}
          </div>

          {onAdd && (
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <AnimatePresence mode="popLayout">
                {quantity > 0 && (
                  <motion.div 
                    key="badge"
                    initial={{ scale: 0.5, opacity: 0, x: 10 }}
                    animate={{ scale: 1, opacity: 1, x: 0 }}
                    exit={{ scale: 0.5, opacity: 0, x: 10 }}
                    className="flex flex-col items-center min-w-0"
                  >
                    <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-wider mb-0.5 whitespace-nowrap">In Cart</span>
                    <span className="text-xs sm:text-sm font-black text-text-main italic">{quantity}x</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.1, rotate: 10 }}
                whileTap={{ scale: 0.9, rotate: -10 }}
                onClick={(e) => { 
                  e.stopPropagation(); 
                  onAdd(); 
                }}
                className="w-14 h-14 bg-text-main text-background rounded-[1.8rem] flex items-center justify-center shadow-lg group-hover:bg-primary hover-glow transition-all duration-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default memo(Card);