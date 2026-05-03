"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export default function ThemeAnimationWrapper({ children }) {
  const [key, setKey] = useState(0);

  useEffect(() => {
    // We listen for a custom event that will be dispatched by our ThemeToggle
    const handleThemeChange = () => {
      setKey(prev => prev + 1);
    };

    window.addEventListener('theme-changed', handleThemeChange);
    return () => window.removeEventListener('theme-changed', handleThemeChange);
  }, []);

  return (
    <motion.div
      key={key}
      initial={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
      animate={{ 
        scale: [1, 0.98, 1], 
        opacity: [1, 0.97, 1],
        filter: ["blur(0px)", "blur(1px)", "blur(0px)"]
      }}
      transition={{ 
        duration: 0.2, 
        ease: [0.4, 0, 0.2, 1],
        times: [0, 0.5, 1]
      }}
      className="min-h-screen origin-center"
    >
      {children}
    </motion.div>
  );
}
