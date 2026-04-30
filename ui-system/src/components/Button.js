// Reusable Button component with multiple variants (primary, secondary, etc.)
// and iOS-inspired spring tap feedback
export default function Button({ children, variant = 'primary', disabled, className = '', ...props }) {
  const baseStyles = "w-full rounded-xl px-6 py-3 font-bold transition-all duration-200 ease-in-out active:scale-[0.96] active:shadow-none text-center flex items-center justify-center gap-2 border disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";
  
  const variants = {
    primary: "bg-primary border-primary text-surface hover:brightness-110",
    secondary: "bg-secondary border-border text-main hover:brightness-110",
    outline: "bg-transparent border-border text-main hover:border-primary hover:text-primary",
    ghost: "bg-transparent border-transparent text-main hover:bg-secondary",
  };

  return (
    <button 
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
