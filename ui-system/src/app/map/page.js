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
    <main className="max-w-5xl mx-auto px-6 pt-40 pb-12 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl font-black text-text-main tracking-tight mb-3">
          Select Your <span className="text-primary">Table</span>
        </h1>
        <p className="text-text-muted text-sm font-medium max-w-[300px]">
          Tap on an available table on the map to start your ordering experience.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full flex justify-center mb-12"
      >
        <CanteenMap 
          selectedTableId={selectedTable} 
          onTableSelect={handleTableSelect} 
          dynamicStatuses={dynamicStatuses}
        />
      </motion.div>

      <motion.form 
        onSubmit={(e) => { e.preventDefault(); handleConfirm(); }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-sm bg-surface rounded-[2rem] p-8 border border-border shadow-soft flex flex-col items-center"
      >
        <div className="flex items-center gap-6 mb-8">
          <div className="text-center">
            <p className="text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.2em] mb-1">Your Selection</p>
            <h3 className="text-3xl font-black text-primary">
              {selectedTable ? `T${selectedTable}` : '--'}
            </h3>
          </div>
          <div className="h-10 w-px bg-border" />
          <div className="text-center">
            <p className="text-xs md:text-sm font-black text-text-muted uppercase tracking-[0.2em] mb-1">Status</p>
            <h3 className="text-sm font-bold text-text-main">
              {selectedTable ? 'Ready to Order' : 'Please Select'}
            </h3>
          </div>
        </div>

        <Button 
          type="submit"
          className="w-full py-4 text-base shadow-lg shadow-primary/20"
          disabled={!selectedTable}
        >
          {selectedTable ? 'Confirm & View Menu' : 'Select a Table'}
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
