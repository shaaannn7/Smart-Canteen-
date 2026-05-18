import { motion } from 'framer-motion';

// Reusable Button component with Minimalist Zen aesthetic
export default function Button({ children, variant = 'primary', disabled, className = '', ...props }) {
  const baseStyles = "relative w-full rounded-[1.5rem] px-6 py-4 font-black text-center flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed text-xs md:text-sm uppercase tracking-[0.2em] transition-all overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  
  const variants = {
    primary: "bg-text-main text-background shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-glow-subtle hover:bg-primary transition-colors duration-400 border border-transparent hover:border-primary/20",
    secondary: "bg-surface text-text-main hover:bg-secondary/50 border border-border/60 hover:border-text-main/20 hover:shadow-soft transition-all duration-300",
    soft: "bg-primary/5 text-primary hover:bg-primary/10 border border-primary/10",
    outline: "bg-transparent border border-border text-text-main hover:border-text-main",
    ghost: "bg-transparent text-text-muted hover:text-text-main hover:bg-secondary/30",
  };

  return (
    <motion.button 
      disabled={disabled}
      whileHover={disabled ? {} : { y: -2, scale: 1.01 }}
      whileTap={disabled ? {} : { scale: 0.97, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      <div className="relative z-10 flex items-center gap-3">
        {children}
      </div>
      
      {/* Premium Shimmer Effect */}
      {!disabled && (
        <motion.div 
          initial={{ x: "-100%" }}
          whileHover={{ x: "100%" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
        />
      )}
    </motion.button>
  );
}

