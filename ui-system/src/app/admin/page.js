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

// Premium Icons Set
const Icons = {
  Menu: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  X: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
  Orders: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
  Inventory: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Analytics: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>,
  Search: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  Logout: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>,
  ChevronLeft: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>,
  ChevronRight: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
};

export default function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("Orders");
  
  // Layout State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Data State
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [kitchenStatus, setKitchenStatus] = useState("Normal");
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);

  // Filters & Pagination
  const [filter, setFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryPage, setInventoryPage] = useState(1);

  // Modals & Forms
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newMenuItem, setNewMenuItem] = useState({ name: "", price: "", category: "Meals", image: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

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
    } catch (err) { console.error(err); } finally { setLoadingOrders(false); }
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.MENU);
      if (res.ok) setMenuItems(await res.json());
    } catch (err) { console.error(err); } finally { setLoadingMenu(false); }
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
    if (!newMenuItem.name.trim() || !newMenuItem.price) {
      showToast({ type: 'error', message: 'Please fill all required fields' });
      return;
    }
    setIsSubmitting(true);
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
    finally { setIsSubmitting(false); }
  };

  const handleEditMenuItem = async (e) => {
    e.preventDefault();
    if (!editingItem.name.trim() || !editingItem.price) {
      showToast({ type: 'error', message: 'Please fill all required fields' });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_ENDPOINTS.MENU}/${editingItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingItem.name, price: parseFloat(editingItem.price), category: editingItem.category }),
      });
      if (res.ok) { setEditingItem(null); fetchMenu(); showToast({ type: 'success', message: 'Item updated' }); }
      else showToast({ type: 'error', message: 'Failed to update item' });
    } catch (err) { showToast({ type: 'error', message: 'Error updating item' }); }
    finally { setIsSubmitting(false); }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!password.trim()) {
      showToast({ type: 'error', message: 'Password is required' });
      return;
    }
    setIsLoggingIn(true);
    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        setIsLoggedIn(true);
        showToast({ type: 'success', message: 'Access Granted' });
      } else {
        showToast({ type: 'error', message: 'Access Denied' });
      }
      setIsLoggingIn(false);
    }, 500);
  };

  const handleRemoveMenuItem = async (id) => {
    try {
      const res = await fetch(`${API_ENDPOINTS.MENU}/${id}`, { method: "DELETE" });
      if (res.ok) { 
        setMenuItems((prev) => prev.filter((i) => i.id !== id)); 
        showToast({ type: 'success', message: 'Item removed' }); 
      } else showToast({ type: 'error', message: 'Failed to remove item' });
    } catch (err) { showToast({ type: 'error', message: 'Error removing item' }); }
    finally { setDeleteConfirm(null); }
  };

  // Pagination & Filtering Logic
  const filteredOrders = orders
    .filter((o) => filter === "All" || o.status === filter)
    .filter((o) => o.id.toString().includes(orderSearch) || o.table_number.toString().includes(orderSearch));
  
  const ORDERS_PER_PAGE = 6;
  const paginatedOrders = filteredOrders.slice((orderPage - 1) * ORDERS_PER_PAGE, orderPage * ORDERS_PER_PAGE);
  const totalOrderPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);

  const filteredInventory = menuItems.filter(i => i.name.toLowerCase().includes(inventorySearch.toLowerCase()));
  const ITEMS_PER_PAGE = 10;
  const paginatedInventory = filteredInventory.slice((inventoryPage - 1) * ITEMS_PER_PAGE, inventoryPage * ITEMS_PER_PAGE);
  const totalInventoryPages = Math.ceil(filteredInventory.length / ITEMS_PER_PAGE);

  useEffect(() => setOrderPage(1), [filter, orderSearch]);
  useEffect(() => setInventoryPage(1), [inventorySearch]);

  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total.replace("₹", "")), 0);
  const itemFrequency = {};
  orders.forEach((o) => o.items.forEach((i) => { itemFrequency[i.name] = (itemFrequency[i.name] || 0) + i.quantity; }));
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

  const COLORS = ['#ff5a2b', '#ff734d', '#ff8b6e', '#ffa48f', '#ffbcaf'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Preparing': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Ready': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'Completed': return 'text-text-muted bg-secondary border-border/50';
      default: return 'text-text-muted';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-surface p-10 md:p-12 rounded-[2.5rem] border border-border/40 shadow-card w-full max-w-md text-center">
          <div className="w-20 h-20 bg-text-main rounded-[1.5rem] flex items-center justify-center text-background text-3xl mb-8 mx-auto shadow-xl">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="text-3xl font-black text-text-main tracking-tight mb-2">Admin Portal</h2>
          <p className="text-text-muted text-sm font-bold mb-10 opacity-80">Secure login required</p>
          <form onSubmit={handleLogin} className="w-full flex flex-col items-center">
            <input type="password" placeholder="Enter security key" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoggingIn} className="w-full bg-secondary border border-border/50 rounded-2xl px-6 py-4 mb-6 focus:outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/20 text-center font-black tracking-[0.3em] transition-all disabled:opacity-50" aria-label="Security Key" />
            <Button type="submit" disabled={isLoggingIn} className="py-4 rounded-2xl w-full">{isLoggingIn ? 'Authenticating...' : 'Authorize Access'}</Button>
          </form>
        </motion.div>
      </div>
    );
  }

  const NavItem = ({ id, icon: Icon }) => (
    <button
      onClick={() => { setActiveTab(id); setIsMobileSidebarOpen(false); }}
      className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold transition-all ${activeTab === id ? 'bg-primary/10 text-primary shadow-sm' : 'text-text-muted hover:bg-white/5 hover:text-text-main'}`}
    >
      <Icon />
      {(!isSidebarCollapsed || isMobileSidebarOpen) && <span>{id}</span>}
    </button>
  );

  return (
    <div className="min-h-screen bg-background flex text-text-main overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsMobileSidebarOpen(false)} />
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <motion.aside
        animate={{ width: isSidebarCollapsed && !isMobileSidebarOpen ? 88 : 260 }}
        className={`fixed lg:sticky top-0 h-screen bg-surface border-r border-border/50 z-50 flex flex-col transition-transform duration-300 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-20 flex items-center justify-between px-6 border-b border-border/50 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 bg-text-main rounded-xl flex items-center justify-center text-background font-black shadow-lg shrink-0">K</div>
            {(!isSidebarCollapsed || isMobileSidebarOpen) && <span className="font-black text-lg tracking-tight whitespace-nowrap">Command Center</span>}
          </div>
          {isMobileSidebarOpen && (
            <button onClick={() => setIsMobileSidebarOpen(false)} className="lg:hidden p-2 text-text-muted hover:text-text-main transition-colors"><Icons.X /></button>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-hide">
          <NavItem id="Orders" icon={Icons.Orders} />
          <NavItem id="Inventory" icon={Icons.Inventory} />
          <NavItem id="Sales" icon={Icons.Analytics} />
        </nav>

        <div className="p-4 border-t border-border/50 shrink-0">
          <button onClick={() => setIsLoggedIn(false)} className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-text-muted hover:bg-red-500/10 hover:text-red-500 transition-all`}>
            <Icons.Logout />
            {(!isSidebarCollapsed || isMobileSidebarOpen) && <span>Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 bg-background/80 backdrop-blur-md border-b border-border/50 flex items-center justify-between px-6 lg:px-10 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileSidebarOpen(true)} className="lg:hidden p-2.5 rounded-xl bg-surface border border-border/50 text-text-muted hover:text-text-main"><Icons.Menu /></button>
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="hidden lg:flex p-2.5 rounded-xl bg-surface border border-border/50 text-text-muted hover:text-text-main transition-colors"><Icons.Menu /></button>
            <h1 className="text-xl font-black tracking-tight">{activeTab}</h1>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden md:flex items-center gap-3 bg-secondary px-4 py-2 rounded-xl border border-border/50">
              <span className="w-2 h-2 rounded-full animate-pulse bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
              <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Live Sync</span>
            </div>
            <button 
              onClick={() => handleUpdateKitchenStatus(kitchenStatus === "Normal" ? "Busy" : "Normal")}
              className={`px-4 md:px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border ${kitchenStatus === "Normal" ? "bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20" : "bg-primary text-white border-primary shadow-[0_0_15px_rgba(255,90,43,0.3)] animate-pulse"}`}
            >
              {kitchenStatus}
            </button>
          </div>
        </header>

        {/* Scrollable Main View */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-7xl mx-auto">
            
            {/* ─── ORDERS TAB ─── */}
            {activeTab === "Orders" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                {/* Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: "Active Orders", value: orders.filter(o => o.status !== "Completed").length, icon: "🔥" },
                    { label: "Revenue", value: `₹${totalRevenue.toFixed(0)}`, icon: "💰" },
                    { label: "Pending Prep", value: pendingCount, icon: "⏳" },
                    { label: "Avg Prep Time", value: "12m", icon: "⏱" }
                  ].map((m, i) => (
                    <div key={i} className="bg-surface p-6 rounded-[2rem] border border-border/40 hover-elevate group flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">{m.icon}</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">{m.label}</p>
                        <h3 className="text-3xl font-black tracking-tight">{m.value}</h3>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Toolbar */}
                <div className="flex flex-col md:flex-row justify-between gap-4 bg-surface p-4 rounded-[2rem] border border-border/40">
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                    {["All", "Pending", "Preparing", "Ready", "Completed"].map(f => (
                      <button 
                        key={f} 
                        onClick={() => setFilter(f)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all whitespace-nowrap ${filter === f ? 'bg-primary/10 text-primary border-primary/20' : 'bg-transparent text-text-muted border-transparent hover:bg-secondary'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full md:w-64 shrink-0">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-text-muted"><Icons.Search /></div>
                    <input 
                      type="text" 
                      placeholder="Search Orders..." 
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full bg-secondary/50 border border-border/50 rounded-xl py-2.5 pl-12 pr-4 text-sm font-bold focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>

                {/* Loading State */}
                {loadingOrders ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-surface rounded-[2rem] animate-pulse border border-border/20" />)}
                  </div>
                ) : paginatedOrders.length === 0 ? (
                  /* Empty State */
                  <div className="bg-surface border border-border/50 border-dashed rounded-[3rem] py-24 flex flex-col items-center justify-center text-center">
                    <span className="text-5xl mb-6 opacity-40">🧾</span>
                    <h3 className="text-xl font-bold mb-2">No Orders Found</h3>
                    <p className="text-text-muted text-sm max-w-sm">There are no orders matching your current filter or search criteria.</p>
                  </div>
                ) : (
                  /* Order Grid */
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {paginatedOrders.map((order) => (
                        <motion.div layout key={order.id} className="bg-surface border border-border/40 rounded-[2rem] p-6 hover-elevate flex flex-col h-full relative overflow-hidden group/card">
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-border to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <p className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">#{order.id.slice(-4)} • {order.time}</p>
                              <h4 className="text-xl font-black tracking-tight">Table {order.table_number}</h4>
                            </div>
                            <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest border ${getStatusColor(order.status)}`}>{order.status}</span>
                          </div>
                          
                          <div className="flex-1 space-y-3 mb-6 bg-secondary/30 rounded-xl p-4 border border-border/30">
                            {order.items.map((item, i) => (
                              <div key={i} className="flex justify-between text-sm">
                                <span className="font-semibold"><span className="text-text-muted mr-2">{item.quantity}x</span> {item.name}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex gap-3 pt-4 border-t border-border/50">
                            {order.status === "Pending" && <Button onClick={() => handleUpdateStatus(order.id, "Preparing")} className="flex-1 py-3 text-xs rounded-xl shadow-glow-subtle !bg-primary !text-white hover:brightness-110">Start Prep</Button>}
                            {order.status === "Preparing" && <Button onClick={() => handleUpdateStatus(order.id, "Ready")} className="flex-1 py-3 text-xs rounded-xl shadow-[0_4px_14px_0_rgba(34,197,94,0.3)] !bg-green-500 !text-white hover:brightness-110 border-transparent">Mark Ready</Button>}
                            {order.status === "Ready" && <Button onClick={() => handleUpdateStatus(order.id, "Completed")} className="flex-1 py-3 text-xs rounded-xl bg-text-main text-background hover:brightness-110">Complete</Button>}
                            {order.status === "Completed" && <div className="w-full text-center py-3 text-xs font-bold text-text-muted uppercase tracking-widest">Order Fulfilled</div>}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalOrderPages > 1 && (
                      <div className="flex justify-center items-center gap-4 mt-8">
                        <button onClick={() => setOrderPage(p => Math.max(1, p - 1))} disabled={orderPage === 1} className="p-2 rounded-xl bg-surface border border-border/50 disabled:opacity-50 hover:bg-secondary transition-colors"><Icons.ChevronLeft /></button>
                        <span className="text-sm font-bold text-text-muted">Page <span className="text-text-main">{orderPage}</span> of {totalOrderPages}</span>
                        <button onClick={() => setOrderPage(p => Math.min(totalOrderPages, p + 1))} disabled={orderPage === totalOrderPages} className="p-2 rounded-xl bg-surface border border-border/50 disabled:opacity-50 hover:bg-secondary transition-colors"><Icons.ChevronRight /></button>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}

            {/* ─── INVENTORY TAB ─── */}
            {activeTab === "Inventory" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div className="flex flex-col md:flex-row justify-between gap-4 items-center bg-surface p-4 rounded-[2rem] border border-border/40">
                  <div className="relative w-full md:w-80">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-text-muted"><Icons.Search /></div>
                    <input 
                      type="text" 
                      placeholder="Search menu items..." 
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      className="w-full bg-secondary/50 border border-border/50 rounded-xl py-3 pl-12 pr-4 text-sm font-bold focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <Button onClick={() => setIsMenuModalOpen(true)} className="w-full md:w-auto px-8 py-3 rounded-xl">+ New Item</Button>
                </div>

                <div className="bg-surface rounded-[2rem] border border-border/40 overflow-hidden shadow-soft">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                      <thead>
                        <tr className="bg-secondary/30 border-b border-border/40">
                          <th className="px-8 py-5 text-xs font-bold text-text-muted uppercase tracking-widest">Item Details</th>
                          <th className="px-8 py-5 text-xs font-bold text-text-muted uppercase tracking-widest">Status</th>
                          <th className="px-8 py-5 text-xs font-bold text-text-muted uppercase tracking-widest">Price</th>
                          <th className="px-8 py-5 text-xs font-bold text-text-muted uppercase tracking-widest text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/20">
                        {loadingMenu ? (
                          [1,2,3,4,5].map(i => (
                            <tr key={i}><td colSpan="4" className="p-6"><div className="h-12 bg-secondary/50 animate-pulse rounded-xl w-full" /></td></tr>
                          ))
                        ) : paginatedInventory.length === 0 ? (
                          <tr><td colSpan="4" className="p-16 text-center text-text-muted font-bold"><span className="text-4xl block mb-4 opacity-30">🍽️</span>No inventory items found.</td></tr>
                        ) : (
                          paginatedInventory.map((item) => (
                            <tr key={item.id} className="hover:bg-secondary/20 transition-colors group">
                              <td className="px-8 py-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-secondary relative border border-border/50">
                                    {item.image_url ? <Image src={item.image_url} alt={item.name} fill className="object-cover" sizes="48px" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold uppercase opacity-50">No Img</div>}
                                  </div>
                                  <div>
                                    <p className="font-bold text-text-main">{item.name}</p>
                                    <p className="text-xs text-text-muted uppercase tracking-widest mt-0.5">{item.category}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-4">
                                <button 
                                  onClick={() => toggleStock(item)} 
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest border transition-all ${item.in_stock ? "bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"}`}
                                >
                                  {item.in_stock ? "In Stock" : "Out of Stock"}
                                </button>
                              </td>
                              <td className="px-8 py-4 font-bold">₹{item.price.toFixed(2)}</td>
                              <td className="px-8 py-4">
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => setEditingItem(item)} className="p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary text-text-muted hover:text-text-main transition-all border border-border/50">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                  </button>
                                  <button onClick={() => setDeleteConfirm(item)} className="p-2.5 rounded-xl bg-secondary/50 hover:bg-red-500/10 text-text-muted hover:text-red-500 transition-all border border-border/50 hover:border-red-500/20">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  {/* Inventory Pagination */}
                  {totalInventoryPages > 1 && (
                    <div className="flex justify-between items-center px-8 py-4 border-t border-border/20 bg-secondary/10">
                      <span className="text-xs font-bold text-text-muted">Showing {paginatedInventory.length} of {filteredInventory.length} items</span>
                      <div className="flex gap-2">
                        <button onClick={() => setInventoryPage(p => Math.max(1, p - 1))} disabled={inventoryPage === 1} className="p-1.5 rounded-lg bg-surface border border-border/50 disabled:opacity-50 hover:bg-secondary"><Icons.ChevronLeft /></button>
                        <button onClick={() => setInventoryPage(p => Math.min(totalInventoryPages, p + 1))} disabled={inventoryPage === totalInventoryPages} className="p-1.5 rounded-lg bg-surface border border-border/50 disabled:opacity-50 hover:bg-secondary"><Icons.ChevronRight /></button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ─── SALES TAB ─── */}
            {activeTab === "Sales" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-10">
                <AdminAnalytics totalRevenue={totalRevenue} orders={orders} menuItems={menuItems} pendingCount={pendingCount} peakHoursData={peakHoursData} topItems={topItems} categoryData={categoryData} COLORS={COLORS} />
              </motion.div>
            )}

          </div>
        </main>
      </div>

      {/* ─── MODALS ─── */}
      <AnimatePresence>
        {/* Add/Edit Modal */}
        {(isMenuModalOpen || editingItem) && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-surface border border-border/50 p-8 rounded-[2rem] shadow-card w-full max-w-lg relative my-8">
              <button onClick={() => { setIsMenuModalOpen(false); setEditingItem(null); }} className="absolute top-6 right-6 p-2 bg-secondary rounded-xl text-text-muted hover:text-text-main transition-all"><Icons.X /></button>
              <div className="mb-8">
                <h2 className="text-2xl font-black">{isMenuModalOpen ? "Add New Item" : "Edit Item"}</h2>
                <p className="text-text-muted text-sm mt-1">Fill out the details below to update the menu.</p>
              </div>
              <form onSubmit={isMenuModalOpen ? handleAddMenuItem : handleEditMenuItem} className="flex flex-col gap-5">
                <div>
                  <label className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1.5 block ml-1" htmlFor="food-name">Item Name</label>
                  <input id="food-name" required type="text" placeholder="e.g. Classic Burger" value={isMenuModalOpen ? newMenuItem.name : editingItem.name} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, name: e.target.value }) : setEditingItem({ ...editingItem, name: e.target.value })} className="w-full bg-secondary border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-sm font-bold transition-all" />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1.5 block ml-1" htmlFor="food-price">Price (₹)</label>
                    <input id="food-price" required type="number" step="0.01" placeholder="0.00" value={isMenuModalOpen ? newMenuItem.price : editingItem.price} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, price: e.target.value }) : setEditingItem({ ...editingItem, price: e.target.value })} className="w-full bg-secondary border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-sm font-bold transition-all" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1.5 block ml-1" htmlFor="food-category">Category</label>
                    <select id="food-category" value={isMenuModalOpen ? newMenuItem.category : editingItem.category} onChange={(e) => isMenuModalOpen ? setNewMenuItem({ ...newMenuItem, category: e.target.value }) : setEditingItem({ ...editingItem, category: e.target.value })} className="w-full bg-secondary border border-border/50 rounded-xl px-4 py-3 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 text-sm font-bold transition-all appearance-none">
                      {["Meals", "Fast Food", "Healthy", "Drinks", "Snacks"].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                {isMenuModalOpen && (
                  <div>
                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1.5 block ml-1">Image Upload</label>
                    <input type="file" accept="image/*" onChange={(e) => setNewMenuItem({ ...newMenuItem, image: e.target.files[0] })} className="w-full bg-secondary border border-dashed border-border/80 rounded-xl px-4 py-6 text-sm font-bold text-center text-text-muted cursor-pointer hover:border-primary/50 transition-all file:hidden" />
                  </div>
                )}
                <Button type="submit" disabled={isSubmitting} className="mt-4 py-4 rounded-xl">{isSubmitting ? "Saving..." : "Save Changes"}</Button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-surface border border-border/50 p-8 rounded-[2rem] shadow-card w-full max-w-sm text-center">
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <h3 className="text-xl font-black mb-2">Delete Item?</h3>
              <p className="text-text-muted text-sm mb-8 leading-relaxed">Are you sure you want to delete <span className="font-bold text-text-main">{deleteConfirm.name}</span>? This action cannot be undone.</p>
              <div className="flex gap-4">
                <Button variant="secondary" onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 rounded-xl border-border/50">Cancel</Button>
                <Button onClick={() => handleRemoveMenuItem(deleteConfirm.id)} className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 border-transparent">Delete</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
