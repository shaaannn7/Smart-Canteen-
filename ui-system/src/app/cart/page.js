"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Button from "@/components/Button";

export default function CartPage() {
  // --- STATE MANAGEMENT ---
  const [cart, setCart] = useState({});             // Stores { itemId: quantity }
  const [menuItems, setMenuItems] = useState([]);    // Full list of food items
  const [paymentMethod, setPaymentMethod] = useState("Online"); // 'Online' or 'Cash'
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentStep, setPaymentStep] = useState("qr"); // "qr", "verifying", "success"
  const [isMounted, setIsMounted] = useState(false);
  const [pickupTime, setPickupTime] = useState("Now"); // 'Now' or 'Scheduled'
  const [scheduledTime, setScheduledTime] = useState("");
  const [splitBill, setSplitBill] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    const savedCart = JSON.parse(localStorage.getItem('cart') || '{}');
    const fetchMenu = async () => {
      try {
        const response = await fetch('http://localhost:3005/api/menu');
        if (response.ok) {
          const data = await response.json();
          const formattedItems = data.map(item => ({
            id: item.id,
            title: item.name,
            subtitle: item.category,
            price: `₹${item.price.toFixed(2)}`,
            image: item.image_url || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop'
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
  const taxes = subtotal * 0.05; // 5% tax
  const total = subtotal + taxes;
  const totalItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

  // Handles order placement
  const handlePlaceOrder = async () => {
    if (paymentMethod === 'Online') {
      setIsProcessingPayment(true);
      setPaymentStep("qr");
      
      // Simulate payment processing with visual feedback
      setTimeout(() => {
        setPaymentStep("verifying");
        setTimeout(() => {
          setPaymentStep("success");
          setTimeout(async () => {
            setIsProcessingPayment(false);
            await finalizeOrder();
          }, 1500);
        }, 3000);
      }, 2000);
    } else {
      await finalizeOrder(); // Place order immediately for cash payments
    }
  };

  // Sends the final order data to the MongoDB backend
  const finalizeOrder = async () => {
    try {
      const payload = {
        table_number: localStorage.getItem('tableNumber') || 'Unknown',
        payment_method: paymentMethod,
        pickup_type: pickupTime,
        scheduled_time: pickupTime === 'Scheduled' ? scheduledTime : null,
        split_bill: splitBill ? splitCount : 1,
        items: cartItems.map(i => ({ menu_item_id: i.id, quantity: i.quantity, price: parseFloat(i.price.replace('₹', '')) }))
      };

      const res = await fetch('http://localhost:3005/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Order failed');
      const data = await res.json();

      // Clear cart and redirect to tracking page
      localStorage.removeItem('cart');
      
      // UNIQUE FEATURE: Set a random preparation time to simulate 'Live Queue'
      const prepTime = Math.floor(Math.random() * 10) + 5; 

      localStorage.setItem('currentOrder', JSON.stringify({
        id: data.order_id || Math.floor(Math.random() * 9000) + 1000,
        items: cartItems,
        total: total.toFixed(2),
        status: 'Received',
        prepTime: prepTime,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));

      router.push(`/order?id=${data.order_id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to submit order. Please try again.");
    }
  };

  if (!isMounted) {
    return <div className="min-h-screen bg-background"></div>; // Prevent hydration mismatch
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center pb-24">
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center text-3xl mb-4">🛒</div>
        <h2 className="text-xl font-bold mb-2 text-main">Your cart is empty</h2>
        <p className="text-muted mb-8 text-sm">Looks like you haven't added anything to your cart yet.</p>
        <Button onClick={() => router.push('/menu')}>Browse Menu</Button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative pb-52">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-md z-40 px-4 py-4 border-b border-border flex items-center justify-between">
        <h1 className="text-xl font-bold text-main tracking-tight">Your Cart</h1>
        <span className="bg-secondary text-main px-3 py-1 rounded-full text-xs font-bold border border-border">{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}</span>
      </div>

      <main className="max-w-5xl mx-auto px-4 pt-6">
        {/* Cart Items */}
        <div className="flex flex-col mb-8 divide-y divide-border border-y border-border">
          {cartItems.map((item) => (
            <div key={item.id} className="flex gap-4 py-4 items-center">
              <div className="w-16 h-16 rounded-xl bg-secondary border border-border overflow-hidden relative flex-shrink-0">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-main text-sm line-clamp-1">{item.title}</h3>
                <p className="text-main font-bold text-sm mt-1">{item.price}</p>
              </div>
              <div className="flex items-center gap-3 bg-surface rounded-lg px-2 py-1 border border-border">
                <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center font-medium text-muted hover:text-main active:scale-90 transition-transform">−</button>
                <span className="font-bold text-sm w-4 text-center text-main">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center font-medium text-muted hover:text-main active:scale-90 transition-transform">+</button>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Methods */}
        <div className="mb-6">
          <h3 className="font-bold text-main text-sm mb-3">Payment Method</h3>
          <div className="flex gap-3 max-w-md">
            <button 
              onClick={() => setPaymentMethod('Online')}
              className={`flex-1 py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${paymentMethod === 'Online' ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-border bg-surface text-muted hover:bg-secondary'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span className="font-semibold text-sm">Pay Online</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('Cash')}
              className={`flex-1 py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${paymentMethod === 'Cash' ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-border bg-surface text-muted hover:bg-secondary'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="font-semibold text-sm">Pay at Counter</span>
            </button>
          </div>
        </div>

        {/* UNIQUE FEATURE: Scheduled Pickup */}
        <div className="mb-8 p-4 bg-surface rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-main">Pickup Scheduling</h3>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={() => setPickupTime('Now')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border ${pickupTime === 'Now' ? 'bg-primary text-white border-primary' : 'bg-secondary text-muted border-transparent'}`}
            >
              Order Now
            </button>
            <button 
              onClick={() => setPickupTime('Scheduled')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border ${pickupTime === 'Scheduled' ? 'bg-primary text-white border-primary' : 'bg-secondary text-muted border-transparent'}`}
            >
              Schedule
            </button>
          </div>

          {pickupTime === 'Scheduled' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 pt-4 border-t border-border">
              <label className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 block">Select Pick-up Time</label>
              <input 
                type="time" 
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full bg-secondary border border-border rounded-lg px-4 py-2 outline-none focus:border-primary text-main font-bold"
              />
              <p className="text-[10px] text-primary mt-2 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                Freshly prepared 5 mins before your time.
              </p>
            </motion.div>
          )}
        </div>

        {/* UNIQUE FEATURE: Split Bill */}
        <div className="mb-8 p-4 bg-surface rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="font-bold text-main">Split Bill with Friends</h3>
            </div>
            <button 
              onClick={() => setSplitBill(!splitBill)}
              className={`w-12 h-6 rounded-full transition-all relative ${splitBill ? 'bg-primary' : 'bg-secondary'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${splitBill ? 'right-1' : 'left-1'}`}></div>
            </button>
          </div>

          {splitBill && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="pt-2">
              <div className="flex items-center justify-between mb-4 bg-secondary p-2 rounded-xl">
                <button onClick={() => setSplitCount(Math.max(2, splitCount - 1))} className="w-8 h-8 flex items-center justify-center bg-surface rounded-lg shadow-sm font-bold">-</button>
                <div className="text-center">
                  <p className="text-sm font-black text-main">{splitCount} People</p>
                  <p className="text-[10px] text-muted font-bold tracking-tight">₹{(total / splitCount).toFixed(2)} / each</p>
                </div>
                <button onClick={() => setSplitCount(splitCount + 1)} className="w-8 h-8 flex items-center justify-center bg-surface rounded-lg shadow-sm font-bold">+</button>
              </div>
              <p className="text-[10px] text-muted text-center font-medium italic">Share the table QR code to let friends join this order.</p>
            </motion.div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Checkout Area */}
      <div className="fixed bottom-[64px] inset-x-0 mx-auto max-w-5xl bg-surface border-t border-border p-4 md:rounded-t-2xl z-40">
        <div className="flex justify-between items-center mb-1 text-sm text-muted">
          <span>Subtotal</span>
          <span className="font-medium text-main">₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center mb-3 text-sm text-muted pb-3 border-b border-border/50">
          <span>Taxes (5%)</span>
          <span className="font-medium text-main">₹{taxes.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="font-bold text-main">Total</span>
          <span className="font-bold text-lg text-main">₹{total.toFixed(2)}</span>
        </div>
        <Button onClick={handlePlaceOrder} className="w-full text-base py-3">
          Place Order
        </Button>
      </div>

      {/* Razorpay Fake Payment Overlay */}
      {isProcessingPayment && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-scale-in">
          <div className="bg-surface w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-[#02042b] text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm shadow-inner">R</div>
                <div>
                  <h3 className="font-bold text-lg leading-tight tracking-tight">Checkout Secure</h3>
                  <p className="text-blue-400 text-[10px] font-bold uppercase tracking-widest">Powered by Razorpay</p>
                </div>
              </div>
              <button onClick={() => setIsProcessingPayment(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-8 flex flex-col items-center text-center border-b border-border bg-secondary/30">
              <p className="text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Amount to Pay</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-main/50">₹</span>
                <h2 className="text-5xl font-black text-main tracking-tighter">{total.toFixed(2)}</h2>
              </div>
            </div>
            
            <div className="p-8 flex flex-col items-center">
              {paymentStep === "qr" ? (
                <>
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative w-52 h-52 bg-white border border-border p-3 rounded-2xl shadow-xl flex flex-col items-center justify-center overflow-hidden">
                      <img 
                        src="/user-qr.jpg" 
                        alt="Payment QR Code" 
                        className="w-full h-[85%] object-contain mb-2"
                      />
                      <p className="text-[9px] font-bold text-main/60 tracking-tight">shaandadhich1@okicici</p>
                    </div>
                  </div>
                  
                  <div className="mt-8 mb-8 space-y-4 w-full">
                    <div className="flex items-center justify-center gap-4 grayscale opacity-60">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png" className="h-4 object-contain" alt="UPI" />
                      <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" className="h-4 object-contain" alt="GPay" />
                      <img src="https://upload.wikimedia.org/wikipedia/commons/c/c7/PhonePe_Logo.svg" className="h-4 object-contain" alt="PhonePe" />
                    </div>
                    
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-white flex-shrink-0 flex items-center justify-center text-[10px] font-bold">!</div>
                      <p className="text-xs text-primary/80 font-medium leading-relaxed text-left">
                        Scan the QR code to pay. The system will automatically detect the payment and redirect you.
                      </p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setPaymentStep("verifying");
                      setTimeout(() => {
                        setPaymentStep("success");
                        setTimeout(() => {
                          setIsProcessingPayment(false);
                          finalizeOrder();
                        }, 1500);
                      }, 2000);
                    }} 
                    className="w-full bg-primary text-white font-black py-4 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/20 text-md tracking-wide"
                  >
                    I've Made the Payment
                  </button>
                </>
              ) : paymentStep === "verifying" ? (
                <div className="py-12 flex flex-col items-center">
                  <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6"></div>
                  <h3 className="text-xl font-bold text-main mb-2">Verifying Payment</h3>
                  <p className="text-muted text-sm">Please do not close this window or press back.</p>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center animate-bounce-in">
                  <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white text-4xl mb-6 shadow-lg shadow-green-500/20">
                    ✓
                  </div>
                  <h3 className="text-2xl font-black text-green-600 mb-2">Payment Successful!</h3>
                  <p className="text-muted text-sm font-medium">Redirecting to your order...</p>
                </div>
              )}
            </div>
            
            <div className="bg-secondary/50 p-4 text-center text-[10px] text-muted font-bold flex justify-center items-center gap-2 uppercase tracking-widest border-t border-border">
              <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              PCI DSS Compliant • 256-bit SSL
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
