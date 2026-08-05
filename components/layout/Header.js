'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Menu, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  PanelLeftClose, 
  PanelLeft,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function Header({ setMobileOpen, collapsed, setCollapsed }) {
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState(null);

  // Dropdown states
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Sample system notifications
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Low Stock Alert',
      message: 'GLOBE Bike Power 12V 9Ah has only 4 units remaining.',
      time: '10 mins ago',
      type: 'warning',
      unread: true,
    },
    {
      id: 2,
      title: 'Customer Due Reminder',
      message: 'Abdur Rahim Garage has ৳15,000 pending due.',
      time: '1 hour ago',
      type: 'due',
      unread: true,
    },
    {
      id: 3,
      title: 'Cloud Database Active',
      message: 'Connected to MongoDB Atlas cluster - biswas_battery_house',
      time: 'Just now',
      type: 'info',
      unread: false,
    },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch('/api/seed');
      const data = await res.json();
      if (data.success) {
        setSeedMessage({ type: 'success', text: 'Sample data loaded successfully!' });
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        setSeedMessage({ type: 'error', text: data.error });
      }
    } catch (err) {
      setSeedMessage({ type: 'error', text: 'Failed to seed database' });
    } finally {
      setSeeding(false);
    }
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-6 bg-white/90 backdrop-blur-md border-b border-slate-200">
      {/* Sidebar Toggles & Business Title */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-slate-600 rounded-lg lg:hidden hover:bg-slate-100 focus:outline-none"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop Sidebar Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? (
            <PanelLeft className="w-5 h-5 text-brand-600" />
          ) : (
            <PanelLeftClose className="w-5 h-5 text-slate-500 hover:text-slate-800" />
          )}
        </button>

        <div className="flex items-center gap-3">
          <img
            src="/bbh_logo.svg"
            alt="Biswas Battery House"
            className="h-8 w-auto block sm:hidden lg:hidden"
          />
          <div className="hidden sm:flex flex-col">
            <h1 className="text-base font-extrabold text-slate-900 leading-none">
              Biswas Battery House (বিশ্বাস ব্যাটারী হাউস)
            </h1>
            <span className="text-xs text-slate-500 font-medium mt-0.5">
              Shop Management System
            </span>
          </div>
        </div>
      </div>

      {/* Action Controls: Seed, Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Seed Database Button */}
        <button
          onClick={handleSeedDatabase}
          disabled={seeding}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg transition-colors disabled:opacity-50"
          title="Seed sample batteries & customers into MongoDB Atlas"
        >
          <Database className="w-3.5 h-3.5 text-brand-600" />
          <span>{seeding ? 'Seeding...' : 'Load Sample Data'}</span>
        </button>

        {seedMessage && (
          <span
            className={`hidden md:flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md ${
              seedMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {seedMessage.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5" />
            )}
            {seedMessage.text}
          </span>
        )}

        {/* Live Status Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
          <span className="w-2 h-2 rounded-full bg-brand-accent animate-ping" />
          <span className="text-xs font-bold text-slate-700">Shop Active</span>
        </div>

        {/* Vertical Separator Divider */}
        <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

        {/* Notification System Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors focus:outline-none"
            title="System Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-brand-600" />
                  <span className="text-xs font-bold text-slate-900">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-rose-100 text-rose-700 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 flex items-start gap-3 hover:bg-slate-50/80 transition-colors ${
                      n.unread ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {n.type === 'warning' ? (
                        <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                      ) : n.type === 'due' ? (
                        <div className="p-1.5 bg-rose-100 text-rose-700 rounded-lg">
                          <AlertCircle className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
                          <Info className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                        <span className="text-[10px] text-slate-400">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <span className="text-[11px] text-slate-500 font-semibold">
                  Biswas Battery House Realtime Alerts
                </span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown Menu */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-xl transition-all focus:outline-none border border-transparent hover:border-slate-200"
          >
            <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-xs shadow-sm ring-2 ring-brand-600/20 shrink-0">
              BB
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-900 leading-none">Admin Owner</span>
              <span className="text-[10px] text-slate-500 font-semibold mt-0.5">Manager</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Dropdown Panel */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-4 bg-slate-50 border-b border-slate-100">
                <p className="text-xs font-extrabold text-slate-900">Admin Owner</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">admin@biswasbattery.com</p>
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Shop Admin
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  onClick={() => {
                    alert('Profile details modal');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>My Profile</span>
                </button>

                <button
                  onClick={() => {
                    alert('Store settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Store Settings</span>
                </button>
              </div>

              <div className="p-1.5 border-t border-slate-100">
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to logout?')) {
                      alert('Logged out.');
                    }
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-600" />
                  <span>Logout Account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
