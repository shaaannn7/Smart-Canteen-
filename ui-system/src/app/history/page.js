"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import Button from "@/components/Button";
import { useSocket } from "@/components/SocketProvider";
import { API_ENDPOINTS } from "@/lib/api";

/**
 * HISTORY PAGE
 * Displays a list of the user's past and active orders.
 * 
 * Features:
 * - Persistent storage using localStorage for anonymous order tracking.
 * - Real-time status updates via WebSockets (even for historical items).
 * - Batch API integration to fetch multiple orders in one request.
 * - Skeleton loading states and empty state handling.
 */
export default function HistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const socket = useSocket();

  // 1. Initial Fetch: Get order IDs from localStorage and query the backend
  useEffect(() => {
    fetchHistory();
  }, []);

  /**
   * Real-time listener:
   * Even if the user is looking at their history, we want to show if a 
   * 'Preparing' order becomes 'Ready' in real-time.
   */
  useEffect(() => {
    if (!socket) return;
    const handleUpdate = (data) => {
      setOrders(prev => prev.map(o => o.id === data.id ? { 
        ...o, 
        order_status: data.order_status || o.order_status,
        payment_status: data.payment_status || o.payment_status 
      } : o));
    };
    socket.on('order_updated', handleUpdate);
    return () => socket.off('order_updated', handleUpdate);
  }, [socket]);

  /**
   * Fetches the detailed order data for all IDs stored in the browser.
   */
  const fetchHistory = async () => {
    try {
      // Retrieve order history from localStorage
      const historyIds = JSON.parse(localStorage.getItem('orderHistory') || '[]');
      
      if (historyIds.length === 0) {
        setOrders([]);
        setLoading(false);
        return;
      }

      // Query the batch endpoint to get all orders at once
      const res = await fetch(`${API_ENDPOINTS.ORDERS}/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: historyIds })
      });

      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Helper to determine badge colors based on order status.
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Preparing': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Ready': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'Completed': return 'text-text-muted bg-secondary border-border';
      default: return 'text-text-muted bg-secondary border-border';
    }
  };

  const handleReorder = (order) => {
    const newCart = {};
    order.items.forEach(item => {
      newCart[item.menu_item_id] = item.quantity;
    });
    localStorage.setItem('cart', JSON.stringify(newCart));
    router.push('/cart');
  };

  const getProgressWidth = (status) => {
    switch (status) {
      case 'Pending': return 'w-1/4 bg-amber-500';
      case 'Preparing': return 'w-2/4 bg-blue-500';
      case 'Ready': return 'w-3/4 bg-green-500';
      case 'Completed': return 'w-full bg-text-muted';
      default: return 'w-0';
    }
  };

  // ─── Loading State (Skeleton) ───
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 pt-28 flex flex-col gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-44 bg-surface rounded-3xl animate-pulse border border-border" />
          ))}
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32 overflow-x-hidden">
      <Navbar />
      
      {/* Header */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-4 sm:pb-6">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-widest">Luna Cafe</span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-text-main tracking-tight leading-none italic mt-1">
            Order History
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-text-muted mt-1 opacity-80">
            Track your past and active orders
          </p>
        </motion.div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Empty State */}
        {orders.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 sm:py-24 bg-surface rounded-3xl sm:rounded-[2.5rem] border border-border/50 border-dashed p-6"
          >
            <motion.div 
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="text-5xl sm:text-6xl mb-6 opacity-60"
            >
              📜
            </motion.div>
            <h2 className="text-xl sm:text-2xl font-black text-text-main mb-2 tracking-tight">No orders yet</h2>
            <p className="text-xs sm:text-sm text-text-muted mb-8 opacity-70">Your recent orders will appear here.</p>
            <Button onClick={() => router.push('/menu')} className="h-12 px-8 rounded-2xl active:scale-95 transition-all text-sm font-bold">Explore Menu</Button>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-4 sm:gap-6">
            {/* Animated List Entry */}
            <AnimatePresence mode="popLayout">
              {orders.map((order, idx) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 260, 
                    damping: 25,
                    delay: idx * 0.04
                  }}
                  whileTap={{ scale: 0.99 }}
                  className="bg-surface rounded-3xl sm:rounded-[2rem] border border-border/50 p-4 sm:p-6 shadow-sm hover:border-primary/20 transition-all cursor-pointer group relative overflow-hidden focus-visible:outline-none"
                  onClick={() => router.push(`/order?id=${order.id}`)}
                  tabIndex={0}
                  onKeyDown={(e) => { if(e.key === 'Enter') router.push(`/order?id=${order.id}`) }}
                >
                  {/* Status Progress Bar */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-secondary/50">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: getProgressWidth(order.order_status).split(' ')[0] }}
                      transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 + idx * 0.05 }}
                      className={`h-full ${getProgressWidth(order.order_status).split(' ')[1]}`} 
                    />
                  </div>

                  <div className="flex justify-between items-start mb-4 gap-2">
                    <div>
                      <p className="text-[10px] sm:text-xs font-black text-text-muted uppercase tracking-wider mb-1">#{order.id.slice(-6)}</p>
                      <h3 className="text-base sm:text-lg font-black text-text-main tracking-tight italic">
                        {new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        <span className="text-xs font-normal opacity-70 ml-2 not-italic">
                          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </h3>
                    </div>
                    {/* Dynamic Status Badges */}
                    <div className="flex flex-col gap-1.5 items-end">
                      <motion.span 
                        layout
                        className={`px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 shadow-xs ${getStatusColor(order.order_status)}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${order.order_status === 'Ready' || order.order_status === 'Preparing' ? 'animate-pulse bg-current' : 'bg-current opacity-80'}`} />
                        {order.order_status}
                      </motion.span>
                      <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${order.payment_status === 'Paid' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-amber-500/10 text-amber-600 border-amber-500/20'}`}>
                        {order.payment_status === 'Paid' ? 'Paid' : 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Clean Item List */}
                  <div className="flex flex-col gap-2 mb-4 border-l-2 border-secondary pl-3 sm:pl-4">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs sm:text-sm">
                        <span className="font-medium text-text-main truncate max-w-[200px] sm:max-w-none">
                          <span className="font-bold opacity-70 mr-1.5">{item.quantity}x</span> {item.name}
                        </span>
                        <span className="font-bold text-text-muted italic ml-2">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-[10px] sm:text-xs font-bold text-text-muted uppercase tracking-wider bg-secondary/40 w-fit px-2 py-0.5 rounded mt-1">
                        + {order.items.length - 3} more
                      </p>
                    )}
                  </div>

                  {/* Order Footer with Actions */}
                  <div className="flex justify-between items-center pt-3 border-t border-border/40">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">Total</span>
                      <span className="text-xl sm:text-2xl font-black text-primary tracking-tight italic">₹{order.total_price.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleReorder(order); }}
                        className="bg-secondary hover:bg-text-main hover:text-background text-text-main px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border border-border/50 active:scale-95"
                      >
                        Reorder
                      </button>
                      <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-text-muted group-hover:bg-primary group-hover:text-white transition-all border border-border/50">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
