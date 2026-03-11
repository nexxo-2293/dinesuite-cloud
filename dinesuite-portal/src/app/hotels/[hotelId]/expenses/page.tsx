'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { expensesApi, type Expense, type ExpenseFormData } from '@/lib/api';
import {
  Plus, Trash2, Edit2, Save, X, IndianRupee, Calendar,
  Receipt, CreditCard, FileText, TrendingUp, Filter, Search,
  Loader2, AlertCircle, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EXPENSE_CATEGORIES = [
  'Rent', 'Utilities', 'Salaries', 'Supplies', 'Maintenance',
  'Marketing', 'Insurance', 'Miscellaneous', 'Food Supplies',
  'Beverages', 'Cleaning', 'Equipment', 'Transport'
];

const PAYMENT_MODES = ['CASH', 'CARD', 'UPI', 'ONLINE', 'OTHER'];

export default function ExpensesPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'today' | 'week' | 'month' | 'all'>('month');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState<ExpenseFormData>({
    title: '',
    amount: 0,
    category: 'Miscellaneous',
    description: '',
    paymentMode: 'CASH',
    billNumber: '',
    notes: '',
    paidBy: ''
  });

  useEffect(() => {
    if (hotelId) loadExpenses();
  }, [hotelId, filter]);

  async function loadExpenses() {
    try {
      setLoading(true);
      const now = new Date();
      let startDate: Date | undefined;

      if (filter === 'today') {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (filter === 'week') {
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
      } else if (filter === 'month') {
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      }

      const data = await expensesApi.getAll(hotelId, {
        startDate: startDate?.toISOString(),
        endDate: now.toISOString(),
        limit: 100
      });

      setExpenses(data);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      if (editingExpense) {
        await expensesApi.update(editingExpense.id, formData);
      } else {
        await expensesApi.create(hotelId, formData);
      }

      setShowModal(false);
      setEditingExpense(null);
      resetForm();
      await loadExpenses();
    } catch (error) {
      console.error('Failed to save expense:', error);
      alert('Failed to save expense');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
      await expensesApi.delete(id);
      await loadExpenses();
    } catch (error) {
      console.error('Failed to delete expense:', error);
      alert('Failed to delete expense');
    }
  }

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      description: expense.description || '',
      paymentMode: expense.paymentMode || 'CASH',
      billNumber: expense.billNumber || '',
      notes: expense.notes || '',
      paidBy: expense.paidBy || ''
    });
    setShowModal(true);
  }

  function resetForm() {
    setFormData({
      title: '',
      amount: 0,
      category: 'Miscellaneous',
      description: '',
      paymentMode: 'CASH',
      billNumber: '',
      notes: '',
      paidBy: ''
    });
  }

  // Filter expenses by search term
  const filteredExpenses = expenses.filter(exp =>
    exp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.billNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate stats
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const expensesByCategory = EXPENSE_CATEGORIES.map(cat => ({
    category: cat,
    amount: filteredExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0)
  })).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

  const expensesByPaymentMode = PAYMENT_MODES.map(mode => ({
    mode,
    amount: filteredExpenses.filter(e => e.paymentMode === mode).reduce((sum, e) => sum + e.amount, 0)
  })).filter(m => m.amount > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Expenses</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track and manage business expenses</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingExpense(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all shadow-lg shadow-blue-500/25"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={`₹ ${totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          icon={IndianRupee}
          color="red"
        />
        <StatCard
          title="Transactions"
          value={filteredExpenses.length.toString()}
          icon={Receipt}
          color="blue"
        />
        <StatCard
          title="Avg. Transaction"
          value={`₹ ${filteredExpenses.length > 0 ? (totalExpenses / filteredExpenses.length).toFixed(0) : '0'}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Top Category"
          value={expensesByCategory[0]?.category || 'N/A'}
          icon={FileText}
          color="purple"
          subtitle={`₹ ${expensesByCategory[0]?.amount.toFixed(0) || '0'}`}
        />
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex gap-2">
          {(['today', 'week', 'month', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500/50"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses List */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Expenses</h2>
              <span className="text-sm text-slate-500 dark:text-slate-400">{filteredExpenses.length} records</span>
            </div>

            {loading ? (
              <div className="p-12 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No expenses found</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800 max-h-[600px] overflow-y-auto">
                {filteredExpenses.map((expense) => (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 hover:bg-slate-50 dark:bg-slate-800/30 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        expense.paymentMode === 'CASH' ? 'bg-green-500/20 text-green-500' :
                        expense.paymentMode === 'CARD' ? 'bg-blue-500/20 text-blue-500' :
                        expense.paymentMode === 'UPI' ? 'bg-purple-500/20 text-purple-500' :
                        'bg-slate-700/50 text-slate-500 dark:text-slate-400'
                      }`}>
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white">{expense.title}</div>
                        {expense.description && (
                          <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{expense.description}</div>
                        )}
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(expense.date).toLocaleDateString('en-IN')}
                          </span>
                          <span className="flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            {expense.paymentMode || 'CASH'}
                          </span>
                          {expense.billNumber && (
                            <span className="flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              {expense.billNumber}
                            </span>
                          )}
                        </div>
                        {expense.notes && (
                          <div className="text-xs text-slate-500 mt-1 italic">📝 {expense.notes}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-lg font-bold text-red-400">-₹{expense.amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(expense)}
                          className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Analytics */}
        <div className="space-y-4">
          {/* By Category */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              By Category
            </h3>
            <div className="space-y-2">
              {expensesByCategory.slice(0, 6).map(({ category, amount }) => (
                <div key={category} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/30">
                  <span className="text-sm text-slate-600 dark:text-slate-300">{category}</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">₹{amount.toFixed(0)}</span>
                </div>
              ))}
              {expensesByCategory.length === 0 && (
                <div className="text-slate-500 text-sm text-center py-4">No data</div>
              )}
            </div>
          </motion.div>

          {/* By Payment Mode */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-purple-400" />
              By Payment Mode
            </h3>
            <div className="space-y-2">
              {expensesByPaymentMode.map(({ mode, amount }) => (
                <div key={mode} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/30">
                  <span className="text-sm text-slate-600 dark:text-slate-300">{mode}</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">₹{amount.toFixed(0)}</span>
                </div>
              ))}
              {expensesByPaymentMode.length === 0 && (
                <div className="text-slate-500 text-sm text-center py-4">No data</div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden"
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingExpense ? 'Edit Expense' : 'Add Expense'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                    placeholder="e.g., Office Supplies"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Amount *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.amount || ''}
                      onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Category *</label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                    >
                      {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Payment Mode</label>
                    <select
                      value={formData.paymentMode}
                      onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                    >
                      {PAYMENT_MODES.map(mode => (
                        <option key={mode} value={mode}>{mode}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Bill Number</label>
                    <input
                      type="text"
                      value={formData.billNumber}
                      onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                      placeholder="e.g., INV-123"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                    placeholder="Brief description"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500/50"
                    placeholder="Additional notes..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-xl text-white transition shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {editingExpense ? 'Update' : 'Add'} Expense
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, subtitle }: any) {
  const colors: any = {
    red: "from-red-500 to-orange-500",
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    purple: "from-purple-500 to-pink-500",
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
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <div className={`p-2 rounded-lg bg-gradient-to-br ${colors[color]}`}>
            <Icon className="w-5 h-5 text-slate-900 dark:text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
