'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Plus, Loader2, Percent, ReceiptIndianRupee, Building, Sparkles, X, Check, Calculator, Settings, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TaxGroup {
  id: string;
  hotelId: string;
  name: string;
  taxType: 'GST' | 'VAT' | 'NONE';
  totalRate: number;
  cgstRate?: number;
  sgstRate?: number;
  vatRate?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function TaxesPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [taxes, setTaxes] = useState<TaxGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'GST' | 'VAT'>('GST');
  
  const [gstConfig, setGstConfig] = useState({
    cgstRate: '0',
    sgstRate: '0',
  });

  const [vatConfig, setVatConfig] = useState({
    vatRate: '0',
  });

  useEffect(() => {
    if (hotelId) loadTaxes();
  }, [hotelId]);

  async function loadTaxes() {
    setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes`);
      if (res.ok) {
        const data = await res.json();
        setTaxes(data);
        
        // Set form values from active taxes
        const activeGst = data.find((t: TaxGroup) => t.taxType === 'GST' && t.isActive);
        const activeVat = data.find((t: TaxGroup) => t.taxType === 'VAT' && t.isActive);
        
        if (activeGst) {
          setGstConfig({
            cgstRate: activeGst.cgstRate?.toString() || '0',
            sgstRate: activeGst.sgstRate?.toString() || '0',
          });
        } else {
          setGstConfig({ cgstRate: '0', sgstRate: '0' });
        }
        
        if (activeVat) {
          setVatConfig({
            vatRate: activeVat.vatRate?.toString() || '0',
          });
        } else {
          setVatConfig({ vatRate: '0' });
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveGST(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const activeGst = taxes.find(t => t.taxType === 'GST' && t.isActive);
      const payload = {
        name: 'GST',
        cgstRate: parseFloat(gstConfig.cgstRate),
        sgstRate: parseFloat(gstConfig.sgstRate),
      };

      let res;
      if (activeGst) {
        // Update existing active GST
        res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes/${activeGst.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        // Create new GST
        res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes`, {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            taxType: 'GST',
          }),
        });
      }

      if (res.ok) {
        await loadTaxes();
        alert('GST configuration saved successfully!');
      } else {
        throw new Error('Failed to save');
      }
    } catch (error) {
      console.error('Failed to save GST config:', error);
      alert('Failed to save GST configuration');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveVAT(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const activeVat = taxes.find(t => t.taxType === 'VAT' && t.isActive);
      const payload = {
        name: 'VAT',
        vatRate: parseFloat(vatConfig.vatRate),
      };

      let res;
      if (activeVat) {
        // Update existing active VAT
        res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes/${activeVat.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        // Create new VAT
        res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes`, {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            taxType: 'VAT',
          }),
        });
      }

      if (res.ok) {
        await loadTaxes();
        alert('VAT configuration saved successfully!');
      } else {
        throw new Error('Failed to save');
      }
    } catch (error) {
      console.error('Failed to save VAT config:', error);
      alert('Failed to save VAT configuration');
    } finally {
      setSaving(false);
    }
  }

  function calculateGSTSplit() {
    const cgst = parseFloat(gstConfig.cgstRate) || 0;
    const sgst = parseFloat(gstConfig.sgstRate) || 0;
    return {
      total: cgst + sgst,
      cgst,
      sgst
    };
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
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

  const activeGst = taxes.find(t => t.taxType === 'GST' && t.isActive);
  const activeVat = taxes.find(t => t.taxType === 'VAT' && t.isActive);

  return (
    <div className="h-full p-8 relative">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />
        <motion.div
          animate={{ y: [0, -40, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-20 left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Tax Configuration
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Configure GST and VAT rates for your hotel</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
              <span className="text-slate-500 dark:text-slate-400 mr-2">GST Rate:</span>
              <span className="text-white font-bold">
                {activeGst ? `${activeGst.totalRate}%` : '0%'}
              </span>
            </div>
            <div className="bg-slate-100 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
              <span className="text-slate-500 dark:text-slate-400 mr-2">VAT Rate:</span>
              <span className="text-white font-bold">
                {activeVat ? `${activeVat.totalRate}%` : '0%'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: CONFIGURATION FORM */}
          <div className="lg:col-span-1">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
              <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800/50">
                  <div className="flex items-center gap-3">
                    <Settings className="w-6 h-6 text-blue-400" />
                    <h3 className="font-bold text-white text-lg">Configure Tax Rates</h3>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex border-b border-slate-200 dark:border-slate-800/50">
                  <button
                    onClick={() => setActiveTab('GST')}
                    className={`flex-1 py-4 text-center transition-all ${
                      activeTab === 'GST'
                        ? 'border-b-2 border-blue-500 text-blue-400 font-medium'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 justify-center">
                      <Building className="w-4 h-4" />
                      GST
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('VAT')}
                    className={`flex-1 py-4 text-center transition-all ${
                      activeTab === 'VAT'
                        ? 'border-b-2 border-emerald-500 text-emerald-400 font-medium'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 justify-center">
                      <ReceiptIndianRupee className="w-4 h-4" />
                      VAT
                    </div>
                  </button>
                </div>

                {/* GST Configuration Form */}
                <AnimatePresence mode="wait">
                  {activeTab === 'GST' ? (
                    <motion.form 
                      key="gst-form"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      onSubmit={handleSaveGST}
                      className="p-6"
                    >
                      <div className="space-y-6">
                        <div>
                          <label className="block text-white mb-2 text-sm font-medium">
                            CGST Rate (%)
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="50"
                            className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition-colors"
                            value={gstConfig.cgstRate}
                            onChange={e => setGstConfig({ ...gstConfig, cgstRate: e.target.value })}
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-white mb-2 text-sm font-medium">
                            SGST Rate (%)
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="50"
                            className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500 transition-colors"
                            value={gstConfig.sgstRate}
                            onChange={e => setGstConfig({ ...gstConfig, sgstRate: e.target.value })}
                            required
                          />
                        </div>

                        {/* GST Split Preview */}
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white dark:bg-slate-900/30 rounded-lg p-4 border border-slate-200 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <Calculator className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-slate-500 dark:text-slate-400">GST Split Preview</span>
                          </div>
                          <div className="flex gap-4">
                            <div className="flex-1 text-center">
                              <div className="text-2xl font-bold text-blue-400">
                                {(parseFloat(gstConfig.cgstRate) || 0).toFixed(2)}%
                              </div>
                              <div className="text-xs text-slate-500 mt-1">CGST</div>
                            </div>
                            <div className="w-px bg-slate-800" />
                            <div className="flex-1 text-center">
                              <div className="text-2xl font-bold text-purple-400">
                                {(parseFloat(gstConfig.sgstRate) || 0).toFixed(2)}%
                              </div>
                              <div className="text-xs text-slate-500 mt-1">SGST</div>
                            </div>
                          </div>
                          <div className="mt-4 text-center">
                            <div className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                              Total GST: {calculateGSTSplit().total.toFixed(2)}%
                            </div>
                            <div className="text-xs text-slate-500 mt-1">IGST: {calculateGSTSplit().total.toFixed(2)}% (for interstate)</div>
                          </div>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={saving}
                          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {saving ? (
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Saving...</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              <Save className="w-5 h-5" />
                              Save GST Configuration
                            </div>
                          )}
                        </motion.button>
                      </div>
                    </motion.form>
                  ) : (
                    /* VAT Configuration Form */
                    <motion.form 
                      key="vat-form"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      onSubmit={handleSaveVAT}
                      className="p-6"
                    >
                      <div className="space-y-6">
                        <div>
                          <label className="block text-white mb-2 text-sm font-medium">
                            VAT Rate (%)
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="100"
                            className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-white outline-none focus:border-emerald-500 transition-colors"
                            value={vatConfig.vatRate}
                            onChange={e => setVatConfig({ ...vatConfig, vatRate: e.target.value })}
                            required
                          />
                        </div>

                        {/* VAT Preview */}
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white dark:bg-slate-900/30 rounded-lg p-4 border border-slate-200 dark:border-slate-800 text-center"
                        >
                          <div className="flex items-center gap-2 justify-center mb-3">
                            <ReceiptIndianRupee className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm text-slate-500 dark:text-slate-400">VAT Rate Preview</span>
                          </div>
                          <div className="text-4xl font-bold text-emerald-400">
                            {(parseFloat(vatConfig.vatRate) || 0).toFixed(2)}%
                          </div>
                          <div className="text-xs text-slate-500 mt-2">Single tax rate applied to liquor products</div>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={saving}
                          className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {saving ? (
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Saving...</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              <Save className="w-5 h-5" />
                              Save VAT Configuration
                            </div>
                          )}
                        </motion.button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT: CURRENT CONFIGURATION */}
          <div className="lg:col-span-2">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
              <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800/50">
                  <h3 className="font-bold text-white text-lg">Current Tax Configuration</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Active GST and VAT rates for your hotel</p>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* GST Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -5 }}
                      className="relative group/card"
                    >
                      <div className="absolute -inset-0.5 rounded-xl blur opacity-0 group-hover/card:opacity-30 transition duration-300 bg-gradient-to-r from-blue-500 to-purple-500" />
                      
                      <div className="relative bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 p-6 group-hover/card:border-slate-300 dark:border-slate-700 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
                                <Building className="w-4 h-4" />
                              </div>
                              <span className="text-xs font-bold px-2 py-1 rounded bg-blue-500/20 text-blue-400">
                                GST
                              </span>
                            </div>
                            <h4 className="font-bold text-xl text-white mb-1">Goods & Services Tax</h4>
                            <p className="text-slate-500 dark:text-slate-400 text-sm">For food and non-liquor items</p>
                          </div>
                        </div>

                        {activeGst ? (
                          <>
                            <div className="mb-4">
                              <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                {activeGst.totalRate}%
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="flex h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="bg-blue-500 h-full" 
                                  style={{ width: '50%' }}
                                />
                                <div 
                                  className="bg-purple-500 h-full" 
                                  style={{ width: '50%' }}
                                />
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-blue-400">
                                    {activeGst.cgstRate?.toFixed(2) || (activeGst.totalRate / 2).toFixed(2)}%
                                  </div>
                                  <div className="text-xs text-slate-500">CGST</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-lg font-bold text-purple-400">
                                    {activeGst.sgstRate?.toFixed(2) || (activeGst.totalRate / 2).toFixed(2)}%
                                  </div>
                                  <div className="text-xs text-slate-500">SGST</div>
                                </div>
                              </div>

                              <div className="text-xs text-slate-500 text-center">
                                IGST: {activeGst.totalRate}% (for interstate)
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="py-8 text-center">
                            <div className="text-slate-500">GST not configured</div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Click on GST tab to configure</p>
                          </div>
                        )}

                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800/50">
                          <div className="text-xs text-slate-500">
                            {activeGst ? `Updated ${new Date(activeGst.updatedAt).toLocaleDateString()}` : 'Not configured'}
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* VAT Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      whileHover={{ y: -5 }}
                      className="relative group/card"
                    >
                      <div className="absolute -inset-0.5 rounded-xl blur opacity-0 group-hover/card:opacity-30 transition duration-300 bg-gradient-to-r from-emerald-500 to-cyan-500" />
                      
                      <div className="relative bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 p-6 group-hover/card:border-slate-300 dark:border-slate-700 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-400">
                                <ReceiptIndianRupee className="w-4 h-4" />
                              </div>
                              <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-500/20 text-emerald-400">
                                VAT
                              </span>
                            </div>
                            <h4 className="font-bold text-xl text-white mb-1">Value Added Tax</h4>
                            <p className="text-slate-500 dark:text-slate-400 text-sm">For liquor products</p>
                          </div>
                        </div>

                        {activeVat ? (
                          <>
                            <div className="mb-4">
                              <div className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                                {activeVat.totalRate}%
                              </div>
                            </div>

                            <div className="text-center py-4">
                              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                <ReceiptIndianRupee className="w-4 h-4 text-emerald-400" />
                                <span className="text-emerald-400 font-bold">
                                  Single Tax Rate: {activeVat.vatRate || activeVat.totalRate}%
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-4">
                                Applied to all liquor products in your menu
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="py-8 text-center">
                            <div className="text-slate-500">VAT not configured</div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Click on VAT tab to configure</p>
                          </div>
                        )}

                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800/50">
                          <div className="text-xs text-slate-500">
                            {activeVat ? `Updated ${new Date(activeVat.updatedAt).toLocaleDateString()}` : 'Not configured'}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Box */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 relative group"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
              <div className="relative bg-white dark:bg-slate-900/30 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg">
                    <Calculator className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white mb-2">How Tax Configuration Works</h4>
                    <div className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <p>
                          <span className="font-medium text-slate-900 dark:text-white">GST</span>: Applies to food and non-liquor items. Configure CGST and SGST rates separately. Both GST and VAT can exist simultaneously.
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                        <p>
                          <span className="font-medium text-slate-900 dark:text-white">VAT</span>: Applies to liquor products. Single rate configuration. Both GST and VAT can exist simultaneously.
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-1.5 flex-shrink-0" />
                        <p>
                          These rates will be used for billing in all areas of your hotel unless overridden in specific area configurations.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}