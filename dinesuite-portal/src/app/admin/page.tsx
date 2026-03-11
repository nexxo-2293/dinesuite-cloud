'use client';
import { useEffect, useState } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { Users, Building2, Smartphone, TrendingUp, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWithAuth('/api/admin/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-10 flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-slate-500">System health and business metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={Building2} label="Total Hotels" value={stats?.totalHotels} color="bg-blue-500" />
        <StatCard icon={Users} label="Registered Users" value={stats?.totalUsers} color="bg-purple-500" />
        <StatCard icon={TrendingUp} label="Active Subscriptions" value={stats?.activeLicenses} color="bg-green-500" />
        <StatCard icon={Smartphone} label="Active POS Devices" value={stats?.activeDevices} color="bg-orange-500" />
      </div>

      {/* Quick Actions or Recent Activity could go here later */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-400">
        <p>System functioning normally.</p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center text-white shadow-lg`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}