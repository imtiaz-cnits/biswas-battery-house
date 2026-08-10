'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Users,
  Receipt,
  ShieldCheck,
  Wallet,
  Settings,
  X,
  LogOut,
  BookOpen
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Inventory', href: '/inventory', icon: Package },
  { name: 'Price Book', href: '/price-book', icon: BookOpen },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Sales / Invoices', href: '/sales', icon: Receipt },
  { name: 'Expenses', href: '/expenses', icon: Wallet },
  { name: 'Warranty Tracker', href: '/warranty', icon: ShieldCheck },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, setMobileOpen, collapsed }) {
  const pathname = usePathname();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout from Biswas Battery House Shop Management?')) {
      alert('You have logged out.');
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out lg:translate-x-0 ${mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full'
          } ${collapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        {/* Brand Header */}
        <div className={`flex items-center justify-center h-16 border-b border-slate-200 bg-white transition-all ${collapsed ? 'px-2 justify-center' : 'px-4'}`}>
          <Link href="/" className="flex items-center gap-2 group overflow-hidden">
            <div className="relative flex items-center justify-center">
              <img
                src={collapsed ? '/bbh_icon.svg' : '/bbh_logo.svg'}
                alt="Biswas Battery House Logo"
                className={`w-auto object-contain transition-all ${collapsed ? 'h-9 w-9' : 'h-10'
                  }`}
              />
            </div>
          </Link>

          {/* Close button on mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg lg:hidden shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {!collapsed && (
            <div className="px-3 pb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase transition-opacity">
              Management Menu
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.name : undefined}
                className={`flex items-center rounded-lg text-sm font-semibold transition-all ${collapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
                  } ${isActive
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />

                {!collapsed && (
                  <span className="truncate">{item.name}</span>
                )}

                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse shrink-0" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Bottom Profile & Logout Footer */}
        <div className={`p-3 m-3 rounded-xl bg-slate-50 border border-slate-200/80 transition-all ${collapsed ? 'text-center' : ''}`}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shadow-sm ring-2 ring-brand-600/20" title="Admin Owner">
                BB
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shadow-sm ring-2 ring-brand-600/20 shrink-0">
                  BB
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-slate-900 truncate">Admin Owner</span>
                  <span className="text-[11px] font-medium text-slate-500 truncate">Biswas Admin</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                title="Logout Account"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
