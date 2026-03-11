'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Hotel,
  Users,
  FileBarChart,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  Search,
  Sparkles,
  BarChart3,
  CreditCard,
  Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from '../components/ThemeToggle';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
  { icon: Hotel, label: 'My Hotels', href: '/dashboard/hotels' },
  { icon: Users, label: 'Staff', href: '/dashboard/staff' },
  { icon: FileBarChart, label: 'Reports', href: '/dashboard/reports' },
  { icon: CreditCard, label: 'Billing', href: '/dashboard/billing' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState(3);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  // Fixed sidebar variants for mobile only
  const mobileSidebarVariants = {
    closed: { x: '-100%' },
    open: { x: 0 }
  };

  // Don't render on server to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className="flex h-screen bg-black">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-black overflow-hidden theme-transition">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 dark:bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 dark:bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR - Always visible on desktop */}
      <aside className="hidden md:flex w-64 h-full flex-col bg-white/80 dark:bg-black/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 shadow-2xl z-30 theme-transition">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 theme-transition">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
            >
              <Sparkles className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                dinesuite
              </h1>
              <p className="text-xs text-slate-400 mt-1">Enterprise POS Portal</p>
            </div>
          </div>

          {/* User Profile */}
          {user && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 theme-transition">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                {user.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900 dark:text-white truncate">{user.name || 'User'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.role || 'Manager'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {sidebarItems.map((item, index) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={item.href}
                  className={`relative flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group theme-transition ${isActive
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r-full"
                    />
                  )}

                  <div className={`p-2 rounded-lg theme-transition ${isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                      : 'bg-slate-200 dark:bg-slate-800 group-hover:bg-blue-500/20'
                    }`}>
                    <item.icon className={`w-4 h-4 theme-transition ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-400'
                      }`} />
                  </div>

                  <span className="font-medium">{item.label}</span>

                  {isActive && (
                    <ChevronRight className="w-4 h-4 ml-auto text-blue-400" />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 theme-transition">
          <button
            onClick={handleLogout}
            className="group relative flex items-center gap-3 w-full px-4 py-3.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-white rounded-xl overflow-hidden transition-all hover:bg-red-50 dark:hover:bg-red-900/10 theme-transition"
          >
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/20 group-hover:bg-red-200 dark:group-hover:bg-red-900/30 theme-transition">
              <LogOut className="w-4 h-4" />
            </div>
            <span className="font-medium">Sign Out</span>
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.6 }}
            />
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR - Animated */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.aside
            key="mobile-sidebar"
            initial="closed"
            animate="open"
            exit="closed"
            variants={mobileSidebarVariants}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed md:hidden z-50 w-72 h-full flex flex-col bg-white/95 dark:bg-black/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 shadow-2xl theme-transition"
          >
            {/* Mobile Sidebar Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 theme-transition">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                  </motion.div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                      dinesuite
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">Enterprise POS Portal</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* User Profile */}
              {user && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 theme-transition">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white truncate">{user.name || 'User'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.role || 'Manager'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {sidebarItems.map((item, index) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={`relative flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group theme-transition ${isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                        }`}
                    >
                      {/* Active Indicator */}
                      {isActive && (
                        <motion.div
                          layoutId="activeTab-mobile"
                          className="absolute left-0 w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r-full"
                        />
                      )}

                      <div className={`p-2 rounded-lg theme-transition ${isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                          : 'bg-slate-200 dark:bg-slate-800 group-hover:bg-blue-500/20'
                        }`}>
                        <item.icon className={`w-4 h-4 theme-transition ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-400'
                          }`} />
                      </div>

                      <span className="font-medium">{item.label}</span>

                      {isActive && (
                        <ChevronRight className="w-4 h-4 ml-auto text-blue-400" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Mobile Logout Button */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 theme-transition">
              <button
                onClick={handleLogout}
                className="group relative flex items-center gap-3 w-full px-4 py-3.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-white rounded-xl overflow-hidden transition-all hover:bg-red-50 dark:hover:bg-red-900/10 theme-transition"
              >
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/20 group-hover:bg-red-200 dark:group-hover:bg-red-900/30 theme-transition">
                  <LogOut className="w-4 h-4" />
                </div>
                <span className="font-medium">Sign Out</span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-black/80 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 z-20 theme-transition">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors theme-transition"
            >
              <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>

            {/* Breadcrumb */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              <Link
                href="/dashboard"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Dashboard
              </Link>
              {pathname !== '/dashboard' && (
                <>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-900 dark:text-white font-medium capitalize">
                    {pathname.split('/').pop()?.replace('-', ' ') || 'Overview'}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Search */}
            <div className="hidden md:block relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 w-48 theme-transition"
              />
            </div>

            {/* Theme Toggle */}
            <ThemeToggle variant="compact" />

            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors theme-transition">
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              {notifications > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-rose-500 rounded-full text-xs text-white flex items-center justify-center"
                >
                  {notifications}
                </motion.span>
              )}
            </button>

            {/* User Avatar */}
            <div className="relative group">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold cursor-pointer">
                {user?.name?.charAt(0) || 'U'}
              </div>
              {/* User dropdown would go here */}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}