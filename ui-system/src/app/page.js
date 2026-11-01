"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-5 sm:p-8 text-center overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ 
          type: "spring",
          stiffness: 200,
          damping: 25,
          mass: 0.5
        }}
        className="max-w-md w-full flex flex-col items-center relative z-10"
      >
        <motion.div 
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 4, -4, 0]
          }}
          transition={{ 
            duration: 5, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="w-20 h-20 sm:w-24 sm:h-24 bg-primary/10 text-primary rounded-3xl flex items-center justify-center text-4xl sm:text-5xl mb-6 sm:mb-8 shadow-lg border border-primary/20 backdrop-blur-xl"
        >
          ☕
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-4xl sm:text-6xl font-black text-text-main tracking-tight mb-3 sm:mb-4 leading-none italic"
        >
          Luna <span className="text-primary not-italic">Cafe</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-text-muted text-sm sm:text-base font-semibold leading-relaxed mb-8 sm:mb-12 max-w-[280px] sm:max-w-xs opacity-80"
        >
          Order your favourites directly from your table. Fresh food, fast service.
        </motion.p>

        <div className="w-full space-y-3.5 sm:space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Button 
              onClick={() => router.push('/map')} 
              variant="primary"
              className="w-full h-14 sm:h-16 text-base sm:text-lg font-black rounded-2xl shadow-lg active:scale-98"
            >
              Select Table & Dine In
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Button 
              onClick={() => router.push('/menu')} 
              variant="secondary"
              className="w-full h-12 sm:h-14 text-sm sm:text-base font-bold rounded-2xl border border-border/70 active:scale-98"
            >
              Browse Menu Directly
            </Button>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-4 pt-4 sm:pt-6"
          >
            <span className="h-px w-8 bg-border/60" />
            <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest opacity-70">
              Table-First Ordering
            </p>
            <span className="h-px w-8 bg-border/60" />
          </motion.div>
        </div>
      </motion.div>

      {/* Dynamic background elements */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.05, 0.08, 0.05],
          x: [0, 50, 0],
          y: [0, -50, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary rounded-full blur-[120px] pointer-events-none" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.05, 0.1, 0.05],
          x: [0, -30, 0],
          y: [0, 40, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        className="fixed bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-indigo-500 rounded-full blur-[150px] pointer-events-none" 
      />
    </div>
  );
}

