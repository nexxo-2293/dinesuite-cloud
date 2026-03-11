'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  ArrowUpRight,
  MoreVertical,
  Calendar,
  Activity,
  PieChart,
  Sparkles,
  Hotel,
  Building2,
  IndianRupee,
  Percent
} from 'lucide-react';
import { dashboardApi } from '@/lib/api';

// Reusable Stat Card Component
const StatCard = ({ title, value, subtext, icon: Icon, color, trend = 0, subtitle }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="relative group"
  >
    {/* Glow Effect */}
    <div className={`absolute -inset-0.5 bg-gradient-to-r ${color} rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300`} />

    <div className="relative bg-slate-50 dark:bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden theme-transition">
      {/* Animated Background */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className={`absolute -right-10 -top-10 w-32 h-32 ${color.replace('from-', 'from-').replace('to-', 'to-')} opacity-10 rounded-full`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className={`p-3 rounded-xl ${color} bg-opacity-20`}>
            <Icon className={`w-6 h-6 ${color.replace('from-', 'text-').split(' ')[0]}`} />
          </div>

          {/* Trend Indicator */}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              trend >= 0
                ? 'text-green-400 bg-green-500/10'
                : 'text-red-400 bg-red-500/10'
            }`}>
              {trend >= 0 ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : (
                <TrendingUp className="w-3 h-3 rotate-180" />
              )}
              {Math.abs(trend)}%
            </div>
          )}
        </div>

        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{value}</p>
        {subtext && <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-2">{subtext}</p>}
        {subtitle && (
          <p className={`text-xs mt-2 ${subtitle.includes('+') && !subtitle.includes('-') ? 'text-green-600 dark:text-green-400' : 'text-slate-500 dark:text-slate-400 dark:text-slate-500'}`}>
            {subtitle}
          </p>
        )}

        {/* Progress Bar */}
        {trend !== undefined && (
          <div className="mt-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(Math.abs(trend) * 10, 100)}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className={`h-full rounded-full ${
                trend >= 0 ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
          </div>
        )}
      </div>
    </div>
  </motion.div>
);

// Chart Card Component (kept for potential future use)
const ChartCard = ({ title, icon: Icon, children }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5 }}
    className="relative group"
  >
    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
    <div className="relative bg-slate-50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 theme-transition">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20">
            <Icon className="w-5 h-5 text-blue-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
        </div>
        <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors theme-transition">
          <MoreVertical className="w-5 h-5 text-slate-500 dark:text-slate-400" />
        </button>
      </div>
      {children}
    </div>
  </motion.div>
);

export default function DashboardHome() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<{
    revenue: number;
    ordersCount: number;
    expensesAmount: number;
    netRevenue: number;
    profitShare: number;
    revenueByHotel: Record<string, { revenue: number; ownershipShare: number; userShare: number }>;
    topItems: { productId: string; _sum: { quantity: number } }[];
    hotelsCount: number;
    date: string;
  } | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const data = await dashboardApi.getAllHotelsSummary();
      setSummary(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    },
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="relative"
        >
          <div className="w-16 h-16 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 to-purple-500 animate-spin [mask:linear-gradient(#fff,#fff)_content-box,linear-gradient(#fff,#fff)] [mask-composite:exclude]" />
          <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-900 dark:text-white" />
        </motion.div>
      </div>
    );
  }

  const totalRevenue = summary?.revenue || 0;
  const totalExpenses = summary?.expensesAmount || 0;
  const netRevenue = summary?.netRevenue || 0;
  const profitShare = summary?.profitShare || 0;
  const hotelsCount = summary?.hotelsCount || 0;
  const ordersCount = summary?.ordersCount || 0;

  // Calculate average ownership percentage
  const avgOwnership = hotelsCount > 0 
    ? Object.values(summary?.revenueByHotel || {}).reduce((acc, h) => acc + h.ownershipShare, 0) / hotelsCount 
    : 0;

  const profitMargin = totalRevenue > 0 ? ((netRevenue / totalRevenue) * 100) : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {hotelsCount === 0 
                ? "No hotels found. Create your first property to get started."
                : `Cumulative data from ${hotelsCount} hotel${hotelsCount > 1 ? 's' : ''}`
              }
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 text-blue-400">
              <Building2 className="w-4 h-4" />
              {hotelsCount} Hotel{hotelsCount !== 1 && 's'}
            </div>
            <button className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg hover:shadow-blue-500/25 transition-all">
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={itemVariants}>
          <StatCard
            title="Total Revenue (All Hotels)"
            value={`₹ ${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
            subtext="Gross revenue from all properties"
            icon={IndianRupee}
            color="from-blue-500 to-cyan-500"
            trend={12}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            title="Your Profit Share"
            value={`₹ ${profitShare.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
            subtext={`Based on ~${avgOwnership.toFixed(1)}% avg. ownership`}
            icon={Percent}
            color="from-purple-500 to-pink-500"
            trend={8}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            title="Total Orders"
            value={ordersCount.toString()}
            subtext="Across all properties"
            icon={ShoppingBag}
            color="from-orange-500 to-red-500"
            trend={5}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatCard
            title="Net Profit"
            value={`₹ ${netRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
            subtext="Revenue after expenses"
            icon={TrendingUp}
            color="from-green-500 to-emerald-500"
            trend={18}
            subtitle={`${profitMargin >= 0 ? '+' : ''}${profitMargin.toFixed(1)}% margin`}
          />
        </motion.div>
      </motion.div>

      {/* Revenue Breakdown by Hotel */}
      {summary && Object.keys(summary.revenueByHotel).length > 0 && (
        <motion.div
          variants={itemVariants}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />

          <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20">
                  <Hotel className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Revenue Breakdown by Hotel</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(summary.revenueByHotel).map(([hotelId, data], idx) => (
                <motion.div
                  key={hotelId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500/30 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Hotel {hotelId.substring(0, 8)}...</p>
                      <p className="text-xs text-slate-500 mt-1">{data.ownershipShare}% ownership</p>
                    </div>
                    <Building2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Revenue:</span>
                      <span className="text-white font-medium">₹ {data.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Your Share:</span>
                      <span className="text-green-400 font-bold">₹ {data.userShare.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Expenses Summary */}
      <motion.div
        variants={itemVariants}
        className="relative group"
      >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />

        <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-r from-orange-500/20 to-red-500/20">
                <DollarSign className="w-5 h-5 text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Expenses Summary</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Total Expenses</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">₹ {totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Gross Revenue</p>
              <p className="text-2xl font-bold text-blue-400">₹ {totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Net Profit</p>
              <p className={`text-2xl font-bold ${netRevenue >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ₹ {netRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}