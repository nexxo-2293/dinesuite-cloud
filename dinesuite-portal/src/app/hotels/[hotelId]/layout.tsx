'use client';

import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Users,
  Armchair, // For Tables
  ArrowLeft,
  Settings,
  DollarSign,
  LogOut,
  User,
  ShoppingBag,
  Receipt,
  FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/app/components/ThemeToggle';

export default function HotelLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const hotelId = params.hotelId as string;
  const handleLogout = () => {
    // 1. Clear sensitive data
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // 2. Force redirect to login
    window.location.href = '/login';
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Overview', href: `/hotels/${hotelId}` },
    { icon: UtensilsCrossed, label: 'Menu Manager', href: `/hotels/${hotelId}/menu` },
    { icon: Users, label: 'Staff & Roles', href: `/hotels/${hotelId}/staff` },
    { icon: Armchair, label: 'Floor Plan', href: `/hotels/${hotelId}/floors` },
    { icon: User, label: 'CRM', href: `/hotels/${hotelId}/crm` },
    { icon: ShoppingBag, label: 'Orders', href: `/hotels/${hotelId}/orders` },
    { icon: Receipt, label: 'Expenses', href: `/hotels/${hotelId}/expenses` },
    { icon: FileText, label: 'Day End Reports', href: `/hotels/${hotelId}/reports` },
    { icon: Settings, label: 'Settings', href: `/hotels/${hotelId}/settings` },
    { icon: DollarSign, label: 'License', href: `/hotels/${hotelId}/license` }
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-gradient-to-br dark:from-slate-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden theme-transition">

      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />
        <motion.div
          animate={{ y: [0, -40, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [40, 0, 40] }}
          transition={{ duration: 25, repeat: Infinity, delay: 1 }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* HOTEL CONSOLE SIDEBAR */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-64 flex flex-col bg-white/50 dark:bg-black/50 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 relative z-10 theme-transition"
      >

        {/* Gradient Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500" />

        {/* Back to Global Dashboard */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 theme-transition flex items-center justify-between">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push('/dashboard/hotels')}
            className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white text-sm transition-all duration-300 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to My Hotels
          </motion.button>
          <ThemeToggle variant="compact" />
        </div>

        <div className="p-6">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent"
          >
            Hotel Console
          </motion.h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tracking-wider">{hotelId.substring(0, 8)}...</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-2">
          {sidebarItems.map((item, index) => {
            const isActive = pathname === item.href;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group theme-transition ${isActive
                      ? 'bg-blue-50 dark:bg-gradient-to-r dark:from-blue-500/20 dark:to-purple-500/20 text-blue-600 dark:text-white shadow-lg shadow-blue-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                  {/* Hover Gradient Border */}
                  <div className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-0 ${isActive ? 'opacity-30' : 'group-hover:opacity-20'
                    } transition duration-300`} />

                  <div className="relative">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium relative">{item.label}</span>

                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-3 w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Sign Out Button */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 theme-transition">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all duration-300 group relative overflow-hidden theme-transition"
          >
            {/* Gradient Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />

            <LogOut className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Sign Out</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* DYNAMIC CONTENT */}
      <main className="flex-1 overflow-y-auto p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}