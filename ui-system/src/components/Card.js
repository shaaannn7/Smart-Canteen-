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
      className={`group bg-surface rounded-3xl sm:rounded-[2.5rem] border border-border/40 overflow-hidden hover-elevate cursor-pointer ${className}`}
    >
      {/* ─── Image Canvas ─── */}
      <div className="relative w-full h-44 sm:h-56 bg-secondary overflow-hidden">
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
        <div className="absolute inset-x-0 top-0 p-3 sm:p-5 flex justify-between items-start pointer-events-none z-10">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-vibrant px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md border border-white/20"
          >
            <span className="text-primary text-xs">★</span>
            <span className="text-xs sm:text-sm font-black text-text-main tracking-tight">{rating || "4.8"}</span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-vibrant px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md border border-white/20 whitespace-nowrap"
          >
            <span className="text-primary text-xs">⏱</span>
            <span className="text-xs sm:text-sm font-black text-text-main tracking-tight">{time || "12m"}</span>
          </motion.div>
        </div>

        {/* Gradient Overlay for Text Legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      </div>

      {/* ─── Content Section ─── */}
      <div className="p-4 sm:p-6 flex flex-col gap-3 sm:gap-5">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-3">
            <h3 className="text-base sm:text-lg font-black text-text-main leading-tight tracking-tight group-hover:text-primary transition-colors duration-300 italic">{title}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shadow-[0_0_8px_rgba(255,90,43,0.8)] animate-pulse" />
              <p className="text-[10px] sm:text-xs font-semibold text-text-muted uppercase tracking-wider truncate">{subtitle}</p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end shrink-0">
            {oldPrice && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                className="text-xs sm:text-sm text-text-muted line-through font-black italic mb-0.5"
              >
                {oldPrice}
              </motion.span>
            )}
            <span className="font-black text-text-main text-lg sm:text-xl tracking-tight italic text-primary">
              {price}
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-border/40">
          <div className="flex items-center min-w-0">
            {quantity === 0 ? (
              <span className="text-[10px] sm:text-xs font-bold text-text-muted/80 uppercase tracking-wider truncate">Available</span>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(255,90,43,0.8)] animate-pulse" />
                <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-wider">{quantity} in cart</span>
              </div>
            )}
          </div>

          {onAdd && (
            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => { 
                  e.stopPropagation(); 
                  onAdd(); 
                }}
                className="w-10 h-10 sm:w-11 sm:h-11 bg-text-main text-background rounded-xl flex items-center justify-center shadow-md group-hover:bg-primary transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
                aria-label={`Add ${title} to cart`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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