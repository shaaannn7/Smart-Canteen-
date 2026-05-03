"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ToastProvider";
import { useSocket } from "@/components/SocketProvider";
import { API_ENDPOINTS } from "@/lib/api";
import dynamic from "next/dynamic";
import Image from "next/image";
import Button from "@/components/Button";

const AdminAnalytics = dynamic(() => import("@/components/AdminAnalytics"), {
  ssr: false,
  loading: () => <div className="w-full h-[600px] bg-secondary/20 rounded-[2rem] animate-pulse flex items-center justify-center font-bold text-text-muted">Loading Analytics...</div>
});

const ADMIN_PASSWORD = "canteen123";

export default function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("Orders");
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [filter, setFilter] = useState("All");
  const [kitchenStatus, setKitchenStatus] = useState("Normal");
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isRemoving, setIsRemoving] = useState(null);
  const [newMenuItem, setNewMenuItem] = useState({ name: "", price: "", category: "Meals", image: null });
  const showToast = useToast();
  const socket = useSocket();

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.ORDERS);
      if (res.ok) {
        const data = await res.json();
        const formatted = data.map(o => ({
          id: o.id,
          table_number: o.table_number,
          total: `₹${o.total_price.toFixed(2)}`,
          status: o.order_status,
          items: o.items,
          time: new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })).reverse();
        setOrders(formatted);
      }
    } catch (err) { console.error(err); }
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.MENU);
      if (res.ok) setMenuItems(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.STATUS);
      if (res.ok) {
        const data = await res.json();
        setKitchenStatus(data.kitchen_status);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchOrders();
      fetchMenu();
      fetchStatus();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!socket || !isLoggedIn) return;
    socket.on('new_order', () => {
      showToast({ type: 'info', message: 'New order received!' });
      fetchOrders();
    });
    socket.on('order_updated', fetchOrders);
    socket.on('kitchen_status_updated', (data) => setKitchenStatus(data.kitchen_status));
    return () => {
      socket.off('new_order');
      socket.off('order_updated');
      socket.off('kitchen_status_updated');
    };
  }, [socket, isLoggedIn]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_ENDPOINTS.ORDERS}/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_status: status }),
      });
      if (res.ok) {
        fetchOrders();
        showToast({ type: 'success', message: `Order marked as ${status}` });
      }
    } catch (err) { console.error(err); }
  };

  const handleUpdateKitchenStatus = async (status) => {
    try {
      const res = await fetch(API_ENDPOINTS.STATUS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) setKitchenStatus(status);
    } catch (err) { console.error(err); }
  };

  const toggleStock = async (item) => {
    try {
      const res = await fetch(`${API_ENDPOINTS.MENU}/${item.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ in_stock: item.in_stock ? 0 : 1 }),
      });
      if (res.ok) fetchMenu();
    } catch (err) { console.error(err); }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", newMenuItem.name);
      formData.append("price", parseFloat(newMenuItem.price));
      formData.append("category", newMenuItem.category);
      if (newMenuItem.image) formData.append("image", newMenuItem.image);
      const res = await fetch(API_ENDPOINTS.MENU, { method: "POST", body: formData });
      if (res.ok) {
        setIsMenuModalOpen(false);
        setNewMenuItem({ name: "", price: "", category: "Meals", image: null });
        fetchMenu();
        showToast({ type: 'success', message: 'Menu item added successfully' });
      } else showToast({ type: 'error', message: 'Failed to add menu item' });
    } catch (err) { showToast({ type: 'error', message: 'Error adding menu item' }); }
  };

  const handleEditMenuItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_ENDPOINTS.MENU}/${editingItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingItem.name, price: parseFloat(editingItem.price), category: editingItem.category }),
      });
      if (res.ok) { setEditingItem(null); fetchMenu(); showToast({ type: 'success', message: 'Item updated' }); }
      else showToast({ type: 'error', message: 'Failed to update item' });
    } catch (err) { showToast({ type: 'error', message: 'Error updating item' }); }
  };

  const handleRemoveMenuItem = async (id) => {
    if (!window.confirm("Remove this item?")) return;
    setIsRemoving(id);
    try {
      const res = await fetch(`${API_ENDPOINTS.MENU}/${id}`, { method: "DELETE" });
      if (res.ok) { setMenuItems((prev) => prev.filter((i) => i.id !== id)); showToast({ type: 'success', message: 'Item removed' }); }
      else showToast({ type: 'error', message: 'Failed to remove item' });
    } catch (err) { showToast({ type: 'error', message: 'Error removing item' }); }
    finally { setIsRemoving(null); }
  };

  const filteredOrders = filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total.replace("₹", "")), 0);
  const itemFrequency = {};
  orders.forEach((o) => o.items.forEach((i) => { itemFrequency[i.name] = (itemFrequency[i.name] || 0) + i.qty; }));
  const topItems = Object.entries(itemFrequency).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const hourlyRevenue = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    orders: 0,
    revenue: 0
  }));

  orders.forEach(o => {
    const hour = new Date(o.created_at || Date.now()).getHours();
    hourlyRevenue[hour].orders += 1;
    hourlyRevenue[hour].revenue += parseFloat(o.total.replace("₹", ""));
  });

  const peakHoursData = hourlyRevenue.filter(h => h.orders > 0);

  const categoryTotals = {};
  menuItems.forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

  const COLORS = ['#ff5722', '#ff7043', '#ff8a65', '#ffab91', '#ffccbc'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-amber-500 bg-amber-500/5 border-amber-500/20';
      case 'Preparing': return 'text-blue-500 bg-blue-500/5 border-blue-500/20';
      case 'Ready': return 'text-green-500 bg-green-500/5 border-green-500/20';
      case 'Completed': return 'text-text-muted bg-secondary border-border/50';
      default: return 'text-text-muted';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-surface p-12 rounded-[3rem] border border-border/40 shadow-2xl w-full max-w-md text-center">
          <div className="w-24 h-24 bg-text-main rounded-[2rem] flex items-center justify-center text-background text-4xl mb-10 mx-auto italic shadow-xl">K</div>
          <h2 className="text-4xl font-black text-text-main tracking-tighter italic mb-4">Command Center.</h2>
          <p className="text-text-muted text-[11px] font-black uppercase tracking-[0.4em] mb-12 opacity-40">Staff Authentication Required</p>
          <input type="password" placeholder="Enter security key" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-secondary border-2 border-transparent rounded-2xl px-8 py-5 mb-6 outline-none focus:border-primary/30 text-center font-black tracking-[0.5em] transition-all" />
          <Button onClick={() => password === ADMIN_PASSWORD ? setIsLoggedIn(true) : showToast({ type: 'error', message: 'Access Denied' })} className="py-5 rounded-2xl shadow-xl">Authorize</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32 overflow-x-hidden">
      <header className="sticky top-0 glass z-[60] border-b border-border/50 px-8 h-24 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-text-main rounded-2xl flex items-center justify-center text-background font-black text-lg shadow-xl italic">K</div>
          <div>
            <h1 className="text-xl font-black text-text-main tracking-tighter italic leading-none">Kitchen Dashboard</h1>
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em] mt-2 opacity-40">Live Control Center</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="h-10 w-[1px] bg-border" />
          <div className="flex flex-col items-end">
            <p className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Kitchen Status</p>
            <button 
              onClick={() => handleUpdateKitchenStatus(kitchenStatus === "Normal" ? "Busy" : "Normal")}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border-2 ${kitchenStatus === "Normal" ? "bg-green-500/5 text-green-600 border-green-500/20" : "bg-primary text-white border-primary shadow-lg shadow-primary/20 animate-pulse"}`}
            >
              {kitchenStatus} Mode
            </button>
          </div>
          <button onClick={() => setIsLoggedIn(false)} className="w-12 h-12 rounded-2xl bg-secondary hover:bg-red-500/10 hover:text-red-500 transition-all flex items-center justify-center text-text-muted">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 pt-16">
        {/* ─── Metrics Grid ─── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          {[
            { label: "Active Orders", value: orders.filter(o => o.status !== "Completed").length, icon: "🔥" },
            { label: "Revenue today", value: `₹${totalRevenue.toFixed(0)}`, icon: "💰" },
            { label: "Pending Prep", value: pendingCount, icon: "⏳" },
            { label: "Avg Prep Time", value: "12m", icon: "⏱" }
          ].map((m, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-surface p-8 rounded-[2.5rem] border border-border/40 shadow-soft group hover:border-primary/20 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <span className="text-3xl grayscale group-hover:grayscale-0 transition-all duration-500">{m.icon}</span>
                <span className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-[10px] font-black text-text-muted`}>+4%</span>
              </div>
              <p className="text-[10px] font-black text-text-muted/40 uppercase tracking-[0.3em] mb-2">{m.label}</p>
              <h3 className="text-4xl font-black text-text-main tracking-tighter italic">{m.value}</h3>
            </motion.div>
          ))}
        </div>

        {/* ─── Tab Navigation ─── */}
        <div className="flex gap-4 mb-12 bg-secondary/50 p-2 rounded-[2rem] w-fit border border-border/50">
          {["Orders", "Inventory", "Sales"].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-10 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] transition-all duration-500 ${activeTab === tab ? 'bg-text-main text-background shadow-xl scale-105 italic' : 'text-text-muted hover:text-text-main'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "Orders" && (
            <motion.div 
              key="orders"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-10"
            >
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {["All", "Pending", "Preparing", "Ready", "Completed"].map(f => (
                  <button 
                    key={f} 
                    onClick={() => setFilter(f)}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border-2 transition-all ${filter === f ? 'bg-primary/5 text-primary border-primary/20 italic' : 'bg-surface text-text-muted border-transparent hover:border-border'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredOrders.map((order) => (
                  <motion.div layout key={order.id} className="bg-surface border border-border/40 rounded-[3rem] p-10 shadow-soft hover:shadow-xl transition-all group">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <p className="text-[10px] font-black text-text-muted/40 uppercase tracking-[0.3em] mb-2">Order #{order.id.slice(-4)}</p>
                        <h4 className="text-2xl font-black text-text-main tracking-tighter italic">Table {order.table_number}</h4>
                      </div>
                      <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border-2 ${getStatusColor(order.status)}`}>{order.status}</span>
                    </div>
                    <div className="space-y-4 mb-10 border-l-4 border-secondary pl-6">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="font-black text-text-main tracking-tight"><span className="opacity-30 mr-3">{item.qty}x</span> {item.name}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-4 pt-8 border-t border-border/50">
                      {order.status === "Pending" && (
                        <button onClick={() => handleUpdateStatus(order.id, "Preparing")} className="flex-1 bg-primary text-white font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95 transition-all">Start Prep</button>
                      )}
                      {order.status === "Preparing" && (
                        <button onClick={() => handleUpdateStatus(order.id, "Ready")} className="flex-1 bg-green-500 text-white font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-green-500/20 hover:brightness-110 active:scale-95 transition-all">Mark Ready</button>
                      )}
                      {order.status === "Ready" && (
                        <button onClick={() => handleUpdateStatus(order.id, "Completed")} className="flex-1 bg-text-main text-background font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all">Complete</button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "Inventory" && (
            <motion.div key="inventory" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <div className="flex justify-between items-center mb-12">
                <h2 className="text-4xl font-black text-text-main tracking-tighter italic">Stock Control.</h2>
                <Button onClick={() => setIsMenuModalOpen(true)} className="w-fit px-10 rounded-2xl">+ New Recipe</Button>
              </div>
              <div className="bg-surface rounded-[3rem] border border-border/40 overflow-hidden shadow-soft">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-secondary/50 border-b border-border/50">
                      <th className="px-10 py-6 text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em]">Dish</th>
                      <th className="px-10 py-6 text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em]">Status</th>
                      <th className="px-10 py-6 text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em]">Price</th>
                      <th className="px-10 py-6 text-[10px] font-black text-text-muted/60 uppercase tracking-[0.4em]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {menuItems.map((item) => (
                      <tr key={item.id} className="hover:bg-secondary/20 transition-colors group">
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-secondary border border-border relative">
                              <Image src={item.image_url} alt={item.name} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                            </div>
                            <div>
                              <p className="font-black text-text-main italic text-lg tracking-tight leading-none">{item.name}</p>
                              <p className="text-[10px] font-black text-text-muted/40 uppercase tracking-[0.2em] mt-2">{item.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <button onClick={() => toggleStock(item)} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border-2 transition-all ${item.in_stock ? "bg-green-500/5 text-green-600 border-green-500/20" : "bg-red-500/5 text-red-600 border-red-500/20"}`}>{item.in_stock ? "In Stock" : "Out of Stock"}</button>
                        </td>
                        <td className="px-10 py-8"><p className="font-black text-text-main italic text-lg tracking-tighter">₹{item.price.toFixed(2)}</p></td>
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-3">
                            <button onClick={() => setEditingItem(item)} className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-text-muted hover:bg-text-main hover:text-background transition-all">✎</button>
                            <button onClick={() => handleRemoveMenuItem(item.id)} className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center text-text-muted hover:bg-red-500 hover:text-white transition-all">✕</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "Sales" && (
            <motion.div key="sales" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <AdminAnalytics totalRevenue={totalRevenue} orders={orders} menuItems={menuItems} pendingCount={pendingCount} peakHoursData={peakHoursData} topItems={topItems} categoryData={categoryData} COLORS={COLORS} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {(isMenuModalOpen || editingItem) && (
          <div className="fixed inset-0 bg-text-main/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-surface border border-border p-10 rounded-[2.5rem] shadow-2xl w-full max-w-xl relative">
              <button onClick={() => { setIsMenuModalOpen(false); setEditingItem(null); }} className="absolute top-8 right-8 w-10 h-10 bg-secondary rounded-xl flex items-center justify-center text-text-muted hover:text-primary transition-all"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
              <div className="mb-10"><h2 className="text-3xl font-black text-text-main tracking-tight italic">{isMenuModalOpen ? "New Item" : "Edit Item"}</h2><p className="text-text-muted text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Inventory Management</p></div>
              <form onSubmit={isMenuModalOpen ? handleAddMenuItem : handleEditMenuItem} className="flex flex-col gap-6">
                <div><label className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2 block ml-1">Food Name</label><input required type="text" placeholder="e.g. Double Cheese Burger" value={isMenuModalOpen ? newMenuItem.name : editingItem.name} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, name: e.target.value }) : setEditingItem({ ...editingItem, name: e.target.value })} className="w-full bg-secondary border border-border rounded-2xl px-6 py-4 outline-none focus:border-primary/50 text-text-main font-bold transition-all" /></div>
                <div className="grid grid-cols-2 gap-6">
                  <div><label className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2 block ml-1">Price (₹)</label><input required type="number" step="0.01" placeholder="0.00" value={isMenuModalOpen ? newMenuItem.price : editingItem.price} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, price: e.target.value }) : setEditingItem({ ...editingItem, price: e.target.value })} className="w-full bg-secondary border border-border rounded-2xl px-6 py-4 outline-none focus:border-primary/50 text-text-main font-bold italic transition-all" /></div>
                  <div><label className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2 block ml-1">Category</label><select value={isMenuModalOpen ? newMenuItem.category : editingItem.category} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, category: e.target.value }) : setEditingItem({ ...editingItem, category: e.target.value })} className="w-full bg-secondary border border-border rounded-2xl px-6 py-4 outline-none focus:border-primary/50 text-text-main font-bold appearance-none cursor-pointer transition-all">{["Meals", "Fast Food", "Healthy", "Drinks", "Snacks"].map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                </div>
                {isMenuModalOpen && (<div><label className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-2 block ml-1">Product Photo</label><input type="file" accept="image/*" onChange={(e) => setNewMenuItem({ ...newMenuItem, image: e.target.files[0] })} className="w-full bg-secondary border-2 border-dashed border-border rounded-2xl px-6 py-8 text-xs font-bold text-text-muted text-center cursor-pointer hover:border-primary/50 transition-all" /></div>)}
                <button type="submit" className="w-full bg-primary text-white font-black rounded-2xl py-5 hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-primary/20 tracking-[0.2em] uppercase text-xs mt-4">{isMenuModalOpen ? "Deploy to Menu" : "Update Database"}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
