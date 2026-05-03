import { motion } from 'framer-motion';

// Reusable Button component with Minimalist Zen aesthetic
export default function Button({ children, variant = 'primary', disabled, className = '', ...props }) {
  const baseStyles = "relative w-full rounded-[1.5rem] px-6 py-4 font-black text-center flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed text-[10px] uppercase tracking-[0.2em] transition-all overflow-hidden group";
  
  const variants = {
    primary: "bg-text-main text-background shadow-xl shadow-black/5 hover:shadow-primary/20 hover:brightness-110",
    secondary: "bg-secondary/80 text-text-main hover:bg-secondary border border-border/50 backdrop-blur-md",
    soft: "bg-primary/10 text-primary hover:bg-primary/15",
    outline: "bg-transparent border-2 border-border text-text-main hover:border-text-main",
    ghost: "bg-transparent text-text-muted hover:text-text-main hover:bg-secondary",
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

