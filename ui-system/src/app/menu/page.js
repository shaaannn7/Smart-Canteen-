"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import Card from "@/components/Card";

export default function MenuPage() {
  // --- STATE MANAGEMENT ---
  const [loading, setLoading] = useState(true);   // Controls skeleton loader visibility
  const [items, setItems] = useState([]);         // Stores food menu from backend
  const [cart, setCart] = useState({});           // Tracks item quantities added to cart
  const [toast, setToast] = useState(null);       // Controls the popup notification
  const [table, setTable] = useState('Unknown');  // Stores the table number from landing page
  const [activeCategory, setActiveCategory] = useState('All'); // Current filter category
  const [searchQuery, setSearchQuery] = useState(''); // Search bar text
  const [selectedItem, setSelectedItem] = useState(null); // Item detail popup
  const [kitchenStatus, setKitchenStatus] = useState('Normal');

  const categories = ['All', 'Meals', 'Fast Food', 'Healthy', 'Snacks', 'Drinks'];

  useEffect(() => {
    // Get table from local storage that was saved in landing page
    setTable(localStorage.getItem('tableNumber') || 'Unknown');

    // Fetch live menu items from the Express backend
    const fetchMenu = async () => {
      try {
        const response = await fetch('http://localhost:3005/api/menu');
        if (!response.ok) throw new Error('Failed to fetch');
        
        const data = await response.json();
        
        // Map the backend SQLite structure to our frontend UI structure
        const formattedItems = data.map(item => ({
          id: item.id,
          title: item.name,
          subtitle: item.category,
          price: `₹${item.price.toFixed(2)}`,
          rating: '4.5',
          time: '10-15 min',
          category: item.category,
          image: item.image_url || null,
          inStock: item.in_stock === 1,
          isFlashSale: item.is_flash_sale,
          salePrice: item.flash_sale_price ? `₹${item.flash_sale_price.toFixed(2)}` : null,
          dietary: item.category === 'Healthy' ? ['Vegan', 'High Protein'] : 
                   item.name.toLowerCase().includes('juice') ? ['Natural'] : 
                   item.name.toLowerCase().includes('burger') ? ['Cheat Day'] : []
        }));

        setItems(formattedItems);
      } catch (error) {
        console.error("Error fetching menu:", error);
        // Fallback or error state could be handled here
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
    
    // Fetch kitchen status
    const fetchStatus = async () => {
      try {
        const res = await fetch('http://localhost:3005/api/status');
        if (res.ok) {
          const data = await res.json();
          setKitchenStatus(data.kitchen_status);
        }
      } catch (err) { console.error(err); }
    };
    fetchStatus();
  }, []);

  // --- INTERACTION HANDLERS ---

  // Adds an item to the local cart state and persists it to localStorage
  const addToCart = (item) => {
    setCart(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
    
    // Save to local storage so the data is available on the Cart page
    const currentCart = JSON.parse(localStorage.getItem('cart') || '{}');
    currentCart[item.id] = (currentCart[item.id] || 0) + 1;
    localStorage.setItem('cart', JSON.stringify(currentCart));
    localStorage.setItem('menuItems', JSON.stringify(items));
    
    showToast(`Added ${item.title} to cart`);
  };

  // Triggers the temporary toast notification at the bottom
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  };

  const filteredItems = items
    .filter(item => activeCategory === 'All' || item.category === activeCategory)
    .filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen pb-28 bg-background relative">
      <Navbar />

      {kitchenStatus === 'Busy' && (
        <div className="bg-red-500 text-white px-4 py-2 text-center text-xs font-bold animate-pulse z-50">
          ⚠️ KITCHEN IS CURRENTLY BUSY - Prep times may be 15-20 mins longer
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 pt-4">
        <div className="sticky top-[72px] z-30 bg-background/95 backdrop-blur-md pt-2 pb-4 -mx-4 px-4 border-b border-border/50">
          <div className="mb-4 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold text-main tracking-tight">Smart Canteen</h1>
              <p className="text-sm text-muted mt-0.5">Table Number: <span className="text-primary font-bold">{table}</span></p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-surface rounded-xl border border-border p-3 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder="Search for food..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-sm font-medium placeholder:text-muted text-main"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-muted hover:text-main">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 my-6 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full font-medium text-sm whitespace-nowrap transition-all duration-200 ${activeCategory === cat ? 'bg-main text-surface' : 'bg-surface text-muted border border-border hover:bg-secondary'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            // Skeleton Loader
            [1, 2, 3].map((i) => (
              <div key={i} className="bg-surface rounded-2xl border border-border overflow-hidden animate-shimmer">
                <div className="w-full h-40 bg-secondary"></div>
                <div className="p-4">
                  <div className="w-2/3 h-4 bg-secondary rounded mb-2"></div>
                  <div className="w-1/3 h-3 bg-secondary rounded"></div>
                </div>
              </div>
            ))
          ) : (
            filteredItems.map((item) => (
              <motion.div 
                key={item.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "50px" }}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { 
                    opacity: 1, 
                    y: 0, 
                    transition: { duration: 0.3, ease: "easeOut" } 
                  }
                }}
                className="relative"
              >
                {/* Out of Stock Overlay */}
                {!item.inStock && (
                  <div className="absolute inset-0 z-10 bg-background/70 rounded-2xl flex items-center justify-center backdrop-blur-[2px]">
                    <span className="bg-surface border border-border text-muted text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">Out of Stock</span>
                  </div>
                )}
                {/* Flash Sale Badge */}
                {item.isFlashSale && (
                  <div className="absolute top-3 left-3 z-20 bg-amber-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg animate-bounce">
                    ⚡ FLASH SALE
                  </div>
                )}
                <div onClick={() => setSelectedItem(item)} className="cursor-pointer">
                  <Card 
                    {...item} 
                    price={item.isFlashSale ? item.salePrice : item.price}
                    oldPrice={item.isFlashSale ? item.price : null}
                    onAdd={item.inStock ? () => addToCart(item) : null}
                    quantity={cart[item.id] || 0}
                  />
                </div>
              </motion.div>
            ))
          )}
          {!loading && filteredItems.length === 0 && (
            <div className="text-center py-10 text-muted text-sm col-span-full">
              {searchQuery ? `No results for "${searchQuery}"` : 'No items found in this category.'}
            </div>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      <div className={`fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-full shadow-2xl transition-all duration-300 z-50 flex items-center gap-2 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
        <span className="font-semibold text-sm whitespace-nowrap">{toast}</span>
      </div>

      <BottomNav cartCount={Object.values(cart).reduce((a,b)=>a+b,0)} />

      {/* Item Detail Popup */}
      {selectedItem && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center" onClick={() => setSelectedItem(null)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-surface rounded-t-3xl shadow-2xl overflow-hidden z-10"
          >
            {/* Item Image */}
            <div className="w-full h-56 bg-secondary relative">
              {selectedItem.image && <img src={selectedItem.image} alt={selectedItem.title} className="w-full h-full object-cover" />}
              <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 w-9 h-9 bg-surface/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-main" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              {!selectedItem.inStock && (
                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                  <span className="bg-surface text-muted font-bold px-4 py-2 rounded-full text-sm border border-border">Out of Stock</span>
                </div>
              )}
            </div>
            {/* Item Info */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-xl font-bold text-main">{selectedItem.title}</h2>
                  <p className="text-sm text-muted mt-0.5">{selectedItem.subtitle}</p>
                </div>
                <span className="text-xl font-black text-primary">{selectedItem.price}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted mb-6">
                <span className="flex items-center gap-1"><span className="text-yellow-500">★</span> {selectedItem.rating || '4.5'}</span>
                <span>•</span>
                <span>⏱ {selectedItem.time || '10-15 min'}</span>
              </div>
              <button
                onClick={() => { if(selectedItem.inStock) { addToCart(selectedItem); setSelectedItem(null); } }}
                disabled={!selectedItem.inStock}
                className={`w-full py-4 rounded-2xl font-bold text-base transition-all ${
                  selectedItem.inStock 
                    ? 'bg-primary text-white hover:brightness-110 active:scale-95 shadow-lg shadow-primary/20' 
                    : 'bg-secondary text-muted cursor-not-allowed'
                }`}
              >
                {selectedItem.inStock ? `Add to Cart — ${selectedItem.price}` : 'Currently Unavailable'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
