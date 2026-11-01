"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { useToast } from "@/components/ToastProvider";
import { useSocket } from "@/components/SocketProvider";
import { API_ENDPOINTS, fetchApi } from "@/lib/api";

export default function MenuPage() {
  // --- STATE MANAGEMENT ---
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [table, setTable] = useState('Unknown');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [kitchenStatus, setKitchenStatus] = useState('Normal');
  const router = useRouter();
  const showToast = useToast();
  const socket = useSocket();

  const categories = ['All', ...Array.from(new Set(items.map(i => i.category).filter(Boolean)))];

  // Fetch status and items logic
  const fetchMenu = async () => {
    try {
      const data = await fetchApi(API_ENDPOINTS.MENU);
      const formattedItems = data.map(item => ({
        id: item.id,
        title: item.name,
        subtitle: item.category,
        price: `₹${item.price.toFixed(2)}`,
        rawPrice: item.price,
        rating: item.rating || 4.5,
        time: item.prepTime || '10-15 min',
        category: item.category,
        image: item.image_url || null,
        inStock: item.in_stock === 1,
        isFlashSale: item.is_flash_sale,
        salePrice: item.flash_sale_price ? `₹${item.flash_sale_price.toFixed(2)}` : null,
        rawSalePrice: item.flash_sale_price,
        dietary: item.tags || []
      }));
      setItems(formattedItems);
    } catch (error) { 
      console.error("Error fetching menu:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  const fetchStatus = async () => {
    try {
      const data = await fetchApi(API_ENDPOINTS.STATUS);
      setKitchenStatus(data.kitchen_status);
    } catch (err) { 
      console.error("Error fetching kitchen status:", err); 
    }
  };

  useEffect(() => {
    setTable(localStorage.getItem('tableNumber') || 'Unknown');
    const savedCart = JSON.parse(localStorage.getItem('cart') || '{}');
    setCart(savedCart);
    fetchMenu();
    fetchStatus();
  }, []);

  // WebSocket Listeners for real-time menu/status
  useEffect(() => {
    if (!socket) return;

    const handleMenuUpdate = () => fetchMenu();
    const handleStatusUpdate = (data) => {
      if (data.kitchen_status) setKitchenStatus(data.kitchen_status);
    };

    socket.on('menu_updated', handleMenuUpdate);
    socket.on('menu_item_added', handleMenuUpdate);
    socket.on('menu_item_removed', handleMenuUpdate);
    socket.on('status_updated', handleStatusUpdate);

    return () => {
      socket.off('menu_updated', handleMenuUpdate);
      socket.off('menu_item_added', handleMenuUpdate);
      socket.off('menu_item_removed', handleMenuUpdate);
      socket.off('status_updated', handleStatusUpdate);
    };
  }, [socket]);

  const addToCart = useCallback((item) => {
    setCart(prev => {
      const newCart = { ...prev, [item.id]: (prev[item.id] || 0) + 1 };
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
    localStorage.setItem('menuItems', JSON.stringify(items));
    showToast({ type: 'success', message: `${item.title} added to cart` });
  }, [items, showToast]);

  const filteredItems = items
    .filter(item => activeCategory === 'All' || item.category === activeCategory)
    .filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = items.find(i => i.id.toString() === id.toString());
    if (!item) return sum;
    const price = item.isFlashSale ? item.rawSalePrice : item.rawPrice;
    return sum + (price * qty);
  }, 0);

  return (
    <div className="min-h-screen pb-36 bg-background relative animate-fade-in overflow-x-hidden">
      <Navbar />

      {kitchenStatus === 'Busy' && (
        <div className="fixed top-18 sm:top-24 inset-x-3 sm:inset-x-6 z-[45] max-w-lg mx-auto">
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-vibrant text-primary px-4 py-2.5 sm:px-6 sm:py-3.5 rounded-2xl text-center text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg border border-primary/20"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
              Kitchen Busy • High Demand Mode
            </span>
          </motion.div>
        </div>
      )}

      <main className="container-premium pt-20 sm:pt-28 px-3 sm:px-6">
        {/* ─── Compact Mobile-First Hero Section ─── */}
        <section className="mb-8 sm:mb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-36 sm:h-52 rounded-2xl sm:rounded-[2.5rem] overflow-hidden bg-black group"
          >
            <Image 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2000&auto=format&fit=crop" 
              alt="Luna Cafe Food" 
              fill 
              priority
              className="object-cover opacity-60 transition-transform duration-[8s] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="absolute inset-0 p-5 sm:p-8 flex flex-col justify-end">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <span className="glass-vibrant px-3 py-1 rounded-full text-[10px] sm:text-xs font-black text-white uppercase tracking-wider mb-2 inline-block border border-white/20">Luna Cafe Special</span>
                <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight italic">Flavor Revolution.</h2>
                <p className="text-white/70 text-xs sm:text-sm font-semibold max-w-sm mt-1">Fresh ingredients, artisanal bites & lightning-fast table service.</p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* ─── Search & Discovery ─── */}
        <div className="flex flex-col gap-5 sm:gap-8 mb-8 sm:mb-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <p className="text-xs sm:text-sm font-black text-primary uppercase tracking-widest">Discovery</p>
              <h1 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight italic">Our Menu</h1>
            </div>
            
            {/* Contextual Search */}
            <div className="w-full sm:w-[340px] relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <form onSubmit={(e) => e.preventDefault()} className="w-full">
                <input 
                  type="text" 
                  aria-label="Search menu items"
                  placeholder="Search rolls, pizza, momos, shakes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-secondary/50 border border-border/60 rounded-xl sm:rounded-2xl py-3 pl-11 pr-4 text-xs sm:text-sm font-bold text-text-main placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </form>
            </div>
          </div>

          {/* ─── Horizontal Category Navigation ─── */}
          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide px-1 -mx-1">
            {categories.map((cat, idx) => (
              <motion.button 
                key={cat}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider whitespace-nowrap transition-all duration-200 border ${
                  activeCategory === cat 
                  ? 'bg-text-main text-background border-text-main shadow-md' 
                  : 'bg-surface text-text-muted border-border/50 hover:border-text-main/30 hover:text-text-main'
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </div>
        </div>

        {/* ─── Dynamic Grid System ─── */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
        >
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-surface rounded-[3.5rem] border border-border/40 overflow-hidden shadow-soft hover-elevate">
                <div className="w-full h-72 bg-secondary animate-pulse" />
                <div className="p-10 space-y-6">
                  <div className="w-2/3 h-6 bg-secondary animate-pulse rounded-lg" />
                  <div className="w-1/2 h-4 bg-secondary animate-pulse rounded-md" />
                  <div className="flex justify-between items-center pt-6">
                    <div className="w-24 h-8 bg-secondary animate-pulse rounded-lg" />
                    <div className="w-14 h-14 bg-secondary animate-pulse rounded-2xl" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, idx) => (
                <motion.div 
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 40 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 40 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 260, 
                    damping: 25,
                    delay: idx * 0.03
                  }}
                  className="relative"
                >
                  {!item.inStock && (
                    <div className="absolute inset-0 z-10 glass rounded-[3.5rem] flex items-center justify-center backdrop-blur-[3px] border-4 border-transparent">
                      <span className="text-sm md:text-base font-black uppercase tracking-[0.4em] text-background bg-text-main px-8 py-3 rounded-2xl shadow-xl">Temporarily Out</span>
                    </div>
                  )}
                  <div onClick={() => setSelectedItem(item)} tabIndex={0} onKeyDown={(e) => { if(e.key === 'Enter') setSelectedItem(item) }} className="focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 rounded-[3rem]">
                    <Card 
                      {...item} 
                      price={item.isFlashSale ? item.salePrice : item.price}
                      oldPrice={item.isFlashSale ? item.price : null}
                      onAdd={item.inStock ? () => addToCart(item) : null}
                      quantity={cart[item.id] || 0}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </motion.div>
      </main>

      {/* Floating Cart Bar (CTA) */}
      <AnimatePresence>
        {cartItemsCount > 0 && (
          <motion.div 
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-20 sm:bottom-24 inset-x-3 sm:inset-x-6 z-40 max-w-md mx-auto"
          >
            <button 
              onClick={() => router.push('/cart')}
              className="w-full bg-text-main text-background p-3.5 sm:p-5 rounded-2xl sm:rounded-[2rem] shadow-2xl flex items-center justify-between cursor-pointer group active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <motion.div 
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  key={cartItemsCount}
                  className="w-10 h-10 sm:w-12 sm:h-12 bg-background/15 rounded-xl flex items-center justify-center font-black text-sm sm:text-base text-background"
                >
                  {cartItemsCount}
                </motion.div>
                <div className="text-left">
                  <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-75 leading-none mb-1">Total</p>
                  <p className="text-lg sm:text-xl font-black tracking-tight italic leading-none">₹{cartTotal.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-background/15 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl group-hover:bg-background/25 transition-all">
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider">View Bag</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav cartCount={cartItemsCount} />

      {/* Item Detail Popup (iOS Style Bottom Sheet) */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-6" onClick={() => setSelectedItem(null)}>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0.5 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-surface rounded-t-[2.5rem] sm:rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
            >
              {/* Close handle for mobile */}
              <div className="w-12 h-1.5 bg-border/80 rounded-full mx-auto my-3 sm:hidden shrink-0" />
              
              <div className="w-full h-48 sm:h-64 bg-secondary relative shrink-0">
                {selectedItem.image ? (
                  <Image src={selectedItem.image} alt={selectedItem.title} fill sizes="(max-width: 640px) 100vw, 32rem" className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted/80 text-xs font-bold uppercase tracking-wider">No Image</div>
                )}
                
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedItem(null)} 
                  className="absolute top-4 right-4 w-10 h-10 glass rounded-xl flex items-center justify-center shadow-lg text-text-main hover:bg-white transition-all z-20 border border-white/20"
                  aria-label="Close details"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>
              </div>

              <div className="p-5 sm:p-8 overflow-y-auto">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-black text-text-main tracking-tight leading-tight">{selectedItem.title}</h2>
                    <p className="text-xs sm:text-sm font-bold text-text-muted uppercase tracking-wider mt-1 opacity-75">{selectedItem.subtitle}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <span className="text-2xl sm:text-3xl font-black text-primary tracking-tight italic">
                      {selectedItem.isFlashSale ? selectedItem.salePrice : selectedItem.price}
                    </span>
                    {selectedItem.isFlashSale && (
                      <p className="text-xs font-bold text-text-muted line-through opacity-70 mt-0.5">{selectedItem.price}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold text-text-muted uppercase tracking-wider mb-8 bg-secondary/50 px-4 py-3 rounded-xl w-fit border border-border/50">
                  <span className="flex items-center gap-1.5"><span className="text-primary text-sm">★</span> {selectedItem.rating || '4.5'}</span>
                  <span className="w-1.5 h-1.5 bg-border rounded-full" />
                  <span className="flex items-center gap-1.5">⏱ {selectedItem.time || '12 min'}</span>
                </div>

                <Button
                  onClick={() => { if(selectedItem.inStock) { addToCart(selectedItem); setSelectedItem(null); } }}
                  disabled={!selectedItem.inStock}
                  variant="primary"
                  className="w-full py-4 text-sm sm:text-base shadow-xl active:scale-[0.98] transition-all rounded-xl"
                >
                  {selectedItem.inStock ? `Add to Order • ${selectedItem.isFlashSale ? selectedItem.salePrice : selectedItem.price}` : 'Sold Out'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
