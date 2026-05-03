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
    { id: 'Received', label: 'Order Logged', desc: 'Acknowledged by kitchen', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'Preparing', label: 'In the Pan', desc: 'Chef is crafting your meal', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
    { id: 'Ready', label: 'Service Ready', desc: 'Counter pickup available', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' }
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
            className="fixed inset-0 z-[100] bg-background/90 backdrop-blur-3xl flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0.2, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="w-48 h-48 bg-primary rounded-[4rem] flex items-center justify-center text-white text-8xl shadow-2xl mb-12 relative"
            >
              ✓
            </motion.div>
            <h1 className="text-6xl font-black text-text-main tracking-tighter leading-none mb-4 italic">Success.</h1>
            <p className="text-text-muted text-[11px] font-black uppercase tracking-[0.5em] opacity-40">Your order is now in the queue</p>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-4xl mx-auto px-8 pt-36 flex flex-col gap-16">
        <header>
          <p className="text-[11px] font-black text-primary uppercase tracking-[0.4em] mb-4">Live Updates</p>
          <h1 className="text-6xl font-black text-text-main tracking-tighter leading-none italic">Tracking.</h1>
          <div className="flex items-center gap-6 mt-10">
            <span className="bg-text-main text-background px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest italic">Order #{order.id.slice(-6)}</span>
            <span className="text-text-muted text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Received at {order.time}</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* ─── Progress Column ─── */}
          <div className="lg:col-span-7 flex flex-col gap-12">
            <AnimatePresence mode="wait">
              {order.status === 'Ready' ? (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-primary p-12 rounded-[3.5rem] text-center shadow-2xl relative overflow-hidden group"
                >
                  <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 4, repeat: Infinity }} className="absolute inset-0 bg-white" />
                  <div className="relative z-10">
                    <span className="text-7xl mb-8 block drop-shadow-2xl">🎁</span>
                    <h3 className="text-4xl font-black text-white tracking-tighter italic mb-3">Service Ready.</h3>
                    <p className="text-white/80 text-[11px] font-black uppercase tracking-[0.3em]">Head to the pickup counter now</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface p-10 rounded-[3.5rem] flex items-center justify-between shadow-soft border border-border/40 relative overflow-hidden group"
                >
                  <div className="absolute right-0 top-0 bottom-0 w-48 bg-primary/5 skew-x-[25deg] translate-x-16 transition-transform duration-1000 group-hover:translate-x-8" />
                  <div className="relative z-10">
                    <p className="text-text-muted/40 text-[10px] font-black uppercase tracking-[0.4em] mb-3">Estimated wait</p>
                    <h3 className="text-5xl font-black text-text-main tracking-tighter italic">
                      {order.prepTime || '10'} <span className="text-base font-bold not-italic uppercase tracking-[0.3em] opacity-20 ml-2">mins</span>
                    </h3>
                  </div>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="w-20 h-20 bg-secondary rounded-[2rem] flex items-center justify-center text-primary shadow-inner">
                    <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-surface rounded-[3.5rem] p-12 border border-border/40 shadow-soft relative overflow-hidden">
              <div className="absolute left-[71px] top-20 bottom-20 w-1.5 bg-secondary rounded-full" />
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                className="absolute left-[71px] top-20 w-1.5 bg-primary rounded-full shadow-[0_0_20px_rgba(255,87,34,0.4)]"
              />

              <div className="flex flex-col gap-16 relative z-10">
                {steps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <motion.div key={step.id} layout className="flex items-center gap-12 group/step">
                      <motion.div layout className={`w-16 h-16 rounded-[1.8rem] flex items-center justify-center transition-all duration-700 border-2 ${isCompleted ? 'bg-text-main border-text-main text-background shadow-xl' : 'bg-surface border-border text-text-muted opacity-30 group-hover/step:opacity-50'}`}>
                        {isCompleted ? (
                          <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></motion.svg>
                        ) : (
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d={step.icon} /></svg>
                        )}
                      </motion.div>
                      <div className="flex-1">
                        <h3 className={`font-black text-xl tracking-tighter italic transition-colors duration-500 ${isCurrent ? 'text-primary' : isCompleted ? 'text-text-main' : 'text-text-muted'}`}>{step.label}</h3>
                        <p className={`text-[10px] font-black uppercase tracking-[0.3em] mt-2 transition-all duration-500 ${isCurrent ? 'text-primary/60' : 'text-text-muted/40'}`}>{isCurrent ? step.desc : isCompleted ? 'Verified' : 'Pending'}</p>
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
              className="glass-card rounded-[3.5rem] p-12 border border-white/20 shadow-2xl sticky top-36"
            >
              <h3 className="font-black text-2xl text-text-main tracking-tighter italic mb-10 pb-6 border-b border-border/50">Receipt.</h3>
              <div className="space-y-6 mb-12">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center group/item">
                    <div className="flex items-center gap-5">
                      <span className="w-10 h-10 flex items-center justify-center bg-secondary rounded-[1.2rem] text-[11px] font-black text-text-main italic border border-border/50">{item.quantity}x</span>
                      <span className="text-base font-black text-text-main tracking-tight group-hover/item:text-primary transition-colors italic">{item.title}</span>
                    </div>
                    <span className="text-sm font-black text-text-muted italic">{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="pt-10 border-t border-dashed border-border/50 flex justify-between items-center">
                <span className="text-text-muted text-[11px] font-black uppercase tracking-[0.4em] opacity-40">Total</span>
                <span className="text-5xl font-black text-primary tracking-tighter italic">₹{order.total}</span>
              </div>
              <Button onClick={() => router.push('/menu')} className="w-full py-6 text-lg mt-12 rounded-[2rem]">Return Home</Button>
            </motion.div>
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
