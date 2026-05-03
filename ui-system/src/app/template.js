"use client";

import { motion } from "framer-motion";
import { ToastProvider } from "@/components/ToastProvider";
import { SocketProvider } from "@/components/SocketProvider";

export default function Template({ children }) {
  return (
    <SocketProvider>
      <ToastProvider>
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 300,
            damping: 30,
            opacity: { duration: 0.2 }
          }}
        >
          {children}
        </motion.div>
      </ToastProvider>
    </SocketProvider>
  );
}
