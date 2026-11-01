"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import Button from "@/components/Button";
import dynamic from "next/dynamic";
import { useToast } from "@/components/ToastProvider";
import { API_ENDPOINTS, fetchApi } from "@/lib/api";

const CanteenMap = dynamic(() => import("@/components/CanteenMap"), {
  ssr: false,
  loading: () => <div className="w-full aspect-square max-w-[500px] bg-secondary/30 rounded-3xl animate-pulse flex items-center justify-center font-bold text-text-muted">Loading Map...</div>
});

function MapContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showToast = useToast();
  const [selectedTable, setSelectedTable] = useState(null);
  const [dynamicStatuses, setDynamicStatuses] = useState([]);

  // Fetch table statuses from backend
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const data = await fetchApi(API_ENDPOINTS.TABLES);
        setDynamicStatuses(data);
      } catch (err) {
        console.error(`Failed to fetch table statuses from ${API_ENDPOINTS.TABLES}:`, err);
        showToast({ type: 'error', message: 'Connection lost to server. Retrying...' });
      }
    };

    fetchStatuses();
    const interval = setInterval(fetchStatuses, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  // Initialize from URL or localStorage
  useEffect(() => {
    const urlTable = searchParams.get('table');
    const savedTable = localStorage.getItem('tableNumber');
    
    if (urlTable) {
      setSelectedTable(urlTable);
      localStorage.setItem('tableNumber', urlTable);
    } else if (savedTable) {
      setSelectedTable(savedTable);
    }
  }, [searchParams]);

  const handleTableSelect = (id) => {
    setSelectedTable(id);
    localStorage.setItem('tableNumber', id);
    showToast({ type: 'success', message: `Table ${id} selected` });
  };

  const handleConfirm = () => {
    if (!selectedTable) {
      showToast({ type: 'error', message: 'Please select a table first' });
      return;
    }
    router.push('/menu');
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-10 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <span className="text-[10px] sm:text-xs font-black text-primary uppercase tracking-widest">Luna Cafe Dine-In</span>
        <h1 className="text-2xl sm:text-3xl font-black text-text-main tracking-tight mt-1 mb-1.5 italic">
          Select Your Table
        </h1>
        <p className="text-text-muted text-xs sm:text-sm font-medium max-w-xs mx-auto">
          Tap your table on the floorplan or choose below to place your order.
        </p>
      </motion.div>

      {/* Interactive Map */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full flex justify-center mb-6"
      >
        <CanteenMap 
          selectedTableId={selectedTable} 
          onTableSelect={handleTableSelect} 
          dynamicStatuses={dynamicStatuses}
        />
      </motion.div>

      {/* Quick Mobile Table Selector (Easy Thumb Tap) */}
      <div className="w-full max-w-md mb-6">
        <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2 text-center">Quick Select Table</p>
        <div className="grid grid-cols-5 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map(tNum => {
            const isSelected = selectedTable === tNum;
            const statusObj = dynamicStatuses.find(d => d.id === tNum);
            const isOccupied = statusObj?.status === 'occupied';

            return (
              <motion.button
                key={tNum}
                type="button"
                whileTap={{ scale: isOccupied ? 1 : 0.92 }}
                disabled={isOccupied}
                onClick={() => handleTableSelect(tNum)}
                className={`h-11 rounded-xl font-black text-xs transition-all flex flex-col items-center justify-center border ${
                  isSelected 
                    ? 'bg-primary text-white border-primary shadow-md scale-105' 
                    : isOccupied 
                    ? 'bg-secondary/40 text-text-muted/40 border-border/30 cursor-not-allowed'
                    : 'bg-surface hover:bg-secondary text-text-main border-border/60'
                }`}
              >
                <span>T{tNum}</span>
                <span className="text-[9px] font-normal opacity-70 leading-none">
                  {isOccupied ? 'Taken' : isSelected ? 'Chosen' : 'Free'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Confirmation Card */}
      <motion.form 
        onSubmit={(e) => { e.preventDefault(); handleConfirm(); }}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="w-full max-w-sm bg-surface rounded-3xl p-5 sm:p-6 border border-border/60 shadow-lg flex flex-col items-center"
      >
        <div className="flex items-center justify-around w-full mb-5">
          <div className="text-center">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-0.5">Selected Table</p>
            <h3 className="text-2xl sm:text-3xl font-black text-primary">
              {selectedTable ? `Table ${selectedTable}` : '--'}
            </h3>
          </div>
          <div className="h-8 w-px bg-border/60" />
          <div className="text-center">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-wider mb-0.5">Status</p>
            <h3 className="text-xs sm:text-sm font-bold text-text-main">
              {selectedTable ? 'Ready to Order' : 'Please Choose'}
            </h3>
          </div>
        </div>

        <Button 
          type="submit"
          className="w-full h-13 sm:h-14 text-sm sm:text-base font-black shadow-md rounded-2xl active:scale-98"
          disabled={!selectedTable}
        >
          {selectedTable ? 'Confirm & View Luna Menu' : 'Select a Table Above'}
        </Button>
      </motion.form>
    </main>
  );
}

export default function MapPage() {
  return (
    <div className="min-h-screen bg-background pb-32">
      <Navbar />
      <Suspense fallback={<div className="flex items-center justify-center pt-20"><div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>}>
        <MapContent />
      </Suspense>
      <BottomNav />
    </div>
  );
}
