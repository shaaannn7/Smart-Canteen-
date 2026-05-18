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

  const categories = ['All', 'Meals', 'Fast Food', 'Healthy', 'Snacks', 'Drinks', 'Combo Meals'];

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
    <div className="min-h-screen pb-44 bg-background relative animate-fade-in overflow-x-hidden">
      <Navbar />

      {kitchenStatus === 'Busy' && (
        <div className="fixed top-24 inset-x-6 z-[45] max-w-lg mx-auto">
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-vibrant text-primary px-6 py-4 rounded-[2rem] text-center text-xs md:text-sm font-black uppercase tracking-[0.3em] shadow-2xl border border-primary/20"
          >
            <span className="flex items-center justify-center gap-3">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
              Kitchen Busy • High Demand Mode
            </span>
          </motion.div>
        </div>
      )}

      <main className="container-premium pt-48">
        {/* ─── Premium Hero Section ─── */}
        <section className="mb-24">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-[400px] rounded-[4rem] overflow-hidden bg-black group"
          >
            <Image 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2000&auto=format&fit=crop" 
              alt="Hero Food" 
              fill 
              className="object-cover opacity-60 transition-transform duration-[10s] group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="absolute inset-0 p-16 flex flex-col justify-end">
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <span className="glass-vibrant px-5 py-2 rounded-full text-xs md:text-sm font-black text-white uppercase tracking-[0.4em] mb-6 inline-block border border-white/20">Chef's Choice</span>
                <h2 className="text-7xl font-black text-white tracking-tighter leading-[0.85] italic mb-6">Flavor<br />Revolution</h2>
                <p className="text-white/60 text-lg font-bold max-w-md leading-tight">Experience campus dining redefined. Fresh ingredients, lightning speed.</p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* ─── Search & Discovery ─── */}
        <div className="flex flex-col gap-12 mb-16">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="max-w-xl">
              <p className="text-sm md:text-base font-black text-primary uppercase tracking-[0.4em] mb-4">Discovery</p>
              <h1 className="text-6xl font-black text-text-main tracking-tighter leading-none italic">The Menu.</h1>
            </div>
            
            {/* Contextual Search */}
            <div className="w-full md:w-[400px] relative group">
              <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none text-text-muted group-focus-within:text-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <form onSubmit={(e) => e.preventDefault()} className="w-full">
                <input 
                  type="text" 
                  aria-label="Search menu items"
                  placeholder="Craving something specific?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-secondary/50 border-2 border-transparent rounded-[2rem] py-6 pl-16 pr-8 text-sm font-black text-text-main placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/20 transition-all shadow-soft"
                />
              </form>
            </div>
          </div>

          {/* ─── Elevated Category Navigation ─── */}
          <div className="flex gap-5 overflow-x-auto pb-8 scrollbar-hide px-4 -mx-4">
            {categories.map((cat, idx) => (
              <motion.button 
                key={cat}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 260, 
                  damping: 20, 
                  delay: idx * 0.05 
                }}
                whileHover={{ y: -6, scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setActiveCategory(cat)}
                className={`px-10 py-4.5 rounded-[1.8rem] font-black text-sm md:text-base uppercase tracking-[0.3em] whitespace-nowrap transition-all duration-500 shadow-sm border-2 ${
                  activeCategory === cat 
                  ? 'bg-text-main text-background border-text-main shadow-2xl shadow-black/20 scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50' 
                  : 'bg-surface text-text-muted border-transparent hover:border-border hover:text-text-main focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50'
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
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-12"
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
            initial={{ y: 120, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 120, opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
            className="fixed bottom-28 inset-x-6 z-40 max-w-lg mx-auto"
          >
            <button 
              onClick={() => router.push('/cart')}
              className="w-full bg-text-main text-background p-6 rounded-[2.5rem] shadow-lg shadow-black/20 flex items-center justify-between cursor-pointer group hover:shadow-glow-subtle hover:-translate-y-1 active:scale-[0.97] transition-all duration-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
            >
              <div className="flex items-center gap-6">
                <motion.div 
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  key={cartItemsCount}
                  className="w-14 h-14 bg-background/10 rounded-2xl flex items-center justify-center font-black text-lg"
                >
                  {cartItemsCount}
                </motion.div>
                <div>
                  <p className="text-xs md:text-sm font-black uppercase tracking-[0.2em] opacity-80 leading-none mb-1.5">Total Balance</p>
                  <p className="text-2xl font-black tracking-tighter italic">₹{cartTotal.toFixed(2)}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-background/10 px-6 py-3 rounded-2xl border border-white/10 group-hover:bg-background/20 transition-all">
                <span className="font-black text-xs md:text-sm uppercase tracking-[0.2em]">Review Cart</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav cartCount={cartItemsCount} />

      {/* Item Detail Popup (iOS Style Sheet) */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-8" onClick={() => setSelectedItem(null)}>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-text-main/30 backdrop-blur-md" 
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0.5 }}
              transition={{ type: "spring", damping: 28, stiffness: 220, mass: 0.8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-surface rounded-t-[3.5rem] sm:rounded-[4rem] shadow-2xl overflow-hidden z-10"
            >
              <div className="w-full h-[400px] bg-secondary relative group">
                {selectedItem.image ? (
                  <Image src={selectedItem.image} alt={selectedItem.title} fill sizes="(max-width: 640px) 100vw, 42rem" className="object-cover transition-transform duration-[2s] group-hover:scale-110" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-text-muted/80 text-xs md:text-sm font-black uppercase tracking-[0.2em]">No Image</div>
                )}
                
                {/* Close handle for mobile */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/30 rounded-full sm:hidden" />
                
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedItem(null)} 
                  className="absolute top-8 right-8 w-14 h-14 glass rounded-[1.5rem] flex items-center justify-center shadow-xl text-text-main hover:bg-white transition-all z-20 border border-white/20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>
              </div>

              <div className="p-12">
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h2 className="text-4xl font-black text-text-main tracking-tighter leading-none">{selectedItem.title}</h2>
                    <p className="text-sm md:text-base font-black text-text-muted uppercase tracking-[0.3em] mt-4 opacity-60">{selectedItem.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-4xl font-black text-primary tracking-tighter italic">
                      {selectedItem.isFlashSale ? selectedItem.salePrice : selectedItem.price}
                    </span>
                    {selectedItem.isFlashSale && (
                      <p className="text-sm font-bold text-text-muted line-through opacity-70 mt-1">{selectedItem.price}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6 text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.2em] mb-12 bg-secondary/50 px-6 py-4 rounded-2xl w-fit border border-border/50">
                  <span className="flex items-center gap-2.5"><span className="text-primary text-base">★</span> {selectedItem.rating || '4.5'}</span>
                  <span className="w-2 h-2 bg-border rounded-full" />
                  <span className="flex items-center gap-2.5">⏱ {selectedItem.time || '12 min'}</span>
                </div>

                <Button
                  onClick={() => { if(selectedItem.inStock) { addToCart(selectedItem); setSelectedItem(null); } }}
                  disabled={!selectedItem.inStock}
                  variant="primary"
                  className="w-full py-6 text-lg shadow-2xl active:scale-[0.98] transition-all"
                >
                  {selectedItem.inStock ? `Add to Order` : 'Sold Out'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
