'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Percent, 
  FileText, 
  Building, 
  Loader2, 
  Save, 
  Receipt, 
  Shield,
  Globe,
  Phone,
  Mail,
  Link as LinkIcon,
  Tag,
  Trash2,
  Plus,
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import DeleteButton from './DeleteButton';
import React from 'react';

interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  icon?: React.ComponentType<{ className?: string }>; // Change this line
}
interface DeleteProps {
  model: string;
  id: string;
  onDeleted: () => void;
  className?: string; // Add this
}

export default function HotelSettingsModal({ hotel, onClose, onUpdate }: any) {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  
  // Hotel Form State
  const [formData, setFormData] = useState({
    name: hotel.name || '',
    address: hotel.address || '',
    phone: hotel.phone || '',
    email: hotel.email || '',
    website: hotel.website || '',
    gstNumber: hotel.gstNumber || '',
    fssaiNumber: hotel.fssaiNumber || '',
    printHeader: hotel.printHeader || '',
    printFooter: hotel.printFooter || '',
    currency: hotel.currency || 'INR'
  });

  // Taxes State
  const [taxes, setTaxes] = useState<any[]>([]);
  const [newTax, setNewTax] = useState({ name: '', rate: '' });
  const [addingTax, setAddingTax] = useState(false);

  // Load Taxes on Mount
  useEffect(() => {
    loadTaxes();
  }, [hotel.id]);

  async function loadTaxes() {
    try {
      const res = await fetchWithAuth(`/api/inventory/tax-group/${hotel.id}`);
      if (res.ok) {
        const data = await res.json();
        setTaxes(data || []);
      }
    } catch (error) {
      console.error('Failed to load taxes:', error);
    }
  }

  // Handlers
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaveStatus('saving');
    
    try {
      const res = await fetchWithAuth(`/api/hotel/${hotel.id}`, {
        method: 'PUT',
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setSaveStatus('success');
        onUpdate(); // Refresh parent
        
        // Show success message briefly
        setTimeout(() => {
          setSaveStatus('idle');
        }, 2000);
      } else {
        setSaveStatus('error');
        setTimeout(() => setSaveStatus('idle'), 2000);
      }
    } catch (err) { 
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  }

  async function handleAddTax(e: React.FormEvent) {
    e.preventDefault();
    if (!newTax.name || !newTax.rate) return;
    
    setAddingTax(true);
    try {
      const res = await fetchWithAuth('/api/inventory/tax-group', {
        method: 'POST',
        body: JSON.stringify({
          hotelId: hotel.id,
          name: newTax.name,
          totalRate: parseFloat(newTax.rate)
        })
      });
      
      if (res.ok) {
        const savedTax = await res.json();
        setTaxes([...taxes, savedTax]);
        setNewTax({ name: '', rate: '' });
        
        // Show success animation
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 1500);
      }
    } catch (err) { 
      console.error('Failed to add tax:', err); 
    } finally {
      setAddingTax(false);
    }
  }

  const tabs = [
    { key: 'general', label: 'General Info', icon: Building },
    { key: 'compliance', label: 'Compliance & Receipt', icon: FileText },
    { key: 'taxes', label: 'Tax Rules', icon: Percent },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      {/* Modal */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl h-[85vh] flex overflow-hidden"
      >
        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur opacity-30" />
        
        {/* Modal Container */}
        <div className="relative w-full bg-slate-50 dark:bg-black/90 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex">
          
          {/* SIDEBAR TABS */}
          <div className="w-64 bg-gradient-to-b from-slate-100/80 dark:from-slate-900/80 to-black/80 border-r border-slate-200 dark:border-slate-800 flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
                >
                  <Building className="w-5 h-5 text-slate-900 dark:text-white" />
                </motion.div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hotel Settings</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hotel.name}</p>
                </div>
              </div>
            </div>

            {/* Tabs Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.key}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white shadow-lg shadow-blue-500/10'
                      : 'text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-100 dark:bg-slate-800/50'
                  }`}
                >
                  {/* Active Indicator */}
                  {activeTab === tab.key && (
                    <motion.div
                      layoutId="activeSettingTab"
                      className="absolute left-0 w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r-full"
                    />
                  )}
                  
                  <div className={`p-2 rounded-lg ${
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                      : 'bg-slate-800 group-hover:bg-blue-500/20'
                  }`}>
                    <tab.icon className={`w-4 h-4 ${
                      activeTab === tab.key ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-400'
                    }`} />
                  </div>
                  
                  <span className="font-medium">{tab.label}</span>
                </motion.button>
              ))}
            </nav>

            {/* Close Button */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-100 dark:bg-slate-800/50 transition-colors"
              >
                Close
              </motion.button>
            </div>
          </div>

          {/* CONTENT AREA */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto">
            {/* Header with Close Button */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {tabs.find(t => t.key === activeTab)?.label}
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                  Configure your hotel's {activeTab.replace('-', ' ')} settings
                </p>
              </div>
              
              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              </motion.button>
            </div>

            {/* General Info Tab */}
            <AnimatePresence mode="wait">
              {activeTab === 'general' && (
                <motion.div
                  key="general"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSaveSettings} className="space-y-6 max-w-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input 
                        label="Hotel Name" 
                        value={formData.name} 
                        onChange={v => setFormData({...formData, name: v})}
                        icon={Building}  // Just pass the component, not JSX
                      />
                      <Input 
                        label="Phone Number" 
                        value={formData.phone} 
                        onChange={v => setFormData({...formData, phone: v})}
                        type="tel"
                        icon={Phone}  // Just pass the component, not JSX
                      />
                      <div className="md:col-span-2">
                        <Input 
                          label="Address" 
                          value={formData.address} 
                          onChange={v => setFormData({...formData, address: v})}
                          icon={MapPin}  // Just pass the component, not JSX
                        />
                      </div>
                      <Input 
                        label="Email Address" 
                        value={formData.email} 
                        onChange={v => setFormData({...formData, email: v})}
                        type="email"
                        icon={Mail}  // Just pass the component, not JSX
                      />
                      <Input 
                        label="Website" 
                        value={formData.website} 
                        onChange={v => setFormData({...formData, website: v})}
                        placeholder="https://example.com"
                        icon={LinkIcon}  // Just pass the component, not JSX
                      />
                    </div>
                    
                    <SaveButton status={saveStatus} />
                  </form>
                </motion.div>
              )}

              {/* Compliance Tab */}
              {activeTab === 'compliance' && (
                <motion.div
                  key="compliance"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSaveSettings} className="space-y-6 max-w-2xl">
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                          <Shield className="w-5 h-5 text-blue-400" />
                          Legal Compliance
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Input 
                            label="GST Number" 
                            value={formData.gstNumber} 
                            onChange={v => setFormData({...formData, gstNumber: v})}
                            placeholder="27AAAAA0000A1Z5"
                          />
                          <Input 
                            label="FSSAI License" 
                            value={formData.fssaiNumber} 
                            onChange={v => setFormData({...formData, fssaiNumber: v})}
                            placeholder="12345678901234"
                          />
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                          <Receipt className="w-5 h-5 text-purple-400" />
                          Receipt Settings
                        </h4>
                        <div className="space-y-6">
                          <Input 
                            label="Receipt Header" 
                            value={formData.printHeader} 
                            onChange={v => setFormData({...formData, printHeader: v})}
                            placeholder="Welcome to our hotel! Thank you for dining with us."
                          />
                          <Input 
                            label="Receipt Footer" 
                            value={formData.printFooter} 
                            onChange={v => setFormData({...formData, printFooter: v})}
                            placeholder="Visit again soon! Have a great day."
                          />
                        </div>
                      </div>
                    </div>
                    
                    <SaveButton status={saveStatus} />
                  </form>
                </motion.div>
              )}

              {/* Taxes Tab */}
              {activeTab === 'taxes' && (
                <motion.div
                  key="taxes"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  {/* Add Tax Form */}
                  <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl p-6">
                    <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Plus className="w-5 h-5 text-blue-400" />
                      Add New Tax Rule
                    </h4>
                    
                    <form onSubmit={handleAddTax} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative group">
                          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                          <div className="relative">
                            <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Tax Name</label>
                            <input
                              type="text"
                              placeholder="e.g. GST 18%"
                              className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                              value={newTax.name}
                              onChange={e => setNewTax({...newTax, name: e.target.value})}
                              required
                            />
                          </div>
                        </div>
                        
                        <div className="relative group">
                          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                          <div className="relative">
                            <label className="text-sm text-slate-500 dark:text-slate-400 mb-1 block">Rate (%)</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="18.00"
                              className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                              value={newTax.rate}
                              onChange={e => setNewTax({...newTax, rate: e.target.value})}
                              required
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={addingTax}
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50"
                        >
                          {addingTax ? (
                            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                          ) : (
                            'Add Tax Rule'
                          )}
                        </motion.button>
                        
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setNewTax({ name: '', rate: '' })}
                          className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-100 dark:bg-slate-800/50 transition-colors"
                        >
                          Clear
                        </motion.button>
                      </div>
                    </form>
                  </div>

                  {/* Success Animation */}
                  <AnimatePresence>
                    {showSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20"
                      >
                        <div className="flex items-center gap-3">
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center"
                          >
                            <CheckCircle className="w-4 h-4 text-slate-900 dark:text-white" />
                          </motion.div>
                          <div>
                            <p className="text-green-400 font-medium">Tax rule added successfully!</p>
                            <p className="text-sm text-green-400/70">The new tax is now active for your hotel.</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Tax List */}
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Percent className="w-5 h-5 text-green-400" />
                      Active Tax Rules ({taxes.length})
                    </h4>
                    
                    {taxes.length === 0 ? (
                      <div className="text-center py-8 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                        <Percent className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500 dark:text-slate-400">No tax rules configured yet</p>
                        <p className="text-sm text-slate-500 mt-1">Add your first tax rule above</p>
                      </div>
                    ) : (
                      <div className="grid gap-3">
                        {taxes.map((tax, index) => (
                          <motion.div
                            key={tax.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:border-blue-500/30 transition-colors group"
                          >
                            <div className="flex items-center gap-4">
                              <motion.div
                                whileHover={{ rotate: 5, scale: 1.1 }}
                                className="p-3 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20"
                              >
                                <Percent className="w-5 h-5 text-blue-400" />
                              </motion.div>
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">{tax.name}</p>
                                <div className="flex items-center gap-4 mt-1">
                                  <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">
                                    CGST: {tax.cgstRate}%
                                  </span>
                                  <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">
                                    SGST: {tax.sgstRate}%
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <motion.p 
                                  className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
                                  animate={{ scale: [1, 1.1, 1] }}
                                  transition={{ duration: 0.5, delay: index * 0.2 }}
                                >
                                  {tax.totalRate}%
                                </motion.p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Total Rate</p>
                              </div>
                               <DeleteButton 
                                  model="taxGroup" 
                                  id={tax.id} 
                                  onDeleted={() => setTaxes(taxes.filter(t => t.id !== tax.id))}
                                />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Sub-components

// Replace the Input component (around line 568) with this:
// Alternative Input component without destructuring icon:
function Input({ label, value, onChange, placeholder, type = "text", icon }: InputProps) {
  const IconComponent = icon as React.ComponentType<{ className?: string }>;
  
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</label>
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
        <div className="relative flex items-center">
          {IconComponent && (
            <div className="absolute left-3 w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
              <IconComponent className="w-4 h-4 text-blue-400" />
            </div>
          )}
          <input
            type={type}
            className={`w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all ${
              IconComponent ? 'pl-12 pr-4 py-3.5' : 'px-4 py-3.5'
            }`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        </div>
      </div>
    </div>
  );
}

function SaveButton({ status }: { status: 'idle' | 'saving' | 'success' | 'error' }) {
  return (
    <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={status === 'saving'}
        className={`group relative w-full py-4 rounded-xl font-semibold overflow-hidden transition-all ${
          status === 'error'
            ? 'bg-gradient-to-r from-red-500 to-rose-500 hover:shadow-red-500/25'
            : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:shadow-blue-500/25'
        } ${status === 'saving' ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {status === 'saving' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving Changes...
            </>
          ) : status === 'success' ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Changes Saved!
            </>
          ) : status === 'error' ? (
            <>
              <AlertCircle className="w-5 h-5" />
              Error Saving
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </span>
        
        {status === 'idle' && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6 }}
          />
        )}
      </motion.button>
      
      {status === 'success' && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-green-400 text-sm text-center mt-3"
        >
          Settings updated successfully!
        </motion.p>
      )}
    </div>
  );
}

// Helper component for MapPin icon
function MapPin({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}