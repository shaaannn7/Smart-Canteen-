"use client";

import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext(null);

// Icon components for each toast type
const icons = {
  success: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

// Styling per type — minimal, clean, adapts to dark/light mode via design tokens
const typeStyles = {
  success: {
    container: 'bg-surface border border-green-500/30 shadow-lg',
    icon: 'bg-green-500 text-white',
    text: 'text-text-main',
  },
  error: {
    container: 'bg-surface border border-red-500/30 shadow-lg',
    icon: 'bg-red-500 text-white',
    text: 'text-text-main',
  },
  info: {
    container: 'bg-surface border border-primary/30 shadow-lg',
    icon: 'bg-primary text-white',
    text: 'text-text-main',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback(({ type = 'info', message, duration = 2500 }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast stack — bottom-center on mobile, bottom-right on desktop */}
      <div className="fixed bottom-24 inset-x-0 sm:bottom-8 sm:right-6 sm:left-auto z-[200] flex flex-col items-center sm:items-end gap-3 px-4 sm:px-0 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map(({ id, type, message }) => {
            const style = typeStyles[type] || typeStyles.info;
            return (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl min-w-[220px] max-w-sm cursor-pointer pointer-events-auto transition-colors duration-300 ${style.container}`}
                onClick={() => removeToast(id)}
              >
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 shadow-soft ${style.icon}`}>
                  {icons[type] || icons.info}
                </div>
                <p className={`text-sm font-bold tracking-tight leading-snug ${style.text}`}>{message}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context.showToast;
}
