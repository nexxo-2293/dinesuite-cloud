// src/app/admin/layout.tsx
'use client';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  CreditCard,
  Smartphone,
  LogOut,
  ShieldAlert,
  Globe,
  Hotel,
  CloudUpload
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  useAuthGuard('SUPER_ADMIN'); // Security Check
  const pathname = usePathname();

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-950 theme-transition">

      {/* ADMIN SIDEBAR */}
      <aside className="w-64 bg-white dark:bg-slate-900 text-slate-900 dark:text-white flex flex-col shadow-xl z-20 border-r border-slate-200 dark:border-slate-800 theme-transition">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-red-500" />
            <div>
              <h1 className="font-bold text-lg tracking-tight">Dine Suite</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">SUPER ADMIN</p>
            </div>
          </div>
          <ThemeToggle variant="compact" />
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem href="/admin" icon={LayoutDashboard} label="Overview" active={pathname === '/admin'} />
          <NavItem href="/admin/users" icon={Users} label="User Management" active={pathname.includes('/users')} />
          <NavItem href="/admin/hotels" icon={Building2} label="Hotels & Licenses" active={pathname.includes('/hotels')} />
          <NavItem href="/admin/demos" icon={Hotel} label="Demo Hotels" active={pathname.includes('/demos')} />
          <NavItem href="/admin/plans" icon={CreditCard} label="Subscription Plans" active={pathname.includes('/plans')} />
          <NavItem href="/admin/subscriptions" icon={CreditCard} label="Subscriptions" active={pathname.includes('/subscriptions')} />
          <NavItem href="/admin/devices" icon={Smartphone} label="Active Devices" active={pathname.includes('/devices')} />
          <NavItem href="/admin/updates" icon={CloudUpload} label="Software Updates" active={pathname.includes('/updates')} />
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 theme-transition">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors theme-transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

// Sidebar Link Component
function NavItem({ href, icon: Icon, label, active }: any) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all theme-transition ${active
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
        }`}
    >
      <Icon className="w-4 h-4" /> {label}
    </Link>
  );
}