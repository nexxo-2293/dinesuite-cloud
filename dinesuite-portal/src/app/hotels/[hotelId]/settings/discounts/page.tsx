'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Tag, Plus, Trash2, Percent, IndianRupee, Loader2 } from 'lucide-react';

export default function DiscountPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;
  
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [newRule, setNewRule] = useState({
    name: '',
    code: '',
    type: 'PERCENTAGE', // PERCENTAGE or FLAT
    value: '',
    minOrderValue: '',
    maxDiscount: ''
  });

  useEffect(() => { loadDiscounts(); }, [hotelId]);

  async function loadDiscounts() {
    const res = await fetchWithAuth(`/api/discount/${hotelId}`);
    if (res.ok) setDiscounts(await res.json());
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetchWithAuth(`/api/discount/${hotelId}`, {
      method: 'POST',
      body: JSON.stringify({ ...newRule, applyTo: 'WHOLE_BILL' }) // Simplified for now
    });
    loadDiscounts();
    setShowForm(false);
    setNewRule({ name: '', code: '', type: 'PERCENTAGE', value: '', minOrderValue: '', maxDiscount: '' });
  }

  async function handleDelete(id: string) {
    if(!confirm("Delete this discount?")) return;
    await fetchWithAuth(`/api/discount/${hotelId}/${id}`, { method: 'DELETE' });
    loadDiscounts();
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Discount Rules</h1>
          <p className="text-slate-500">Manage coupons, happy hours, and staff offers.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-black text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800">
          <Plus className="w-4 h-4" /> Add Discount
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 mb-8 grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Rule Name</label>
                <input className="input-field w-full" placeholder="e.g. Summer Sale" value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} required />
            </div>
            <div className="col-span-2 md:col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Promo Code (Optional)</label>
                <input className="input-field w-full uppercase font-mono" placeholder="SUMMER10" value={newRule.code} onChange={e => setNewRule({...newRule, code: e.target.value})} />
            </div>
            
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Discount Type</label>
                <div className="flex bg-white rounded-lg border p-1">
                    {['PERCENTAGE', 'FLAT'].map(t => (
                        <button key={t} type="button" onClick={() => setNewRule({...newRule, type: t})} className={`flex-1 text-xs font-bold py-2 rounded ${newRule.type === t ? 'bg-black text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                            {t === 'PERCENTAGE' ? '% Percent' : '₹ Flat Amount'}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Value</label>
                <input type="number" className="input-field w-full" placeholder={newRule.type === 'PERCENTAGE' ? "10" : "500"} value={newRule.value} onChange={e => setNewRule({...newRule, value: e.target.value})} required />
            </div>

            <button type="submit" className="col-span-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 mt-2">Save Rule</button>
        </form>
      )}

      {/* DISCOUNT LIST */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {discounts.map(d => (
            <div key={d.id} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleDelete(d.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4"/></button>
                </div>
                
                <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${d.type === 'PERCENTAGE' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'}`}>
                        {d.type === 'PERCENTAGE' ? <Percent className="w-5 h-5"/> : <IndianRupee className="w-5 h-5"/>}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{d.name}</h3>
                        {d.code && <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono font-bold tracking-widest">{d.code}</span>}
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end">
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Discount</p>
                        <p className="text-2xl font-black text-slate-800 dark:text-slate-200">
                            {d.type === 'PERCENTAGE' ? `${d.value}%` : `₹${d.value}`}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Min Order: ₹{d.minOrderValue}</p>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}