"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { motion } from "framer-motion";

export default function OrderTrackingPage() {
  // --- STATE MANAGEMENT ---
  const [order, setOrder] = useState(null); // Stores the current order details and status
  const router = useRouter();

  useEffect(() => {
    const savedOrder = JSON.parse(localStorage.getItem('currentOrder'));
    if (!savedOrder) {
      router.push('/menu');
    } else {
      setOrder(savedOrder);
      
      // Simulate status progression for demo
      if(savedOrder.status === 'Received') {
        setTimeout(() => {
          setOrder(prev => ({...prev, status: 'Preparing'}));
          localStorage.setItem('currentOrder', JSON.stringify({...savedOrder, status: 'Preparing'}));
        }, 3000);
      }
      
      if(savedOrder.status === 'Preparing') {
         setTimeout(() => {
          setOrder(prev => ({...prev, status: 'Ready'}));
          localStorage.setItem('currentOrder', JSON.stringify({...savedOrder, status: 'Ready'}));
        }, 6000);
      }
    }
  }, [router]);

  if (!order) return <div className="min-h-screen bg-background flex justify-center items-center">Loading...</div>;

  const steps = [
    { 
      id: 'Received', 
      label: 'Order Received', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> 
    },
    { 
      id: 'Preparing', 
      label: 'Preparing Food', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg> 
    },
    { 
      id: 'Ready', 
      label: 'Ready for Pickup', 
      icon: <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg> 
    }
  ];

  const currentStepIndex = steps.findIndex(s => s.id === order.status);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="pt-10 pb-6 px-4 mb-2 text-center max-w-5xl mx-auto border-b border-border/50">
        <h1 className="text-2xl font-bold mb-1 text-main tracking-tight">Order #{order.id}</h1>
        <p className="text-muted text-sm font-medium">Placed at {order.time}</p>
      </div>

      <main className="max-w-5xl mx-auto px-4 mt-6">
        {/* UNIQUE FEATURE: Live Queue Tracking Card */}
        <div className="bg-surface rounded-2xl p-5 border border-border flex items-center justify-between mb-6 text-center shadow-md animate-pulse-subtle">
          <div>
            <p className="text-muted text-[10px] font-bold uppercase tracking-widest mb-1">Queue Status</p>
            <p className="text-2xl font-black text-primary">{order.prepTime || '10-15'} <span className="text-sm text-muted font-normal">mins remaining</span></p>
          </div>
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center rotate-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
        </div>

        {/* Stepper with Live Indicators */}
        <div className="bg-surface rounded-3xl p-8 border border-border mb-6 relative shadow-sm overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl"></div>
          
          <div className="absolute left-12 top-12 bottom-12 w-1 bg-secondary rounded-full z-0"></div>
          
          <div className="absolute left-12 top-12 bottom-12 w-1 bg-primary rounded-full z-0 transition-all duration-1000 ease-in-out" 
               style={{ height: currentStepIndex === 0 ? '0%' : currentStepIndex === 1 ? '50%' : '100%' }}></div>

          <div className="flex flex-col gap-10 relative z-10">
            {steps.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <motion.div 
                  key={step.id} 
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.2 }}
                  className="flex items-center gap-6"
                >
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 shadow-sm ${isCompleted ? 'bg-primary border-primary text-surface scale-110' : 'bg-surface border-border text-muted'}`}>
                    {step.icon}
                  </div>
                  <div>
                    <h3 className={`font-bold text-base ${isCurrent ? 'text-primary' : 'text-main'}`}>{step.label}</h3>
                    {isCurrent ? (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="flex h-2 w-2 rounded-full bg-primary animate-ping"></span>
                        <p className="text-xs text-primary font-semibold">Chef is working on it...</p>
                      </div>
                    ) : isCompleted ? (
                      <p className="text-xs text-green-500 font-medium mt-1">Completed</p>
                    ) : (
                      <p className="text-xs text-muted mt-1">Next in queue</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-surface rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-main">Order Details</h3>
            <span className="text-[10px] bg-secondary px-2 py-1 rounded-md font-bold text-muted uppercase">Digital Receipt</span>
          </div>
          <div className="flex flex-col gap-3 mb-5">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center bg-secondary rounded text-[10px] font-bold">{item.quantity}</span>
                  <span className="text-main font-medium">{item.title}</span>
                </div>
                <span className="font-bold text-main">{item.price}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-dashed border-border flex justify-between items-center">
            <span className="text-muted text-sm font-semibold">Amount Paid</span>
            <span className="text-xl font-black text-primary">₹{order.total}</span>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
