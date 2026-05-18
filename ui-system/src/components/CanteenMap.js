"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const TABLE_STATUS = {
  AVAILABLE: 'available',
  OCCUPIED: 'occupied',
  SELECTED: 'selected',
};

// Static table layout (coordinates and size)
const TABLE_LAYOUT = [
  { id: '1', x: 50, y: 50, width: 60, height: 40 },
  { id: '2', x: 150, y: 50, width: 60, height: 40 },
  { id: '3', x: 250, y: 50, width: 60, height: 40 },
  { id: '4', x: 50, y: 150, width: 60, height: 40 },
  { id: '5', x: 150, y: 150, width: 60, height: 40 },
  { id: '6', x: 250, y: 150, width: 60, height: 40 },
  { id: '7', x: 50, y: 250, width: 60, height: 40 },
  { id: '8', x: 150, y: 250, width: 60, height: 40 },
  { id: '9', x: 250, y: 250, width: 60, height: 40 },
  { id: '10', x: 350, y: 50, width: 40, height: 240, type: 'long' },
];

export default function CanteenMap({ selectedTableId, onTableSelect, dynamicStatuses = [] }) {
  const [hoveredTable, setHoveredTable] = useState(null);

  // Merge static layout with dynamic status
  const tables = TABLE_LAYOUT.map(layout => {
    const dynamic = dynamicStatuses.find(d => d.id === layout.id) || {};
    return { ...layout, status: dynamic.status || TABLE_STATUS.AVAILABLE };
  });

  const getTableColor = (table) => {
    if (table.id === selectedTableId) return 'fill-primary stroke-primary/30';
    if (table.status === TABLE_STATUS.OCCUPIED) return 'fill-text-muted/20 stroke-border';
    return 'fill-surface stroke-border hover:stroke-primary/50';
  };

  const getTextColor = (table) => {
    if (table.id === selectedTableId) return 'fill-white';
    return 'fill-text-main';
  };

  return (
    <div className="w-full aspect-square max-w-[500px] bg-secondary/30 rounded-3xl p-6 border border-border shadow-inner relative overflow-hidden">
      <svg 
        viewBox="0 0 450 350" 
        className="w-full h-full drop-shadow-xl"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Floor Pattern */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border/20" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" rx="20" />

        {/* Canteen Entrance/Label */}
        <text x="20" y="325" className="fill-text-muted text-xs md:text-sm font-black uppercase tracking-widest">Main Entrance</text>
        <rect x="15" y="330" width="60" height="4" className="fill-primary/20" rx="2" />

        {/* Counter Area */}
        <rect x="0" y="0" width="450" height="20" className="fill-secondary stroke-border" />
        <text x="225" y="13" textAnchor="middle" className="fill-text-muted text-[8px] font-black uppercase tracking-widest">Food Pick-up Counter</text>

        {/* Tables */}
        {tables.map((table) => (
          <motion.g
            key={table.id}
            initial={false}
            animate={{ scale: hoveredTable === table.id ? 1.02 : 1 }}
            onMouseEnter={() => setHoveredTable(table.id)}
            onMouseLeave={() => setHoveredTable(null)}
            onClick={() => table.status !== TABLE_STATUS.OCCUPIED && onTableSelect(table.id)}
            className={`${table.status !== TABLE_STATUS.OCCUPIED ? 'cursor-pointer' : 'cursor-not-allowed'}`}
          >
            {/* Table Base */}
            <rect
              x={table.x}
              y={table.y}
              width={table.width}
              height={table.height}
              rx="12"
              className={`transition-colors duration-300 stroke-2 ${getTableColor(table)}`}
            />
            
            {/* Table Number */}
            <text
              x={table.x + table.width / 2}
              y={table.y + table.height / 2 + 5}
              textAnchor="middle"
              className={`text-xs font-black select-none transition-colors duration-300 ${getTextColor(table)}`}
            >
              T{table.id}
            </text>

            {/* Chairs (Visual Flourish) */}
            {!table.type && (
              <>
                <circle cx={table.x + table.width / 2} cy={table.y - 8} r="6" className={`fill-secondary stroke-border ${table.id === selectedTableId ? 'stroke-primary/50' : ''}`} />
                <circle cx={table.x + table.width / 2} cy={table.y + table.height + 8} r="6" className={`fill-secondary stroke-border ${table.id === selectedTableId ? 'stroke-primary/50' : ''}`} />
              </>
            )}
          </motion.g>
        ))}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 bg-surface/80 backdrop-blur-md p-3 rounded-2xl border border-border shadow-soft">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-surface border border-border" />
          <span className="text-xs md:text-sm font-bold text-text-muted uppercase">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-text-muted/20 border border-border" />
          <span className="text-xs md:text-sm font-bold text-text-muted uppercase">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary border border-primary/30" />
          <span className="text-xs md:text-sm font-bold text-text-muted uppercase">Selected</span>
        </div>
      </div>
    </div>
  );
}
