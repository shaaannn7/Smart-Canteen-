"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Button from "@/components/Button";
import Navbar from "@/components/Navbar";
import { useToast } from "@/components/ToastProvider";
import { API_ENDPOINTS } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export default function CartPage() {
  const [cart, setCart] = useState({});
  const [menuItems, setMenuItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Online");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [pickupTime, setPickupTime] = useState("Now");
  const [scheduledTime, setScheduledTime] = useState("");
  const [splitBill, setSplitBill] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const router = useRouter();
  const showToast = useToast();

  useEffect(() => {
    setIsMounted(true);
    const savedCart = JSON.parse(localStorage.getItem('cart') || '{}');
    const fetchMenu = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.MENU);
        if (response.ok) {
          const data = await response.json();
          const formattedItems = data.map(item => ({
            id: item.id,
            title: item.name,
            subtitle: item.category,
            price: `₹${item.price.toFixed(2)}`,
            image: item.image_url || null
          }));
          setMenuItems(formattedItems);
        }
      } catch (error) {
        console.error("Failed to fetch menu for cart:", error);
      }
    };
    fetchMenu();
    setCart(savedCart);
  }, []);

  const updateQuantity = (id, delta) => {
    setCart(prev => {
      const newQty = (prev[id] || 0) + delta;
      const newCart = { ...prev };
      if (newQty <= 0) {
        delete newCart[id];
      } else {
        newCart[id] = newQty;
      }
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const getCartItems = () => {
    return Object.entries(cart).map(([id, quantity]) => {
      const item = menuItems.find(i => i.id.toString() === id.toString());
      return item ? { ...item, quantity } : null;
    }).filter(Boolean);
  };

  const cartItems = getCartItems();
  const subtotal = cartItems.reduce((sum, item) => sum + (parseFloat(item.price.replace('₹', '')) * item.quantity), 0);
  const taxes = subtotal * 0.05;
  const total = subtotal + taxes;
  const totalItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const createInternalOrder = async () => {
    const payload = {
      table_number: localStorage.getItem('tableNumber') || 'Unknown',
      payment_method: paymentMethod,
      items: cartItems.map(i => ({
        menu_item_id: i.id,
        quantity: i.quantity,
        price: parseFloat(i.price.replace('₹', ''))
      }))
    };
    const res = await fetch(API_ENDPOINTS.ORDERS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create order');
    }
    return await res.json();
  };

  const navigateToTracking = (orderId) => {
    localStorage.removeItem('cart');
    const prepTime = Math.floor(Math.random() * 10) + 5;
    const currentOrder = {
      id: orderId,
      status: 'Pending',
      payment_status: paymentMethod === 'Online' ? 'Paid' : 'Pending',
      payment_method: paymentMethod,
      items: cartItems,
      total: total.toFixed(2),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      prepTime
    };
    localStorage.setItem('currentOrder', JSON.stringify(currentOrder));
    const history = JSON.parse(localStorage.getItem('orderHistory') || '[]');
    if (!history.includes(orderId)) {
      history.unshift(orderId);
      localStorage.setItem('orderHistory', JSON.stringify(history));
    }
    showToast({ type: 'success', message: 'Order placed successfully!' });
    router.push(`/order?id=${orderId}`);
  };

  const openRazorpayCheckout = async (orderId) => {
    const rpRes = await fetch(`${API_ENDPOINTS.PAYMENT}/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId })
    });
    if (!rpRes.ok) {
      const err = await rpRes.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create payment order');
    }
    const { razorpay_order_id, amount, currency, key_id, is_beta } = await rpRes.json();
    
    // --- BETA MODE HANDLER ---
    if (is_beta) {
      showToast({ type: 'info', message: '[BETA] Simulating payment processing...' });
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const verifyRes = await fetch(`${API_ENDPOINTS.PAYMENT}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature',
          order_id: orderId
        })
      });

      if (!verifyRes.ok) throw new Error('Mock verification failed');
      return { success: true };
    }

    return new Promise((resolve, reject) => {
      const options = {
        key: key_id,
        amount,
        currency,
        name: 'Smart Canteen',
        description: `Order #${orderId}`,
        order_id: razorpay_order_id,
        handler: async function (response) {
          try {
            const verifyRes = await fetch(`${API_ENDPOINTS.PAYMENT}/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: orderId
              })
            });
            if (!verifyRes.ok) {
              const err = await verifyRes.json().catch(() => ({}));
              throw new Error(err.error || 'Payment verification failed');
            }
            resolve(response);
          } catch (err) {
            reject(err);
          }
        },
        modal: { ondismiss: () => reject(new Error('Payment cancelled by user')) },
        theme: { color: '#ff5722' },
        notes: { internal_order_id: orderId }
      };
      if (typeof window.Razorpay === 'undefined') {
        reject(new Error('Razorpay SDK not loaded.'));
        return;
      }
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => reject(new Error(response.error?.description || 'Payment failed')));
      rzp.open();
    });
  };

  const handlePlaceOrder = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const orderData = await createInternalOrder();
      const orderId = orderData.order_id;
      if (paymentMethod === 'Online') await openRazorpayCheckout(orderId);
      navigateToTracking(orderId);
    } catch (err) {
      console.error('Order/Payment error:', err);
      showToast({ type: err.message === 'Payment cancelled by user' ? 'info' : 'error', message: err.message || 'Something went wrong.' });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isMounted) return <div className="min-h-screen bg-background" />;

  return (
    <div className="min-h-screen bg-background pb-32 overflow-x-hidden">
      <Navbar />

      <main className="container-premium pt-48 max-w-4xl">
        <header className="mb-16">
          <p className="text-sm md:text-base font-black text-primary uppercase tracking-[0.4em] mb-4">Checkout</p>
          <h1 className="text-6xl font-black text-text-main tracking-tighter leading-none italic">Your Bag.</h1>
        </header>

        {/* ─── Cart Items Section ─── */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-10 pb-6 border-b border-border/50">
            <h2 className="text-xl font-black text-text-main tracking-tight italic">Selected Items</h2>
            <span className="bg-secondary px-4 py-2 sm:py-3 rounded-xl text-xs md:text-sm font-black text-text-muted uppercase tracking-widest">{totalItemsCount} Items</span>
          </div>

          <AnimatePresence mode="popLayout">
            {cartItems.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-24 bg-surface rounded-[3rem] border border-border/50 border-dashed"
              >
                <span className="text-6xl mb-8 block opacity-60">🛒</span>
                <h3 className="text-2xl font-black text-text-main mb-3 italic">Bag is Empty</h3>
                <p className="text-text-muted mb-10 font-bold opacity-60">Looks like you haven't added anything yet.</p>
                <Button onClick={() => router.push('/menu')} className="w-fit px-12 py-5 shadow-2xl">Start Browsing</Button>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-6">
                {cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group bg-surface p-6 rounded-[2.5rem] border border-border/40 flex flex-col md:flex-row items-center gap-8 hover-elevate"
                  >
                    <div className="relative w-28 h-28 rounded-[2rem] overflow-hidden bg-secondary">
                      {item.image ? (
                        <Image src={item.image} alt={item.title} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs md:text-sm font-black uppercase opacity-60">No Image</div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4 md:gap-0">
                        <div>
                          <h3 className="text-lg font-black text-text-main tracking-tight group-hover:text-primary transition-colors italic">{item.title}</h3>
                          <p className="text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.2em] mt-1 opacity-80">{item.subtitle}</p>
                        </div>
                        <span className="text-xl font-black text-text-main tracking-tighter italic">{item.price}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6 bg-secondary/50 p-3 md:p-4 rounded-2xl border border-border/50">
                          <motion.button 
                            whileTap={{ scale: 0.8 }}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-text-main hover:bg-primary hover:text-white transition-all shadow-sm font-black"
                          >
                            -
                          </motion.button>
                          <span className="text-sm font-black text-text-main w-6 text-center italic">{item.quantity}</span>
                          <motion.button 
                            whileTap={{ scale: 0.8 }}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-text-main hover:bg-primary hover:text-white transition-all shadow-sm font-black"
                          >
                            +
                          </motion.button>
                        </div>
                        
                        <motion.button 
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQuantity(item.id, -item.quantity)}
                          className="text-xs md:text-sm font-black text-red-500/40 hover:text-red-500 uppercase tracking-widest transition-colors px-4 py-2"
                        >
                          Remove
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* ─── Advanced Payment Selection ─── */}
        <section className="mb-20">
          <div className="flex items-center justify-between mb-10 pb-6 border-b border-border/50">
            <h2 className="text-xl font-black text-text-main tracking-tight italic">Settlement</h2>
            <p className="text-xs md:text-sm font-black text-text-muted uppercase tracking-widest">Select your preference</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.button 
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPaymentMethod('Online')}
              className={`group flex items-center gap-8 p-10 rounded-[3rem] border transition-all duration-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 hover-elevate ${paymentMethod === 'Online' ? 'border-primary bg-primary/5 text-text-main shadow-glow-subtle' : 'border-border/40 bg-surface text-text-muted hover:border-primary/20'}`}
            >
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 ${paymentMethod === 'Online' ? 'bg-background/10 text-background rotate-[-10deg]' : 'bg-secondary text-text-muted group-hover:bg-primary/10 group-hover:text-primary'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-black text-sm uppercase tracking-[0.3em]">Instant Pay</p>
                <p className={`text-xs md:text-sm font-bold mt-2 tracking-widest ${paymentMethod === 'Online' ? 'opacity-80' : 'opacity-60'}`}>UPI • Cards • Wallets</p>
              </div>
            </motion.button>

            <motion.button 
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPaymentMethod('Cash')}
              className={`group flex items-center gap-8 p-10 rounded-[3rem] border transition-all duration-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 hover-elevate ${paymentMethod === 'Cash' ? 'border-primary bg-primary/5 text-text-main shadow-glow-subtle' : 'border-border/40 bg-surface text-text-muted hover:border-primary/20'}`}
            >
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 ${paymentMethod === 'Cash' ? 'bg-background/10 text-background rotate-[10deg]' : 'bg-secondary text-text-muted group-hover:bg-primary/10 group-hover:text-primary'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-black text-sm uppercase tracking-[0.3em]">Counter</p>
                <p className={`text-xs md:text-sm font-bold mt-2 tracking-widest ${paymentMethod === 'Cash' ? 'opacity-80' : 'opacity-60'}`}>Pay on Delivery</p>
              </div>
            </motion.button>
          </div>
        </section>
      </main>

      {/* ─── Premium Bottom Summary ─── */}
      <motion.form 
        onSubmit={(e) => { e.preventDefault(); handlePlaceOrder(); }}
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.2 }}
        className="w-full max-w-3xl mx-auto glass border border-border/50 p-10 rounded-[3.5rem] shadow-2xl relative z-10 mb-32"
      >
        <div className="flex flex-col gap-10">
          <div className="flex justify-between items-center px-4">
            <div className="flex items-center gap-10">
              <div className="flex flex-col">
                <span className="text-xs md:text-sm font-black text-text-muted/90 uppercase tracking-[0.3em] mb-2">Net</span>
                <span className="text-lg font-black text-text-main tracking-tighter italic">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="w-[1px] h-10 bg-border" />
              <div className="flex flex-col">
                <span className="text-xs md:text-sm font-black text-text-muted/90 uppercase tracking-[0.3em] mb-2">Service</span>
                <span className="text-lg font-black text-text-main tracking-tighter italic">₹{taxes.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-sm md:text-base font-black text-primary uppercase tracking-[0.4em] mb-3">Total Payable</span>
              <span className="text-5xl font-black text-text-main tracking-[0.02em] leading-none italic">₹{total.toFixed(2)}</span>
            </div>
          </div>
          
          <Button 
            type="submit"
            disabled={isProcessing || cartItems.length === 0} 
            variant="primary" 
            className="py-6 text-lg shadow-2xl rounded-[2rem] active:scale-[0.98] transition-all"
          >
            {isProcessing ? 'Verifying Transaction...' : 'Complete Order'}
          </Button>
          
          <div className="flex justify-center items-center gap-4 opacity-70">
            <span className="h-px w-8 bg-text-main" />
            <p className="text-xs text-text-main font-black uppercase tracking-[0.4em]">Encrypted Checkout</p>
            <span className="h-px w-8 bg-text-main" />
          </div>
        </div>
      </motion.form>
      <BottomNav />
    </div>
  );
}
