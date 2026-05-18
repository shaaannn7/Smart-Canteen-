"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';

/**
 * Helper component for smooth numerical count-up animations.
 */
function CountUp({ value, prefix = "", suffix = "", decimals = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let start = displayValue;
    const end = parseFloat(value);
    if (start === end) return;
    
    const duration = 1000; // 1 second
    const frames = duration / 16;
    const increment = (end - start) / frames;
    
    const timer = setInterval(() => {
      start += increment;
      if ((increment > 0 && start >= end) || (increment < 0 && start <= end)) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, 16);
    
    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString(undefined, { 
        minimumFractionDigits: decimals, 
        maximumFractionDigits: decimals 
      })}
      {suffix}
    </span>
  );
}

export default function AdminAnalytics({ totalRevenue, orders, menuItems, pendingCount, peakHoursData, topItems, categoryData, COLORS }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-10"
    >
      {/* ─── Level 01: Key Performance Indicators ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: "Total Revenue", val: totalRevenue, prefix: "₹", decimals: 2, icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          ), color: "text-green-500", bg: "bg-green-500/10" },
          { label: "Total Orders", val: orders.length, icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
          ), color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Active Items", val: menuItems.length, icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
          ), color: "text-primary", bg: "bg-primary/10" },
          { label: "Pending Orders", val: pendingCount, icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          ), color: "text-amber-500", bg: "bg-amber-500/10" }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -5, scale: 1.02 }}
            className="bg-surface border border-border rounded-[2.5rem] p-8 shadow-soft group hover:shadow-2xl hover:border-primary/20 transition-all cursor-default relative overflow-hidden"
          >
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bg} opacity-60 rounded-bl-[5rem] -mr-8 -mt-8 transition-transform group-hover:scale-110`} />
            
            <div className="flex justify-between items-start mb-6">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner border border-white/10`}>
                {stat.icon}
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs md:text-sm font-black text-text-muted/80 uppercase tracking-[0.2em]">Real-time</span>
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse mt-1" />
              </div>
            </div>
            
            <div>
              <p className="text-text-muted text-xs md:text-sm font-black uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <h2 className={`text-4xl font-black tracking-tighter ${stat.color}`}>
                <CountUp value={stat.val} prefix={stat.prefix} decimals={stat.decimals} />
              </h2>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Trend Chart */}
        <div className="bg-surface border border-border rounded-[2rem] p-8 shadow-soft">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-text-main tracking-tight uppercase text-xs tracking-[0.2em]">Revenue Trend</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /><span className="text-xs font-bold text-text-muted uppercase">Revenue</span></div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={peakHoursData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="hour" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Hours Chart */}
        <div className="bg-surface border border-border rounded-[2rem] p-8 shadow-soft">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-text-main tracking-tight uppercase text-xs tracking-[0.2em]">Peak Traffic (Orders)</h3>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /><span className="text-xs font-bold text-text-muted uppercase">Orders</span></div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="hour" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(0,0,0,0.02)'}}
                  contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Bar dataKey="orders" fill="#4D79FF" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bestsellers */}
        <div className="bg-surface border border-border rounded-[2rem] p-8 shadow-soft">
          <h3 className="font-black text-text-main tracking-tight uppercase text-xs tracking-[0.2em] mb-8">Bestsellers</h3>
          <div className="space-y-5">
            {topItems.map(([name, count], i) => (
              <div key={name} className="flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 bg-primary/10 text-primary text-xs md:text-sm font-black rounded-xl flex items-center justify-center border border-primary/20">{i + 1}</span>
                  <span className="text-sm font-bold text-text-main group-hover:text-primary transition-colors">{name}</span>
                </div>
                <span className="text-xs font-black text-text-muted italic">{count} sold</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-surface border border-border rounded-[2rem] p-8 shadow-soft lg:col-span-2">
          <h3 className="font-black text-text-main tracking-tight uppercase text-xs tracking-[0.2em] mb-8">Category Performance</h3>
          <div className="h-[250px] w-full flex items-center">
            <ResponsiveContainer width="50%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-1/2 grid grid-cols-1 gap-3 pl-8">
              {categoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-xs md:text-sm font-black text-text-muted uppercase tracking-widest">{entry.name}</span>
                  </div>
                  <span className="text-sm font-black text-text-main">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
