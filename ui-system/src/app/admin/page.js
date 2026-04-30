"use client";

import { useState, useEffect, useRef } from "react";

const ADMIN_PASSWORD = "canteen123"; // Change this to your password

export default function AdminDashboard() {
  // --- AUTH ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // --- STATE ---
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [filter, setFilter] = useState("All");
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Orders");
  const [newMenuItem, setNewMenuItem] = useState({ name: "", price: "", category: "Meals", image: null });
  const [currentTime, setCurrentTime] = useState("");
  const [isRemoving, setIsRemoving] = useState(null);
  const [editingItem, setEditingItem] = useState(null); // Item being edited
  const [togglingStock, setTogglingStock] = useState(null);
  const [kitchenStatus, setKitchenStatus] = useState('Normal');
  const prevOrderCount = useRef(0);
  const audioRef = useRef(null);

  // --- CHECK SESSION ---
  useEffect(() => {
    if (sessionStorage.getItem("adminLoggedIn") === "true") setIsLoggedIn(true);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      sessionStorage.setItem("adminLoggedIn", "true");
      setIsLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Incorrect password. Try again.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    setIsLoggedIn(false);
  };

  // --- DATA FETCHING ---
  useEffect(() => {
    if (!isLoggedIn) return;
    fetchOrders();
    fetchMenu();
    fetchStatus();
    const orderInterval = setInterval(fetchOrders, 15000);
    setCurrentTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }, 60000);
    return () => { clearInterval(timer); clearInterval(orderInterval); };
  }, [isLoggedIn]);

  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:3005/api/orders");
      if (res.ok) {
        const data = await res.json();
        const formatted = data.map((o) => ({
          id: o.id,
          table: o.table_number,
          items: o.items.map((i) => ({ qty: i.quantity, name: i.name })),
          total: `₹${o.total_price.toFixed(2)}`,
          method: o.payment_method,
          status: o.order_status,
          time: new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }));
        // Play sound if new orders arrived
        if (prevOrderCount.current > 0 && formatted.length > prevOrderCount.current) {
          playNotificationSound();
        }
        prevOrderCount.current = formatted.length;
        setOrders(formatted);
      }
    } catch (err) { console.error(err); }
  };

  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  };

  const fetchMenu = async () => {
    try {
      const res = await fetch("http://localhost:3005/api/menu");
      if (res.ok) setMenuItems(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch("http://localhost:3005/api/status");
      if (res.ok) {
        const data = await res.json();
        setKitchenStatus(data.kitchen_status);
      }
    } catch (err) { console.error(err); }
  };

  const toggleKitchenStatus = async () => {
    const newStatus = kitchenStatus === 'Normal' ? 'Busy' : 'Normal';
    try {
      const res = await fetch("http://localhost:3005/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) setKitchenStatus(newStatus);
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`http://localhost:3005/api/orders/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_status: newStatus }),
      });
      if (res.ok) setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)));
    } catch (err) { console.error(err); }
  };

  const toggleStock = async (item) => {
    setTogglingStock(item.id);
    try {
      const res = await fetch(`http://localhost:3005/api/menu/${item.id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ in_stock: item.in_stock === 1 ? 0 : 1 }),
      });
      if (res.ok) fetchMenu();
    } catch (err) { console.error(err); }
    finally { setTogglingStock(null); }
  };

  const toggleFlashSale = async (item) => {
    const isCurrentlyOnSale = item.is_flash_sale;
    const salePrice = isCurrentlyOnSale ? null : Math.floor(item.price * 0.7); // 30% off
    
    try {
      const res = await fetch(`http://localhost:3005/api/menu/${item.id}/flash-sale`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_flash_sale: !isCurrentlyOnSale, flash_sale_price: salePrice }),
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
      const res = await fetch("http://localhost:3005/api/menu", { method: "POST", body: formData });
      if (res.ok) {
        setIsMenuModalOpen(false);
        setNewMenuItem({ name: "", price: "", category: "Meals", image: null });
        fetchMenu();
      } else alert("Failed to add menu item.");
    } catch (err) { alert("Error adding menu item."); }
  };

  const handleEditMenuItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3005/api/menu/${editingItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingItem.name, price: parseFloat(editingItem.price), category: editingItem.category }),
      });
      if (res.ok) { setEditingItem(null); fetchMenu(); }
      else alert("Failed to update item.");
    } catch (err) { alert("Error updating item."); }
  };

  const handleRemoveMenuItem = async (id) => {
    if (!window.confirm("Remove this item?")) return;
    setIsRemoving(id);
    try {
      const res = await fetch(`http://localhost:3005/api/menu/${id}`, { method: "DELETE" });
      if (res.ok) setMenuItems((prev) => prev.filter((i) => i.id !== id));
      else alert("Failed to remove item.");
    } catch (err) { alert("Error removing item."); }
    finally { setIsRemoving(null); }
  };

  // --- DERIVED DATA ---
  const filteredOrders = filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total.replace("₹", "")), 0);
  const itemFrequency = {};
  orders.forEach((o) => o.items.forEach((i) => { itemFrequency[i.name] = (itemFrequency[i.name] || 0) + i.qty; }));
  const topItems = Object.entries(itemFrequency).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const statusColors = (s) => ({ Pending: "bg-amber-50 text-amber-700 border-amber-200", Preparing: "bg-blue-50 text-blue-700 border-blue-200", Ready: "bg-green-50 text-green-700 border-green-200" }[s] || "bg-gray-100 text-gray-600 border-gray-200");

  // ======================== LOGIN SCREEN ========================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-surface border border-border rounded-3xl p-8 w-full max-w-sm shadow-xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🔐</div>
            <h1 className="text-2xl font-black text-main">Admin Login</h1>
            <p className="text-muted text-sm mt-1">Kitchen Dashboard Access</p>
          </div>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="password"
              placeholder="Enter password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary text-main font-medium"
            />
            {loginError && <p className="text-red-500 text-sm font-medium">{loginError}</p>}
            <button type="submit" className="w-full bg-primary text-white font-bold rounded-xl py-3 hover:brightness-110 active:scale-95 transition-all">
              Login
            </button>
          </form>
          <p className="text-center text-muted text-xs mt-4">Default password: <span className="font-bold text-main">canteen123</span></p>
        </div>
      </div>
    );
  }

  // ======================== MAIN DASHBOARD ========================
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="w-full bg-surface border-b border-border py-4 px-6 flex justify-between items-center z-10">
        <div>
          <h1 className="text-xl font-bold text-main">Kitchen Dashboard</h1>
          <p className="text-muted text-xs mt-0.5">Live Order Management</p>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-bold animate-pulse">
              🔔 {pendingCount} Pending
            </div>
          )}
          <button onClick={() => setIsMenuModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-bold hover:brightness-110 active:scale-95 transition-all">
            + Add Item
          </button>
          <div className="text-sm font-mono bg-secondary px-3 py-1.5 border border-border rounded text-main">{currentTime || "--:--"}</div>
          
          {/* Kitchen Load Toggle */}
          <button 
            onClick={toggleKitchenStatus}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border ${kitchenStatus === 'Busy' ? 'bg-red-500 text-white border-red-600 shadow-lg shadow-red-200' : 'bg-green-500 text-white border-green-600 shadow-lg shadow-green-200'}`}
          >
            <span className={`w-2 h-2 rounded-full bg-white ${kitchenStatus === 'Busy' ? 'animate-pulse' : ''}`}></span>
            {kitchenStatus === 'Busy' ? 'Kitchen Busy' : 'Kitchen Normal'}
          </button>

          <button onClick={handleLogout} className="text-muted hover:text-red-500 text-xs font-bold transition-colors px-2 py-1.5 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-100">
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border pb-4 items-center">
          <div className="flex gap-2">
            {["Orders", "Menu", "Sales"].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === tab ? "bg-primary text-white shadow-md" : "text-muted hover:text-main"}`}>
                {tab}
                {tab === "Orders" && pendingCount > 0 && (
                  <span className="ml-2 bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">{pendingCount}</span>
                )}
              </button>
            ))}
          </div>
          {activeTab === "Orders" && (
            <div className="flex gap-2 ml-auto">
              {["All", "Pending", "Preparing", "Ready"].map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-all ${filter === f ? "bg-main text-surface border-main" : "bg-surface text-muted border-border hover:bg-secondary"}`}>
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ORDERS TAB */}
        {activeTab === "Orders" && (
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden text-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary text-muted border-b border-border">
                  {["Order ID", "Time", "Table", "Items", "Total", "Payment", "Status"].map((h) => (
                    <th key={h} className="px-5 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr><td colSpan="7" className="px-5 py-10 text-center text-muted">No orders found.</td></tr>
                ) : filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-none hover:bg-secondary/40 transition-colors">
                    <td className="px-5 py-4 font-bold text-main">#{order.id}</td>
                    <td className="px-5 py-4 text-muted">{order.time}</td>
                    <td className="px-5 py-4 font-medium text-main">{order.table}</td>
                    <td className="px-5 py-4">
                      <ul className="text-muted flex flex-col gap-0.5">
                        {order.items.map((item, idx) => (
                          <li key={idx}><span className="font-semibold text-main">{item.qty}x</span> {item.name}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-5 py-4 font-medium text-main">{order.total}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${order.method === "Online" ? "bg-secondary text-main border-border" : "bg-surface text-muted border-border"}`}>
                        {order.method}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}
                        className={`text-xs font-bold px-2.5 py-1.5 rounded-lg outline-none cursor-pointer border ${statusColors(order.status)}`}>
                        <option value="Pending">Pending</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Ready">Ready</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* MENU TAB */}
        {activeTab === "Menu" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div key={item.id} className="bg-surface border border-border rounded-2xl overflow-hidden flex group hover:shadow-md transition-all">
                <div className="w-24 h-24 bg-secondary flex-shrink-0 overflow-hidden">
                  <img src={item.image_url || "/placeholder-food.png"} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="flex-1 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-main text-sm">{item.name}</h3>
                      <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded flex-shrink-0">₹{item.price}</span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">{item.category}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {/* Stock Toggle */}
                    <button onClick={() => toggleStock(item)} disabled={togglingStock === item.id}
                      className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-lg border transition-all ${item.in_stock === 1 ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100" : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"}`}>
                      <span className={`w-2 h-2 rounded-full ${item.in_stock === 1 ? "bg-green-500" : "bg-gray-400"}`}></span>
                      {togglingStock === item.id ? "..." : item.in_stock === 1 ? "In Stock" : "Out of Stock"}
                    </button>
                    {/* Flash Sale Toggle */}
                    <button onClick={() => toggleFlashSale(item)}
                      className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-lg border transition-all ${item.is_flash_sale ? "bg-amber-500 text-white border-amber-600" : "bg-white text-amber-600 border-amber-200 hover:bg-amber-50"}`}>
                      ⚡ {item.is_flash_sale ? "On Sale" : "Flash Sale"}
                    </button>
                    {/* Edit */}
                    <button onClick={() => setEditingItem({ ...item, price: item.price.toString() })}
                      className="text-xs font-bold text-blue-500 hover:text-blue-600 px-2 py-1 rounded-lg border border-blue-100 bg-blue-50 hover:bg-blue-100 transition-colors">
                      Edit
                    </button>
                    {/* Remove */}
                    <button onClick={() => handleRemoveMenuItem(item.id)} disabled={isRemoving === item.id}
                      className="text-xs font-bold text-red-500 hover:text-red-600 px-2 py-1 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 transition-colors">
                      {isRemoving === item.id ? "..." : "Remove"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {menuItems.length === 0 && (
              <div className="col-span-full py-16 text-center text-muted font-medium bg-secondary/30 rounded-3xl border-2 border-dashed border-border">
                No menu items. Click "+ Add Item" to get started.
              </div>
            )}
          </div>
        )}

        {/* SALES TAB */}
        {activeTab === "Sales" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Revenue Card */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
              <p className="text-muted text-xs font-bold uppercase tracking-widest mb-2">Total Revenue</p>
              <p className="text-3xl font-black text-primary">₹{totalRevenue.toFixed(2)}</p>
              <p className="text-muted text-xs mt-1">{orders.length} orders total</p>
            </div>
            {/* Orders by Status */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
              <p className="text-muted text-xs font-bold uppercase tracking-widest mb-4">Orders by Status</p>
              {["Pending", "Preparing", "Ready"].map((s) => {
                const count = orders.filter((o) => o.status === s).length;
                return (
                  <div key={s} className="flex justify-between items-center mb-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg border ${statusColors(s)}`}>{s}</span>
                    <span className="font-black text-main text-lg">{count}</span>
                  </div>
                );
              })}
            </div>
            {/* Top Items */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
              <p className="text-muted text-xs font-bold uppercase tracking-widest mb-4">Top Ordered Items</p>
              {topItems.length === 0 ? (
                <p className="text-muted text-sm">No data yet.</p>
              ) : topItems.map(([name, count], i) => (
                <div key={name} className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-primary/10 text-primary text-[10px] font-black rounded-md flex items-center justify-center">{i + 1}</span>
                    <span className="text-sm font-medium text-main">{name}</span>
                  </div>
                  <span className="text-sm font-bold text-muted">{count}x</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ADD ITEM MODAL */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-scale-in">
          <div className="bg-surface border border-border p-6 rounded-2xl shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-main">Add New Food Item</h2>
              <button onClick={() => setIsMenuModalOpen(false)} className="text-muted hover:text-main">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleAddMenuItem} className="flex flex-col gap-4">
              <input required type="text" placeholder="Item name" value={newMenuItem.name} onChange={(e) => setNewMenuItem({ ...newMenuItem, name: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main" />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" step="0.01" placeholder="Price (₹)" value={newMenuItem.price} onChange={(e) => setNewMenuItem({ ...newMenuItem, price: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main" />
                <select value={newMenuItem.category} onChange={(e) => setNewMenuItem({ ...newMenuItem, category: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main">
                  {["Meals", "Fast Food", "Healthy", "Drinks", "Snacks"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <input type="file" accept="image/*" onChange={(e) => setNewMenuItem({ ...newMenuItem, image: e.target.files[0] })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2 text-sm text-muted" />
              <button type="submit" className="w-full bg-primary text-white font-bold rounded-xl py-3 hover:brightness-110 active:scale-95 transition-all mt-2">Save Item</button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ITEM MODAL */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center animate-scale-in">
          <div className="bg-surface border border-border p-6 rounded-2xl shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-main">Edit Item</h2>
              <button onClick={() => setEditingItem(null)} className="text-muted hover:text-main">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleEditMenuItem} className="flex flex-col gap-4">
              <input required type="text" value={editingItem.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main" />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" step="0.01" value={editingItem.price} onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main" />
                <select value={editingItem.category} onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })} className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:border-primary text-main">
                  {["Meals", "Fast Food", "Healthy", "Drinks", "Snacks"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-primary text-white font-bold rounded-xl py-3 hover:brightness-110 active:scale-95 transition-all mt-2">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
