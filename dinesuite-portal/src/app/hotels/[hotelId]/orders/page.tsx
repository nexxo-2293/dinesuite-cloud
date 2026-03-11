'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ordersApi, type Order } from '@/lib/api';
import {
  ShoppingBag, Clock, Calendar, IndianRupee, TrendingUp,
  Filter, Search, Eye, Loader2, CheckCircle, XCircle,
  Utensils, User, CreditCard, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ViewMode = 'today' | 'month';

export default function OrdersPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'COMPLETED' | 'CANCELLED'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Simplified date filtering state - only Today and Monthly
  const [viewMode, setViewMode] = useState<ViewMode>('today');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    if (hotelId) loadOrders();
  }, [hotelId, filter, viewMode, selectedMonth]);

  /**
   * Get business date range for filtering orders.
   * Simplified: Only "Today" (business date) and "Monthly" views.
   */
  function getBusinessDateRange() {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    if (viewMode === 'month') {
      // Full calendar month
      const [year, month] = selectedMonth.split('-').map(Number);
      start = new Date(year, month - 1, 1, 0, 0, 0, 0);
      end = new Date(year, month, 0, 23, 59, 59, 999);
    } else {
      // Today: Start from 5:30 AM for business day alignment
      const hour = now.getHours();
      const min = now.getMinutes();
      if (hour < 5 || (hour === 5 && min < 30)) {
        // Before 5:30 AM — treat as previous business day
        start.setDate(start.getDate() - 1);
      }
      start.setHours(5, 30, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    return { start, end };
  }

  async function loadOrders() {
    try {
      setLoading(true);
      const { start, end } = getBusinessDateRange();

      const data = await ordersApi.getAll(hotelId, {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        limit: 500,
        status: filter === 'all' ? undefined : filter
      });

      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  }

  // Filter orders by search term
  const filteredOrders = orders.filter(order =>
    order.billNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.employee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.table?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer?.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => (b.orderNumber || 0) - (a.orderNumber || 0));

  // Calculate stats
  const totalRevenue = filteredOrders.filter(o => o.status !== 'CANCELLED').reduce((sum, o) => sum + o.grandTotal, 0);
  const totalOrders = filteredOrders.length;
  const cancelledOrders = filteredOrders.filter(o => o.status === 'CANCELLED').length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / (totalOrders - cancelledOrders) : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'CANCELLED': return 'bg-red-500/20 text-red-500 border-red-500/30';
      case 'SERVED': return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      default: return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return CheckCircle;
      case 'CANCELLED': return XCircle;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Orders</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">View and manage all orders</p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={`₹ ${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={IndianRupee}
          color="green"
        />
        <StatCard
          title="Total Orders"
          value={totalOrders.toString()}
          icon={ShoppingBag}
          color="blue"
        />
        <StatCard
          title="Completed"
          value={(totalOrders - cancelledOrders).toString()}
          icon={CheckCircle}
          color="emerald"
        />
        <StatCard
          title="Cancelled"
          value={cancelledOrders.toString()}
          icon={XCircle}
          color="red"
        />
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Top row: Status filters + Search */}
        <div className="flex gap-4 items-center">
          <div className="flex gap-2">
            {(['all', 'COMPLETED', 'CANCELLED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
              >
                {f === 'all' ? 'All Orders' : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              placeholder="Search by bill no, table, or staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>

        {/* Bottom row: Simplified Today/Monthly filters */}
        <div className="flex gap-4 items-center flex-wrap">
          {/* View Mode Toggle - Only Today and Monthly */}
          <div className="flex bg-slate-100 dark:bg-slate-800/50 rounded-xl p-1">
            <button
              onClick={() => setViewMode('today')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'today'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
              }`}
            >
              <Calendar className="w-4 h-4 inline mr-2" />
              Today
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'month'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4 inline mr-2" />
              Monthly
            </button>
          </div>

          {/* Month Selector (only for month view) */}
          {viewMode === 'month' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
            />
          )}

          {/* Date Range Display */}
          <div className="ml-auto text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {viewMode === 'month'
              ? new Date(selectedMonth + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
              : new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })
            }
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Orders</h2>
          <span className="text-sm text-slate-500 dark:text-slate-400">{filteredOrders.length} records</span>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bill No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Table</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Staff</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Items</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredOrders.map((order) => {
                  const StatusIcon = getStatusIcon(order.status);
                  return (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-slate-50 dark:bg-slate-800/30 transition-all"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-900 dark:text-white">{order.billNo || `#${order.orderNumber}`}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                          <Calendar className="w-4 h-4" />
                          {(() => {
                            // Show actual bill settled time, not business date reference
                            const billTime = order.completedAt || (order as any).settledAt || order.createdAt;
                            const billDate = new Date(billTime);
                            const dateStr = billDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
                            const timeStr = billDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
                            return (
                              <div className="flex flex-col">
                                <span>{dateStr}</span>
                                <span className="text-xs text-slate-500">🕐 {timeStr}</span>
                              </div>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm text-slate-900 dark:text-white">
                          {order.customer?.name
                            ? order.customer.name
                            : order.type === 'TAKEAWAY' ? '🛍️ Takeaway'
                              : order.type === 'DELIVERY' ? '🚚 Delivery'
                                : (order.table?.name || '-')}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-900 dark:text-white">{order.customer?.name || '-'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-600 dark:text-slate-300">{order.employee?.name || '-'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm text-slate-600 dark:text-slate-300">{order.items.length} items</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">₹{order.grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}>
                          <StatusIcon className="w-3 h-3" />
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Order Details</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {selectedOrder.billNo || `#${selectedOrder.orderNumber}`} •{' '}
                    {(() => {
                      const orderTime = selectedOrder.kots?.[0]?.startedAt
                        || selectedOrder.firstKotAt
                        || selectedOrder.completedAt
                        || selectedOrder.createdAt;
                      return new Date(orderTime).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true
                      });
                    })()}
                  </p>  
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium border ${getStatusColor(selectedOrder.status)}`}>
                    {(() => {
                      const StatusIcon = getStatusIcon(selectedOrder.status);
                      return <StatusIcon className="w-3 h-3" />;
                    })()}
                    {selectedOrder.status}
                  </span>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                  >
                    <XCircle className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Info Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <InfoCard label="Table" value={selectedOrder.type === 'TAKEAWAY' ? '🛍️ Takeaway' : selectedOrder.type === 'DELIVERY' ? '🚚 Delivery' : (selectedOrder.table?.name || '-')} />
                  <InfoCard
                    label="Customer"
                    value={selectedOrder.customer?.name || (selectedOrder.customerId ? '🔴 Credit customer (not synced)' : '-')}
                  />
                  <InfoCard label="Staff" value={selectedOrder.employee?.name || '-'} />
                  <InfoCard label="Order Type" value={selectedOrder.type === 'DINE_IN' ? 'Dine In' : selectedOrder.type === 'TAKEAWAY' ? 'Takeaway' : selectedOrder.type === 'DELIVERY' ? 'Delivery' : selectedOrder.type} />
                  <InfoCard
                    label="Payment Mode"
                    value={selectedOrder.paymentMode || '-'}
                  />
                  <InfoCard label="Bill Type" value={selectedOrder.billType || 'NORMAL'} />
                  <InfoCard
                    label="Bill Settled"
                    value={new Date(selectedOrder.completedAt || (selectedOrder as any).settledAt || selectedOrder.createdAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  />
                  {selectedOrder.businessDate && (
                    <InfoCard
                      label="Business Date"
                      value={new Date(selectedOrder.businessDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    />
                  )}
                  {selectedOrder.preparationTime && (
                    <InfoCard
                      label="Prep Time"
                      value={`${selectedOrder.preparationTime} mins`}
                    />
                  )}
                </div>

                {/* Cancellation Reason (if cancelled) */}
                {selectedOrder.status === 'CANCELLED' && selectedOrder.cancellationReason && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-red-400 mb-2">
                      <XCircle className="w-4 h-4" />
                      <span className="text-sm font-bold">Cancellation Reason</span>
                    </div>
                    <p className="text-sm text-red-300">{selectedOrder.cancellationReason}</p>
                  </div>
                )}

                {/* Bill Summary - Standard Flow: Subtotal → Discount → Tax → Grand Total → Waived Off */}
                <div className="bg-slate-50 dark:bg-slate-800/30 rounded-xl p-4 border border-slate-300 dark:border-slate-700">
                  <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-400" />
                    Bill Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center py-2 border-b border-slate-300 dark:border-slate-700">
                      <span className="text-slate-500 dark:text-slate-400">Subtotal (Items Price)</span>
                      <span className="font-semibold text-slate-900 dark:text-white">₹{selectedOrder.subTotal?.toFixed(2) || '0.00'}</span>
                    </div>
                    {selectedOrder.discountTotal > 0 && (
                      <div className="flex justify-between items-center py-2 border-b border-slate-300 dark:border-slate-700">
                        <span className="text-red-400">– Discount</span>
                        <span className="font-semibold text-red-400">₹{selectedOrder.discountTotal.toFixed(2)}</span>
                      </div>
                    )}
                    {selectedOrder.taxTotal > 0 && (
                      <div className="flex justify-between items-center py-2 border-b border-slate-300 dark:border-slate-700">
                        <span className="text-yellow-400">+ Taxes</span>
                        <span className="font-semibold text-yellow-400">₹{selectedOrder.taxTotal.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-2 border-b border-slate-300 dark:border-slate-700 bg-green-500/10 rounded-lg px-2">
                      <span className="font-bold text-slate-900 dark:text-white">Grand Total (after tax)</span>
                      <span className="font-bold text-green-400">₹{selectedOrder.grandTotal?.toFixed(2) || '0.00'}</span>
                    </div>
                    {(selectedOrder.waivedOff || 0) > 0 && (
                      <div className="flex justify-between items-center py-2 border-b border-slate-300 dark:border-slate-700">
                        <span className="text-orange-400">– Waived Off</span>
                        <span className="font-semibold text-orange-400">₹{(selectedOrder.waivedOff || 0).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-2 bg-green-500/10 rounded-lg px-2 mt-2">
                      <span className="font-bold text-slate-900 dark:text-white">Net Total (Collected)</span>
                      <span className="font-bold text-green-400">₹{(selectedOrder as any).paidAmount?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                </div>

                {/* Order Items — sourced from KOT items since OrderItem has no name field */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-blue-400" />
                    Order Items
                  </h4>
                  <div className="bg-slate-50 dark:bg-slate-800/30 rounded-xl overflow-hidden">
                    {selectedOrder.kots.length > 0 ? (
                      <table className="w-full">
                        <thead className="bg-slate-100 dark:bg-slate-800/50">
                          <tr>
                            <th className="px-3 py-2 text-left text-xs text-slate-500 dark:text-slate-400">Item</th>
                            <th className="px-3 py-2 text-center text-xs text-slate-500 dark:text-slate-400">Qty</th>
                            <th className="px-3 py-2 text-right text-xs text-slate-500 dark:text-slate-400">Price</th>
                            <th className="px-3 py-2 text-right text-xs text-slate-500 dark:text-slate-400">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {selectedOrder.kots.flatMap(kot => kot.items).map((item, idx) => (
                            <tr key={idx} className="text-sm">
                              <td className="px-3 py-2">
                                <div className="text-slate-900 dark:text-white">{item.name}</div>
                                {item.note && (
                                  <div className="text-xs text-yellow-400 mt-1">📝 {item.note}</div>
                                )}
                              </td>
                              <td className="px-3 py-2 text-center text-slate-600 dark:text-slate-300">{item.qty}</td>
                              <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-300">₹{item.price.toFixed(2)}</td>
                              <td className="px-3 py-2 text-right font-medium text-slate-900 dark:text-white">₹{item.total.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      // Fallback — show count when KOT data isn't available
                      <div className="p-4 text-sm text-slate-500 dark:text-slate-400 text-center">
                        {selectedOrder.items.length} item(s) — detailed names not available
                      </div>
                    )}
                  </div>
                </div>

                {/* Payments */}
                {selectedOrder.payments.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-green-400" />
                      Payments
                    </h4>
                    <div className="space-y-2">
                      {selectedOrder.payments.map((payment) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <CreditCard className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                            <span className="text-sm text-slate-900 dark:text-white">{payment.method}</span>
                          </div>
                          <span className="text-sm font-bold text-green-400">₹{payment.amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* KOTs */}
                {selectedOrder.kots.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <Utensils className="w-4 h-4 text-purple-400" />
                      Kitchen Orders (KOTs)
                    </h4>
                    <div className="space-y-2">
                      {selectedOrder.kots.map((kot) => (
                        <div key={kot.id} className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-900 dark:text-white">KOT #{kot.sequenceNo}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {kot.startedAt ? new Date(kot.startedAt).toLocaleString('en-IN') : new Date(kot.createdAt).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                            {kot.items.length} items • {kot.items.reduce((sum, i) => sum + i.qty, 0)} total qty
                          </div>
                          {kot.kitchenNote && (
                            <div className="text-xs text-yellow-400 mb-2">
                              📝 {kot.kitchenNote}
                            </div>
                          )}
                          {/* KOT Items List */}
                          <div className="bg-white dark:bg-slate-900/50 rounded-lg p-2 space-y-1">
                            {kot.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-xs">
                                <span className="text-slate-600 dark:text-slate-300">
                                  {item.qty}x {item.name}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400">₹{item.total.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Summary */}
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
                    <span className="text-slate-900 dark:text-white">₹{selectedOrder.subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 dark:text-slate-400">Tax</span>
                    <span className="text-slate-900 dark:text-white">₹{selectedOrder.taxTotal.toFixed(2)}</span>
                  </div>
                  {selectedOrder.discountTotal > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Discount</span>
                      <span className="text-red-400">-₹{selectedOrder.discountTotal.toFixed(2)}</span>
                    </div>
                  )}
                  {selectedOrder.waivedOff && selectedOrder.waivedOff > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Waived Off</span>
                      <span className="text-orange-400">-₹{selectedOrder.waivedOff.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-300 dark:border-slate-700 pt-2 flex justify-between">
                    <span className="text-base font-bold text-slate-900 dark:text-white">Grand Total</span>
                    <span className="text-lg font-bold text-green-400">₹{selectedOrder.grandTotal.toFixed(2)}</span>
                  </div>
                  {/* @ts-ignore */}
                  {(selectedOrder as any).paidAmount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Paid</span>
                      <span className="text-green-400">₹{(selectedOrder as any).paidAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  const colors: any = {
    green: "from-green-500 to-emerald-500",
    blue: "from-blue-500 to-cyan-500",
    emerald: "from-emerald-500 to-green-500",
    red: "from-red-500 to-orange-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group"
    >
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${colors[color]} rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-300`} />
      <div className="relative bg-white dark:bg-slate-900/50 backdrop-blur-sm p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{title}</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{value}</h3>
          </div>
          <div className={`p-2 rounded-lg bg-gradient-to-br ${colors[color]}`}>
            <Icon className="w-5 h-5 text-slate-900 dark:text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</div>
      <div className="text-sm font-medium text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}
