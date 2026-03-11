'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import {
  Users, Search, Phone, Mail, MapPin, CreditCard,
  TrendingUp, AlertCircle, CheckCircle, XCircle,
  Eye, Edit2, Trash2, Plus, Filter, DollarSign
} from 'lucide-react';
import { motion } from 'framer-motion';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: string;
  companyName?: string;
  gstin?: string;
  address?: string;
  creditLimit: number;
  currentBalance: number;
  loyaltyPoints: number;
  isBlocked: boolean;
  pastDue?: number;
  totalOrders?: number;
  totalSpent?: number;
}

export default function CRMPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'INDIVIDUAL' | 'CORPORATE'>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (hotelId) loadCustomers();
  }, [hotelId]);

  async function loadCustomers() {
    try {
      setLoading(true);
      console.log('[CRM] Loading customers for hotel:', hotelId);
      // Correct endpoint: /api/crm/:hotelId/customers
      const res = await fetchWithAuth(`/api/crm/${hotelId}/customers`);
      console.log('[CRM] API response status:', res.status);

      if (res.ok) {
        const data = await res.json();
        console.log('[CRM] Loaded customers:', data.length);
        setCustomers(data);
      } else {
        const error = await res.text();
        console.error('[CRM] API error:', res.status, error);
      }
    } catch (error) {
      console.error('[CRM] Failed to load customers:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomerDetails(customerId: string) {
    try {
      console.log('[CRM] Loading customer details:', customerId);
      // Correct endpoint: /api/crm/customer/:id
      const res = await fetchWithAuth(`/api/crm/customer/${customerId}`);
      console.log('[CRM] Customer details response:', res.status);

      if (res.ok) {
        const data = await res.json();
        console.log('[CRM] Customer details:', data);
        setSelectedCustomer(data);
        setShowModal(true);
      } else {
        const error = await res.text();
        console.error('[CRM] API error:', res.status, error);
      }
    } catch (error) {
      console.error('[CRM] Failed to load customer details:', error);
    }
  }

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      customer.companyName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'all' || customer.type === filterType;

    return matchesSearch && matchesType;
  });

  const stats = {
    total: customers.length,
    individual: customers.filter(c => c.type === 'INDIVIDUAL').length,
    corporate: customers.filter(c => c.type === 'CORPORATE').length,
    withDue: customers.filter(c => c.currentBalance > 0).length,
    totalDue: customers.reduce((sum, c) => sum + (c.currentBalance || 0), 0)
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
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">CRM - Customer Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage customers and view credit data</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all shadow-lg shadow-blue-500/25">
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard title="Total Customers" value={stats.total} icon={Users} color="blue" />
        <StatCard title="Individual" value={stats.individual} icon={Users} color="green" />
        <StatCard title="Corporate" value={stats.corporate} icon={Users} color="purple" />
        <StatCard title="With Dues" value={stats.withDue} icon={AlertCircle} color="orange" />
        <StatCard title="Total Due" value={`₹${stats.totalDue.toLocaleString()}`} icon={DollarSign} color="red" />
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex gap-2">
          {(['all', 'INDIVIDUAL', 'CORPORATE'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterType === type
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
            >
              {type === 'all' ? 'All' : type.charAt(0) + type.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, phone, or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/50"
          />
        </div>
      </div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Customers</h2>
          <span className="text-sm text-slate-500 dark:text-slate-400">{filteredCustomers.length} records</span>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Type</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Credit Limit</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Current Due</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredCustomers.map((customer) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50 dark:bg-slate-800/30 transition-all"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-slate-900 dark:text-white">{customer.name}</div>
                        {customer.companyName && (
                          <div className="text-xs text-slate-500 dark:text-slate-400">{customer.companyName}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-slate-600 dark:text-slate-300">{customer.phone}</div>
                      {customer.email && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">{customer.email}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${customer.type === 'CORPORATE'
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-green-500/20 text-green-400'
                        }`}>
                        {customer.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-slate-600 dark:text-slate-300">₹{customer.creditLimit?.toLocaleString() || 0}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-medium ${customer.currentBalance > 0 ? 'text-red-400' : 'text-green-400'
                        }`}>
                        {customer.currentBalance > 0 ? '-' : ''}₹{Math.abs(customer.currentBalance || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => loadCustomerDetails(customer.id)}
                        className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Customer Details Modal */}
      {showModal && selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          onClose={() => {
            setShowModal(false);
            setSelectedCustomer(null);
          }}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  const colors: any = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    purple: "from-purple-500 to-pink-500",
    orange: "from-orange-500 to-red-500",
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

function CustomerDetailsModal({ customer, onClose }: any) {
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrderHistory();
  }, [customer.id]);

  async function loadOrderHistory() {
    try {
      setLoading(true);
      const res = await fetchWithAuth(`/api/crm/customer/${customer.id}/orders`);
      if (res.ok) {
        const data = await res.json();
        setOrderHistory(data.orders || []);
      }
    } catch (error) {
      console.error('[CRM] Failed to load order history:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{customer.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{customer.phone} {customer.email && `• ${customer.email}`}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
            <XCircle className="w-6 h-6 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Customer Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoCard label="Type" value={customer.type} />
            <InfoCard label="Credit Limit" value={`₹${customer.creditLimit?.toLocaleString() || 0}`} />
            <InfoCard label="Current Due" value={`₹${customer.currentBalance?.toLocaleString() || 0}`} highlight={customer.currentBalance > 0} />
            <InfoCard label="Loyalty Points" value={customer.loyaltyPoints || 0} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {customer.companyName && <InfoCard label="Company" value={customer.companyName} />}
            {customer.gstin && <InfoCard label="GSTIN" value={customer.gstin} />}
            {customer.address && <InfoCard label="Address" value={customer.address} />}
          </div>

          {/* Order History */}
          <div className="pt-2">
            <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              Order History ({orderHistory.length})
            </h4>

            {loading ? (
              <div className="p-8 text-center">
                <div className="w-6 h-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent mx-auto" />
              </div>
            ) : orderHistory.length === 0 ? (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {orderHistory.slice(0, 10).map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        {order.billNo || `Order #${order.orderNumber}`}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')} • {order.type}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">₹{order.grandTotal?.toLocaleString() || 0}</div>
                      <div className={`text-xs ${order.status === 'COMPLETED' ? 'text-green-400' : 'text-red-400'}`}>
                        {order.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function InfoCard({ label, value, highlight }: any) {
  return (
    <div className="p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</div>
      <div className={`text-sm font-medium ${highlight ? 'text-red-400' : 'text-slate-900 dark:text-white'}`}>{value}</div>
    </div>
  );
}
