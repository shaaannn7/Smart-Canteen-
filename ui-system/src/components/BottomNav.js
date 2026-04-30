"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav({ cartCount = 0 }) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Menu', href: '/menu', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { label: 'Cart', href: '/cart', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z', badge: cartCount },
    { label: 'Orders', href: '/order', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 mx-auto max-w-5xl w-full bg-background/80 backdrop-blur-md border-t border-border px-6 py-3 pb-safe z-50 md:rounded-t-3xl shadow-sm transition-colors duration-300">
      <div className="mx-auto flex justify-between items-center relative">
        {navItems.map((item, index) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={index} 
              href={item.href}
              className={`flex flex-col items-center gap-1 w-16 active:scale-95 transition-all duration-300 ${isActive ? 'text-primary' : 'text-muted hover:text-main'}`}
            >
              <div className={`p-2 rounded-2xl transition-all duration-300 relative ${isActive ? 'bg-primary/15 transform -translate-y-1' : 'bg-transparent'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={isActive ? 2.5 : 2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                {/* Cart badge */}
                {item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-semibold transition-all duration-300 ${isActive ? 'text-primary opacity-100 transform -translate-y-1' : 'opacity-70'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
