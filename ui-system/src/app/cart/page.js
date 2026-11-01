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
        name: 'Luna Cafe',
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

      <main className="container-premium pt-20 sm:pt-28 max-w-3xl px-3 sm:px-6">
        <header className="mb-6 sm:mb-10">
          <p className="text-xs sm:text-sm font-black text-primary uppercase tracking-widest mb-1">Review & Checkout</p>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl sm:text-4xl font-black text-text-main tracking-tight italic">Your Bag</h1>
            <span className="bg-secondary px-3 py-1.5 rounded-xl text-xs font-bold text-text-muted">
              {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </header>

        {/* ─── Cart Items Section ─── */}
        <section className="mb-8 sm:mb-10">
          <AnimatePresence mode="popLayout">
            {cartItems.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16 bg-surface rounded-3xl border border-border/50 border-dashed px-4"
              >
                <span className="text-5xl mb-4 block opacity-60">🛒</span>
                <h3 className="text-xl font-black text-text-main mb-2 italic">Your bag is empty</h3>
                <p className="text-text-muted text-xs sm:text-sm mb-6 font-bold opacity-70">Browse Luna Cafe's menu to add items.</p>
                <Button onClick={() => router.push('/menu')} className="w-fit mx-auto px-8 py-3.5 shadow-xl text-xs sm:text-sm">Explore Menu</Button>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-3 sm:gap-4">
                {cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group bg-surface p-3.5 sm:p-5 rounded-2xl border border-border/40 flex items-center gap-3.5 sm:gap-5 shadow-sm"
                  >
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-secondary shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.title} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-bold uppercase opacity-50">No Img</div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-black text-text-main tracking-tight truncate italic">{item.title}</h3>
                          <p className="text-[10px] sm:text-xs font-semibold text-text-muted uppercase tracking-wider">{item.subtitle}</p>
                        </div>
                        <span className="text-sm sm:text-base font-black text-primary tracking-tight shrink-0 italic">{item.price}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 bg-secondary/60 p-1.5 rounded-xl border border-border/40">
                          <motion.button 
                            whileTap={{ scale: 0.8 }}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-surface flex items-center justify-center text-text-main font-black shadow-sm text-xs active:bg-primary active:text-white"
                            aria-label="Decrease quantity"
                          >
                            -
                          </motion.button>
                          <span className="text-xs sm:text-sm font-black text-text-main w-5 text-center">{item.quantity}</span>
                          <motion.button 
                            whileTap={{ scale: 0.8 }}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-surface flex items-center justify-center text-text-main font-black shadow-sm text-xs active:bg-primary active:text-white"
                            aria-label="Increase quantity"
                          >
                            +
                          </motion.button>
                        </div>
                        
                        <button 
                          onClick={() => updateQuantity(item.id, -item.quantity)}
                          className="text-[11px] sm:text-xs font-bold text-red-500/70 hover:text-red-500 uppercase tracking-wider py-1 px-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* ─── Payment Method Selection ─── */}
        {cartItems.length > 0 && (
          <section className="mb-8">
            <h2 className="text-base sm:text-lg font-black text-text-main tracking-tight mb-3 italic">Payment Method</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => setPaymentMethod('Online')}
                className={`p-3.5 sm:p-5 rounded-2xl border text-left transition-all ${paymentMethod === 'Online' ? 'border-primary bg-primary/10 text-text-main shadow-sm' : 'border-border/50 bg-surface text-text-muted'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">💳</span>
                  <span className="font-black text-xs sm:text-sm uppercase tracking-wider">Online Pay</span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold opacity-70">UPI • Cards • NetBanking</p>
              </motion.button>

              <motion.button 
                whileTap={{ scale: 0.98 }}
                onClick={() => setPaymentMethod('Cash')}
                className={`p-3.5 sm:p-5 rounded-2xl border text-left transition-all ${paymentMethod === 'Cash' ? 'border-primary bg-primary/10 text-text-main shadow-sm' : 'border-border/50 bg-surface text-text-muted'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">💵</span>
                  <span className="font-black text-xs sm:text-sm uppercase tracking-wider">Counter Pay</span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold opacity-70">Pay when picking up</p>
              </motion.button>
            </div>
          </section>
        )}
      </main>

      {/* ─── Premium Mobile-Optimized Order Summary ─── */}
      {cartItems.length > 0 && (
        <motion.form 
          onSubmit={(e) => { e.preventDefault(); handlePlaceOrder(); }}
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-3xl mx-auto glass border border-border/50 p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] shadow-xl relative z-10 mb-28 sm:mb-32"
        >
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="flex justify-between items-center pb-4 border-b border-border/40">
              <div className="flex items-center gap-4 sm:gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] sm:text-xs font-black text-text-muted uppercase tracking-widest">Items ({itemCount})</span>
                  <span className="text-sm sm:text-base font-bold text-text-main italic">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="w-px h-7 bg-border/60" />
                <div className="flex flex-col">
                  <span className="text-[10px] sm:text-xs font-black text-text-muted uppercase tracking-widest">Taxes (5%)</span>
                  <span className="text-sm sm:text-base font-bold text-text-main italic">₹{taxes.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-widest">Total Payable</span>
                <span className="text-2xl sm:text-3xl md:text-4xl font-black text-text-main italic">₹{total.toFixed(2)}</span>
              </div>
            </div>
            
            <Button 
              type="submit"
              disabled={isProcessing || cartItems.length === 0} 
              variant="primary" 
              className="h-14 sm:h-16 text-base sm:text-lg font-black tracking-wide shadow-xl rounded-2xl sm:rounded-[1.75rem] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : (
                <>
                  <span>Place Order</span>
                  <span className="opacity-70">•</span>
                  <span>₹{total.toFixed(2)}</span>
                </>
              )}
            </Button>
            
            <div className="flex justify-center items-center gap-3 opacity-60">
              <span className="h-px w-6 bg-text-main" />
              <p className="text-[10px] sm:text-xs text-text-muted font-bold uppercase tracking-widest">🔒 Secure Checkout • Luna Cafe</p>
              <span className="h-px w-6 bg-text-main" />
            </div>
          </div>
        </motion.form>
      )}
      <BottomNav />
    </div>
  );
}
