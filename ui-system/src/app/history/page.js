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
      
      {/* Sticky Header with Glassmorphism */}
      <motion.div 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-[65px] glass z-40 px-6 py-10 border-b border-border/50 mb-12"
      >
        <div className="max-w-3xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl font-black text-text-main tracking-tighter leading-none"
          >
            Order History
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-sm md:text-base font-black text-text-muted uppercase tracking-[0.3em] mt-4"
          >
            Track your past and active orders
          </motion.p>
        </div>
      </motion.div>

      <main className="max-w-3xl mx-auto px-6">
        {/* Empty State */}
        {orders.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-24 bg-surface rounded-[3rem] border border-border/50 border-dashed"
          >
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="text-6xl mb-8 opacity-60"
            >
              📜
            </motion.div>
            <h2 className="text-2xl font-black text-text-main mb-3 tracking-tight">No orders yet</h2>
            <p className="text-sm text-text-muted mb-10 opacity-60">Your past orders will appear here.</p>
            <Button onClick={() => router.push('/menu')} className="w-fit px-12 py-4 active:scale-95 transition-all">Order Something</Button>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-10">
            {/* Animated List Entry */}
            <AnimatePresence mode="popLayout">
              {orders.map((order, idx) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 30 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 260, 
                    damping: 25,
                    delay: idx * 0.05
                  }}
                  whileHover={{ y: -8, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-surface rounded-[2.5rem] border border-border/50 p-10 shadow-soft hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all cursor-pointer group relative overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
                  onClick={() => router.push(`/order?id=${order.id}`)}
                  tabIndex={0}
                  onKeyDown={(e) => { if(e.key === 'Enter') router.push(`/order?id=${order.id}`) }}
                >
                  {/* Status Progress Bar */}
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-secondary/50">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: getProgressWidth(order.order_status).split(' ')[0] }}
                      transition={{ duration: 1.5, ease: [0.2, 0.8, 0.2, 1], delay: 0.5 + idx * 0.1 }}
                      className={`h-full ${getProgressWidth(order.order_status).split(' ')[1]}`} 
                    />
                  </div>

                  <div className="flex justify-between items-start mb-10">
                    <div>
                      <p className="text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.3em] mb-3">Order #{order.id.slice(-6)}</p>
                      <h3 className="text-2xl font-black text-text-main tracking-tighter italic">
                        {new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        <span className="text-sm font-bold not-italic opacity-80 ml-3 uppercase tracking-widest">
                          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </h3>
                    </div>
                    {/* Dynamic Status Badges */}
                    <div className="flex flex-col gap-3 items-end">
                      <motion.span 
                        layout
                        className={`px-5 py-2 rounded-xl text-xs md:text-sm font-black uppercase tracking-widest border-2 flex items-center gap-2.5 shadow-sm ${getStatusColor(order.order_status)}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${order.order_status === 'Ready' || order.order_status === 'Preparing' ? 'animate-pulse bg-current' : 'bg-current opacity-80'}`} />
                        {order.order_status}
                      </motion.span>
                      <span className={`px-4 py-2 sm:py-3 rounded-lg text-xs font-black uppercase tracking-widest border ${order.payment_status === 'Paid' ? 'bg-green-500/5 text-green-600 border-green-500/20' : 'bg-amber-500/5 text-amber-600 border-amber-500/20'}`}>
                        {order.payment_status === 'Paid' ? 'Payment Verified' : 'Payment Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Clean Item List */}
                  <div className="flex flex-col gap-4 mb-10 border-l-4 border-secondary/50 pl-8">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center group/item">
                        <span className="text-base font-bold text-text-main tracking-tight group-hover/item:text-primary transition-colors">
                          <span className="opacity-70 mr-3">{item.quantity}x</span> {item.name}
                        </span>
                        <span className="text-xs font-black text-text-muted/80 tracking-tighter italic">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.2em] mt-3 bg-secondary/30 w-fit px-3 py-1 rounded-lg"
                      >
                        + {order.items.length - 3} more items
                      </motion.p>
                    )}
                  </div>

                  {/* Order Footer with Actions */}
                  <div className="flex justify-between items-end pt-10 border-t border-border/50">
                    <div className="flex flex-col">
                      <span className="text-xs md:text-sm font-black text-text-muted/80 uppercase tracking-[0.2em] mb-2">Total Amount</span>
                      <span className="text-4xl font-black text-primary tracking-tighter italic">₹{order.total_price.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => { e.stopPropagation(); handleReorder(order); }}
                        className="bg-secondary/50 hover:bg-text-main hover:text-background text-text-main px-8 py-4 rounded-2xl text-xs md:text-sm font-black uppercase tracking-[0.3em] transition-all shadow-soft border border-border/50 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
                      >
                        Reorder
                      </motion.button>
                      <motion.div 
                        whileHover={{ x: 5 }}
                        className="w-14 h-14 rounded-2xl bg-secondary/50 flex items-center justify-center text-text-muted group-hover:bg-primary group-hover:text-white transition-all shadow-soft border border-border/50"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                        </svg>
                      </motion.div>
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
