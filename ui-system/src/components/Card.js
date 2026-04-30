// Card component for displaying menu items with iOS-style tap feedback
export default function Card({ title, subtitle, image, price, oldPrice, rating, time, dietary = [], className = '', onAdd, quantity = 0 }) {
  return (
    <div className={`bg-surface rounded-2xl border border-border overflow-hidden transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-md hover:border-primary/50 active:scale-[0.96] active:shadow-none cursor-pointer ${className}`}>
      {/* Image Area */}
      <div className="relative w-full h-40 bg-secondary">
        {image ? (
          <img src={image} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted">
            No Image
          </div>
        )}
        
        {/* Floating Badges */}
        <div className="absolute top-3 right-3 bg-surface/95 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
          <span className="text-yellow-500 text-xs">★</span>
          <span className="text-xs font-bold text-main">{rating || "4.5"}</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <div>
            <h3 className="text-base font-bold text-main line-clamp-1">{title}</h3>
            <p className="text-xs text-muted line-clamp-1 mt-0.5">{subtitle}</p>
          </div>
          <div className="text-right">
            {oldPrice && (
              <div className="text-[10px] text-muted line-through font-medium">
                {oldPrice}
              </div>
            )}
            {price && (
              <div className="font-bold text-main text-sm">
                {price}
              </div>
            )}
          </div>
        </div>
        
        {/* UNIQUE FEATURE: Dietary Badges */}
        {dietary.length > 0 && (
          <div className="flex gap-1.5 mb-2 overflow-x-auto scrollbar-hide">
            {dietary.map((tag, idx) => (
              <span key={idx} className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 whitespace-nowrap">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="text-xs text-muted flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {time || "10-15 min"}
          </div>

          {/* Add to Cart Button — always at bottom-right of info row */}
          {onAdd && (
            <div className="flex items-center gap-1.5">
              {quantity > 0 && (
                <span className="w-5 h-5 flex items-center justify-center bg-secondary text-main text-[10px] font-bold rounded-full border border-border shadow-sm">
                  {quantity}
                </span>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); onAdd(); }}
                className="w-8 h-8 bg-surface border border-border text-primary rounded-full flex items-center justify-center shadow-sm hover:bg-secondary transition-colors duration-200 flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
