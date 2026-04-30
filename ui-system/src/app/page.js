"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-[2rem] flex items-center justify-center text-5xl mx-auto mb-8 shadow-inner rotate-3">
          🍔
        </div>
        
        <h1 className="text-4xl font-black text-main tracking-tighter mb-4">
          Smart <span className="text-primary">Canteen</span>
        </h1>
        
        <p className="text-muted text-lg font-medium leading-relaxed mb-10">
          Skip the queue. Order from your table and get notified when your food is ready.
        </p>

        <div className="space-y-4">
          <Button 
            onClick={() => router.push('/menu')} 
            className="w-full py-4 text-lg shadow-xl shadow-primary/20"
          >
            Start Ordering
          </Button>
          
          <p className="text-[10px] text-muted font-bold uppercase tracking-[0.2em]">
            Fast • Fresh • Digital
          </p>
        </div>
      </motion.div>

      {/* Decorative background elements */}
      <div className="fixed -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
}
