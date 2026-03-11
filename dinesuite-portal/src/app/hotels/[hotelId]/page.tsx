'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth, dashboardApi, expensesApi, ordersApi } from '@/lib/api';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  TrendingUp,
  Clock,
  ArrowRight,
  Loader2,
  Sparkles,
  Zap,
  Target,
  Receipt,
  TrendingDown,
  PieChart as PieChartIcon,
  BarChart3,
  Car,
  UtensilsCrossed,
  Percent
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { div } from 'framer-motion/client';

// Types
interface DashboardStats {
  revenue: number;
  ordersCount: number;
  expensesAmount: number;
  netRevenue: number;
  activeDevicesCount?: number;
  topItems: { productId: string; name?: string; _sum: { quantity: number } }[];
  date: string;
}

interface OrderTypeData {
  type: string;
  count: number;
  revenue: number;
}

interface DailyRevenue {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

interface HotelDetails {
  name: string;
  hotelIdCode: string;
  address: string;
  ownershipShare?: number;
}

export default function HotelDashboard() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [hotel, setHotel] = useState<HotelDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderTypes, setOrderTypes] = useState<OrderTypeData[]>([]);
  const [dailyRevenue, setDailyRevenue] = useState<DailyRevenue[]>([]);

  useEffect(() => {
    if (hotelId) loadDashboardData();
  }, [hotelId]);

  async function loadDashboardData() {
    try {
      // Calculate 7-day date range for business date filtering
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const start = new Date();
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);

      const startDate = start.toISOString().split('T')[0];
      const endDate = end.toISOString().split('T')[0];

      // 1. Fetch Dashboard Summary (includes orders + expenses) with date range
      const statsData = await dashboardApi.getSummary(hotelId, { startDate, endDate });

      // 2. Fetch Order Type Breakdown with date range
      const orderTypeData = await dashboardApi.getOrderTypeBreakdown(hotelId, { startDate, endDate });

      // 3. Fetch 7-Day Revenue Data
      const revenueData = await dashboardApi.get7DayRevenue(hotelId);

      // 4. Fetch Hotel Details
      const hotelRes = await fetchWithAuth('/api/hotel/mine');

      if (hotelRes.ok) {
        const hotelsList = await hotelRes.json();
        const currentHotel = hotelsList.find((h: any) => h.id === hotelId);

        setStats(statsData);
        setOrderTypes(orderTypeData);
        setDailyRevenue(revenueData);
        setHotel(currentHotel);
      }
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="relative"
        >
          <div className="w-16 h-16 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 to-purple-500 animate-spin [mask:linear-gradient(#fff,#fff)_content-box,linear-gradient(#fff,#fff)] [mask-composite:exclude]" />
          <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white dark:text-white" />
        </motion.div>
      </div>
    );
  }

  const netRevenue = (stats?.revenue || 0) - (stats?.expensesAmount || 0);
  const profitMargin = stats?.revenue && stats.revenue > 0 ? ((netRevenue / stats.revenue) * 100) : 0;

  // Calculate partnership share revenue
  const userOwnershipShare = hotel?.ownershipShare || 0;
  const userShareRevenue = (stats?.revenue || 0) * (userOwnershipShare / 100);

  return (
    <div className="space-y-8 relative">
      {/* Floating Elements */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute top-10 right-10 w-32 h-32 bg-blue-500/5 rounded-full blur-xl"
      />
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 7, repeat: Infinity, delay: 1 }}
        className="absolute bottom-10 left-10 w-40 h-40 bg-purple-500/5 rounded-full blur-xl"
      />

      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end backdrop-blur-sm bg-white/30 dark:bg-black/30 dark:bg-white dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50 dark:border-slate-700/50"
      >
        <div>
          <h1 className="text-3xl font-bold text-white dark:text-white">
            {hotel?.name || 'Hotel Dashboard'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 dark:text-slate-400 mt-2 flex items-center gap-3">
            <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-3 py-1.5 rounded-full font-mono tracking-wider shadow-lg shadow-blue-500/25">
              {hotel?.hotelIdCode}
            </span>
            <span className="flex items-center gap-2">
              <Target className="w-3 h-3 text-cyan-500" />
              {hotel?.address}
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500 mb-1">Today's Date</p>
          <p className="font-medium text-white bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-sm px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </motion.div>

      {/* Live Stats Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <StatCard
          title="Total Revenue"
          value={`₹ ${(stats?.revenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={IndianRupee}
          color="blue"
          delay={0}
        />
        <StatCard
          title="Total Orders"
          value={(stats?.ordersCount || 0).toString()}
          icon={ShoppingBag}
          color="purple"
          delay={0.1}
        />
        <StatCard
          title="Total Expenses"
          value={`₹ ${(stats?.expensesAmount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={Receipt}
          color="red"
          delay={0.2}
        />
        <StatCard
          title="Online Devices"
          value={(stats?.activeDevicesCount || 0).toString()}
          icon={Zap}
          color={stats?.activeDevicesCount && stats.activeDevicesCount > 0 ? 'green' : 'slate'}
          delay={0.3}
          subtitle="Active in last 30m"
        />
        <StatCard
          title="Net Revenue"
          value={`₹ ${netRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={TrendingUp}
          color={netRevenue >= 0 ? 'green' : 'red'}
          delay={0.4}
          subtitle={`${profitMargin >= 0 ? '+' : ''}${profitMargin.toFixed(1)}% margin`}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Quick Actions Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 relative group"
        >
          {/* Gradient Border Effect */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />

          <div className="relative">
            <h3 className="text-lg font-bold mb-6 text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <Link href={`/hotels/${hotelId}/menu`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg shadow-blue-500/25">
                      <ShoppingBag className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">Update Menu</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Add items or change prices instantly.</p>
                </div>
              </Link>

              <Link href={`/hotels/${hotelId}/staff`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg shadow-purple-500/25">
                      <Users className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">Manage Staff</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Create logins for waiters & cashiers.</p>
                </div>
              </Link>

              <Link href={`/hotels/${hotelId}/orders`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-green-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg shadow-green-500/25">
                      <Receipt className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">View Orders</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Track all orders and settlements.</p>
                </div>
              </Link>

              <Link href={`/hotels/${hotelId}/expenses`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg shadow-orange-500/25">
                      <Receipt className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">Expenses</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Track business expenses.</p>
                </div>
              </Link>

              <Link href={`/hotels/${hotelId}/floors`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-lg shadow-lg shadow-cyan-500/25">
                      <Target className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">Floor Plan</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Manage tables and areas.</p>
                </div>
              </Link>

              <Link href={`/hotels/${hotelId}/settings`} className="relative group/action">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-slate-500 to-gray-500 rounded-xl blur opacity-0 group-hover/action:opacity-30 transition duration-300" />
                <div className="relative p-4 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-500/50 group-hover/action:bg-slate-50 dark:bg-slate-800/30 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gradient-to-br from-slate-500 to-slate-600 rounded-lg shadow-lg shadow-slate-500/25">
                      <Zap className="w-5 h-5 text-slate-900 dark:text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white">Settings</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Configure hotel settings.</p>
                </div>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Order Type Distribution (Pie Chart) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-slate-900 to-gray-900 rounded-2xl p-6 shadow-2xl shadow-blue-500/10 border border-slate-200 dark:border-slate-800 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10 animate-gradient-x" />

          <div className="relative">
            <h3 className="text-lg font-bold mb-6 text-white flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-purple-400 animate-pulse" />
              Order Type Distribution
            </h3>

            {orderTypes.length > 0 ? (
              <div className="space-y-6">
                {/* Pie Chart Visualization */}
                <div className="flex justify-center">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                      {(() => {
                        const total = orderTypes.reduce((sum, t) => sum + t.count, 0);
                        let currentAngle = 0;
                        const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

                        return orderTypes.map((type, idx) => {
                          const percentage = (type.count / total) * 100;
                          const angle = (percentage / 100) * 360;
                          const startAngle = currentAngle;
                          currentAngle += angle;

                          const x1 = 50 + 40 * Math.cos((Math.PI * startAngle) / 180);
                          const y1 = 50 + 40 * Math.sin((Math.PI * startAngle) / 180);
                          const x2 = 50 + 40 * Math.cos((Math.PI * (startAngle + angle)) / 180);
                          const y2 = 50 + 40 * Math.sin((Math.PI * (startAngle + angle)) / 180);

                          const largeArc = angle > 180 ? 1 : 0;
                          const color = colors[idx % colors.length];

                          return (
                            <path
                              key={type.type}
                              d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                              fill={color}
                              className="transition-all duration-300 hover:opacity-80"
                            />
                          );
                        });
                      })()}
                    </svg>
                    {/* Center Text */}
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{orderTypes.reduce((sum, t) => sum + t.count, 0)}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">Total Orders</span>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-3">
                  {orderTypes.map((type, idx) => {
                    const total = orderTypes.reduce((sum, t) => sum + t.count, 0);
                    const percentage = ((type.count / total) * 100).toFixed(1);
                    const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500'];
                    const icons = {
                      'DINE_IN': <UtensilsCrossed className="w-3 h-3" />,
                      'TAKEAWAY': <Car className="w-3 h-3" />,
                      'DELIVERY': <Car className="w-3 h-3" />
                    };

                    return (
                      <div key={type.type} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                        <div className={`w-3 h-3 rounded-full ${colors[idx % colors.length]}`} />
                        <span className="text-xs text-slate-500 dark:text-slate-400 flex-1">
                          {type.type === 'DINE_IN' ? 'Dine In' : type.type === 'TAKEAWAY' ? 'Takeaway' : type.type}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{type.count}</span>
                        <span className="text-xs text-slate-500">({percentage}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-sm text-center py-8 backdrop-blur-sm bg-white dark:bg-slate-900/30 rounded-xl">
                <PieChartIcon className="w-8 h-8 mx-auto mb-3 text-slate-600" />
                No order data yet
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* 7-Day Revenue Trend (Bar Graph) - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-br from-slate-900 to-gray-900 rounded-2xl p-6 shadow-2xl shadow-blue-500/10 border border-slate-200 dark:border-slate-800 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-500/10 animate-gradient-x" />

        <div className="relative">
          <h3 className="text-lg font-bold mb-6 text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400 animate-pulse" />
            7-Day Revenue Trend
          </h3>

          {dailyRevenue.length > 0 ? (
            <div className="space-y-4">
              {/* Bar Chart */}
              <div className="flex items-end justify-between gap-3 h-72 pb-2">
                {dailyRevenue.map((day, idx) => {
                  const maxRevenue = Math.max(...dailyRevenue.map(d => d.revenue));
                  const heightPercentage = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                  const hasData = day.revenue > 0;

                  return (
                    <div key={day.date} className="flex-1 flex flex-col justify-end h-full relative group">
                      {/* Bar Container */}
                      <div className="w-full relative flex items-end h-full">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${heightPercentage}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1, ease: "easeOut" }}
                          className={`w-full rounded-t-lg min-h-[${hasData ? '4px' : '0px'}] ${hasData
                            ? 'bg-gradient-to-t from-blue-600 via-blue-500 to-cyan-400 shadow-lg shadow-blue-500/25'
                            : 'bg-slate-800'
                            }`}
                          style={{ minHeight: hasData ? '8px' : '0px' }}
                        />
                      </div>

                      {/* Tooltip */}
                      <div className="absolute -top-20 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-sm rounded-lg px-4 py-3 whitespace-nowrap z-10 border border-slate-300 dark:border-slate-700 shadow-xl">
                        <div className="font-bold text-lg">₹ {day.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                        <div className="text-slate-600 dark:text-slate-300">{day.orders} orders</div>
                      </div>

                      {/* Day Label */}
                      <div className="text-center mt-3">
                        <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">{day.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500">Total (7 days)</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">₹ {dailyRevenue.reduce((sum, d) => sum + d.revenue, 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Avg. Daily</p>
                  <p className="text-lg font-bold text-blue-400">₹ {Math.round(dailyRevenue.reduce((sum, d) => sum + d.revenue, 0) / 7).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Orders</p>
                  <p className="text-lg font-bold text-green-400">{dailyRevenue.reduce((sum, d) => sum + d.orders, 0)}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-sm text-center py-8 backdrop-blur-sm bg-white dark:bg-slate-900/30 rounded-xl">
              <BarChart3 className="w-8 h-8 mx-auto mb-3 text-slate-600" />
              No revenue data yet
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// Reusable Stat Card Component
function StatCard({ title, value, icon: Icon, color, delay = 0, subtitle }: any) {
  const colors: any = {
    blue: "from-blue-500 to-cyan-500",
    purple: "from-purple-500 to-pink-500",
    cyan: "from-cyan-500 to-blue-500",
    indigo: "from-indigo-500 to-purple-500",
    green: "from-green-500 to-emerald-500",
    red: "from-red-500 to-orange-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="relative group"
    >
      {/* Gradient Border Effect */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${colors[color]} rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-300`} />

      <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-slate-200 dark:border-slate-800 group-hover:border-slate-300 dark:border-slate-700 transition-all duration-300">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">{title}</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
            {subtitle && (
              <p className={`text-xs mt-1 ${subtitle.includes('+') && !subtitle.includes('-') ? 'text-green-400' : 'text-slate-500'}`}>
                {subtitle}
              </p>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${colors[color]} shadow-lg shadow-blue-500/25`}>
            <Icon className="w-6 h-6 text-slate-900 dark:text-white" />
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-4">
          <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "70%" }}
              transition={{ duration: 1, delay: delay + 0.3 }}
              className={`h-full bg-gradient-to-r ${colors[color]}`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}