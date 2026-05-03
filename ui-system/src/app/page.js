"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8, y: 40 }}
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
            y: [0, -15, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 5, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="w-24 h-24 bg-primary/10 text-primary rounded-[2rem] flex items-center justify-center text-5xl mb-12 shadow-[0_20px_40px_rgba(255,87,34,0.15)] border border-primary/20 backdrop-blur-xl"
        >
          🍔
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-6xl font-black text-text-main tracking-tighter mb-6 leading-none"
        >
          Smart <span className="text-primary italic">Canteen</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-text-muted text-lg font-bold leading-tight mb-16 max-w-[300px] opacity-60"
        >
          Skip the queue. Order from your table and get notified when it's ready.
        </motion.p>

        <div className="w-full space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button 
              onClick={() => router.push('/map')} 
              className="w-full shadow-2xl py-6 text-xl rounded-[2rem] active:scale-[0.96] transition-all bg-text-main text-background"
            >
              Find a Table
            </Button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Button 
              onClick={() => router.push('/menu')} 
              variant="secondary"
              className="w-full bg-secondary/80 hover:bg-secondary text-text-main py-5 rounded-[2rem] active:scale-[0.96] transition-all border border-border/50 backdrop-blur-md"
            >
              Browse Menu
            </Button>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex items-center justify-center gap-6 pt-8"
          >
            <span className="h-1 w-12 bg-border/50 rounded-full" />
            <p className="text-[10px] text-text-muted font-black uppercase tracking-[0.4em] opacity-40">
              Premium Dining
            </p>
            <span className="h-1 w-12 bg-border/50 rounded-full" />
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

