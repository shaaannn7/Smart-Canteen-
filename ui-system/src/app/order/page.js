"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Button from "@/components/Button";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { useSocket } from "@/components/SocketProvider";
import { API_ENDPOINTS } from "@/lib/api";

export default function OrderTrackingPage() {
  const [order, setOrder] = useState(null);
  const [showSuccess, setShowSuccess] = useState(true);
  const router = useRouter();
  const socket = useSocket();

  useEffect(() => {
    const timer = setTimeout(() => setShowSuccess(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const savedOrder = JSON.parse(localStorage.getItem('currentOrder'));
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');

    const fetchOrder = async (id) => {
      try {
        const res = await fetch(`${API_ENDPOINTS.ORDERS}/batch`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: [id] })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) {
            const o = data[0];
            const formatted = {
              id: o.id,
              status: o.order_status,
              payment_status: o.payment_status,
              payment_method: o.payment_method,
              items: o.items.map(i => ({ title: i.name, quantity: i.quantity, price: `₹${i.price.toFixed(2)}` })),
              total: o.total_price.toFixed(2),
              time: new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              prepTime: 10
            };
            setOrder(formatted);
            localStorage.setItem('currentOrder', JSON.stringify(formatted));
          }
        }
      } catch (err) {
        console.error("Failed to fetch order:", err);
      }
    };

    if (orderId) {
      fetchOrder(orderId);
    } else if (savedOrder) {
      setOrder(savedOrder);
    } else {
      router.push('/menu');
    }
  }, [router]);

  useEffect(() => {
    if (!socket || !order?.id) return;
    const handleOrderUpdate = (data) => {
      if (data.id === order.id) {
        setOrder(prev => {
          const updated = { 
            ...prev, 
            status: data.order_status || prev.status,
            payment_status: data.payment_status || prev.payment_status
          };
          localStorage.setItem('currentOrder', JSON.stringify(updated));
          return updated;
        });
      }
    };
    socket.on('order_updated', handleOrderUpdate);
    return () => socket.off('order_updated', handleOrderUpdate);
  }, [socket, order?.id]);

  if (!order) return <div className="min-h-screen bg-background flex justify-center items-center" />;

  const steps = [
    { id: 'Received', label: 'Ticket Printed', desc: 'Kitchen acknowledged order', emoji: '🧾' },
    { id: 'Preparing', label: 'Sizzling & Plating', desc: 'Chef is crafting your meal', emoji: '🍳' },
    { id: 'Ready', label: 'Ready for Pickup', desc: 'Hot and ready at counter', emoji: '🎉' }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);

  return (
    <div className="min-h-screen bg-background pb-44 animate-fade-in relative overflow-x-hidden">
      <Navbar />

      {/* ─── Success Celebration Overlay ─── */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/90 backdrop-blur-3xl flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.2, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="w-28 h-28 sm:w-40 sm:h-40 bg-primary rounded-3xl sm:rounded-[3rem] flex items-center justify-center text-white text-5xl sm:text-7xl shadow-2xl mb-6 sm:mb-8 relative"
            >
              ✓
            </motion.div>
            <h1 className="text-4xl sm:text-6xl font-black text-text-main tracking-tighter leading-none mb-3 italic">Success.</h1>
            <p className="text-text-muted text-xs sm:text-sm font-black uppercase tracking-[0.3em] opacity-80">Order sent to Luna Cafe Kitchen</p>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="container-premium max-w-5xl pt-20 sm:pt-28 flex flex-col gap-6 sm:gap-10">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-black text-primary uppercase tracking-[0.3em] mb-1">Live Order Status</p>
            <h1 className="text-3xl sm:text-5xl font-black text-text-main tracking-tighter leading-none italic">Tracking.</h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <span className="bg-text-main text-background px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider italic">Order #{order.id.slice(-6)}</span>
            <span className="text-text-muted text-[11px] sm:text-xs font-bold uppercase tracking-wider opacity-80">Received at {order.time}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
          {/* ─── Progress Column ─── */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-6">
            <AnimatePresence mode="wait">
              {order.status === 'Ready' ? (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-primary p-6 sm:p-10 rounded-3xl sm:rounded-[2.5rem] text-center shadow-xl relative overflow-hidden group"
                >
                  <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 4, repeat: Infinity }} className="absolute inset-0 bg-white" />
                  <div className="relative z-10">
                    <span className="text-5xl sm:text-7xl mb-3 sm:mb-6 block drop-shadow-xl">🎁</span>
                    <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tighter italic mb-1 sm:mb-2">Order Ready!</h3>
                    <p className="text-white/90 text-xs sm:text-sm font-black uppercase tracking-[0.2em]">Pick up hot at Luna Cafe Counter</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] flex items-center justify-between border border-border/40 relative overflow-hidden group"
                >
                  <div className="absolute right-0 top-0 bottom-0 w-36 bg-primary/5 skew-x-[25deg] translate-x-12 transition-transform duration-1000 group-hover:translate-x-6" />
                  <div className="relative z-10">
                    <p className="text-text-muted/80 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1 sm:mb-2">Estimated wait</p>
                    <h3 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight italic">
                      {order.prepTime || '10'} <span className="text-sm font-bold not-italic uppercase tracking-wider opacity-60 ml-1">mins</span>
                    </h3>
                  </div>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="w-14 h-14 sm:w-16 sm:h-16 bg-secondary rounded-2xl flex items-center justify-center text-primary shadow-inner">
                    <svg className="h-7 w-7 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-surface rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 border border-border/40 relative overflow-hidden">
              <div className="flex flex-col gap-6 sm:gap-8 relative z-10">
                {steps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <motion.div key={step.id} layout className="flex items-center gap-4 sm:gap-6 group/step">
                      <motion.div 
                        layout 
                        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-[1.5rem] flex items-center justify-center transition-all duration-500 border-2 relative overflow-hidden shrink-0 ${isCurrent ? 'bg-primary/10 border-primary shadow-glow-strong scale-105 z-10' : isCompleted ? 'bg-text-main border-text-main text-background shadow-md' : 'bg-surface border-border text-text-muted opacity-60'}`}
                      >
                        {isCurrent ? (
                          <motion.div 
                            animate={{ 
                              scale: [1, 1.15, 1], 
                              rotate: step.id === 'Preparing' ? [-10, 10, -10, 0] : [0, 0, 0] 
                            }} 
                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            className="text-2xl sm:text-3xl drop-shadow-md relative z-10"
                          >
                            {step.emoji}
                          </motion.div>
                        ) : isCompleted ? (
                          <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-6 h-6 text-background relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></motion.svg>
                        ) : (
                          <span className="text-xl sm:text-2xl grayscale opacity-50 relative z-10">{step.emoji}</span>
                        )}
                        
                        {isCurrent && (
                          <motion.div 
                            animate={{ opacity: [0.2, 0.4, 0.2], scale: [0.8, 1.1, 0.8] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-primary/20 rounded-full blur-md"
                          />
                        )}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-black tracking-tight italic transition-all duration-300 truncate ${isCurrent ? 'text-primary text-lg sm:text-2xl' : isCompleted ? 'text-text-main text-base sm:text-xl' : 'text-text-muted text-base'}`}>{step.label}</h3>
                        <p className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider mt-0.5 transition-all duration-300 truncate ${isCurrent ? 'text-primary/80' : 'text-text-muted/80'}`}>{isCurrent ? step.desc : isCompleted ? 'Completed' : 'Pending'}</p>
                        
                        {isCurrent && order.status !== 'Ready' && (
                          <div className="mt-2.5 h-1 w-full max-w-[160px] bg-primary/10 rounded-full overflow-hidden relative">
                            <motion.div 
                              className="absolute inset-y-0 left-0 w-1/3 bg-primary rounded-full"
                              animate={{ x: ['-100%', '300%'] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ─── Receipt Column ─── */}
          <div className="lg:col-span-5">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass border border-border/50 rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 shadow-xl sticky top-24"
            >
              <h3 className="font-black text-lg sm:text-xl text-text-main tracking-tight italic mb-5 pb-3 border-b border-border/50">Order Summary</h3>
              <div className="space-y-4 mb-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center group/item text-sm sm:text-base">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center bg-secondary rounded-xl text-xs sm:text-sm font-black text-text-main italic border border-border/50">{item.quantity}x</span>
                      <span className="font-bold text-text-main tracking-tight group-hover/item:text-primary transition-colors italic">{item.title}</span>
                    </div>
                    <span className="font-bold text-text-muted italic">{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-dashed border-border/50 flex justify-between items-center">
                <span className="text-text-muted text-xs sm:text-sm font-black uppercase tracking-widest opacity-80">Total</span>
                <span className="text-2xl sm:text-3xl font-black text-primary tracking-tight italic">₹{order.total}</span>
              </div>
              <Button onClick={() => router.push('/menu')} className="w-full h-14 sm:h-16 text-base font-black mt-6 rounded-2xl">Order More Items</Button>
            </motion.div>
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
