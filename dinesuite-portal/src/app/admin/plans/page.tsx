'use client';
import { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { Plus, Trash2, IndianRupee, Clock } from 'lucide-react';

export default function AdminPlans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [newPlan, setNewPlan] = useState({ name: '', price: '', duration: '365', description: '' });

  useEffect(() => { loadPlans(); }, []);

  async function loadPlans() {
    const res = await fetchWithAuth('/api/admin/plans');
    if(res.ok) setPlans(await res.json());
  }

  async function createPlan(e: React.FormEvent) {
    e.preventDefault();
    await fetchWithAuth('/api/admin/plan', {
      method: 'POST',
      body: JSON.stringify(newPlan)
    });
    loadPlans();
    setNewPlan({ name: '', price: '', duration: '365', description: '' });
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Subscription Plans</h1>
      
      {/* IMPROVED FORM LAYOUT */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 mb-8">
        <h3 className="font-bold mb-4 text-sm uppercase text-slate-500">Create New Plan</h3>
        <form onSubmit={createPlan} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Plan Name</label>
            <input className="input-field w-full" value={newPlan.name} onChange={e=>setNewPlan({...newPlan, name: e.target.value})} placeholder="e.g. Gold Tier" required/>
          </div>
          
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Price (INR)</label>
            <input className="input-field w-full" type="number" value={newPlan.price} onChange={e=>setNewPlan({...newPlan, price: e.target.value})} placeholder="4999" required/>
          </div>
          
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Duration (Days)</label>
            <input className="input-field w-full" type="number" value={newPlan.duration} onChange={e=>setNewPlan({...newPlan, duration: e.target.value})} placeholder="365" required/>
          </div>
          
          <div className="md:col-span-1">
            <button className="btn-primary w-full h-[42px] flex justify-center items-center gap-2">
                <Plus className="w-4 h-4" /> Create Plan
            </button>
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-bold text-slate-500 mb-1 block">Description</label>
            <input className="input-field w-full" value={newPlan.description} onChange={e=>setNewPlan({...newPlan, description: e.target.value})} placeholder="Short description for the customer..." />
          </div>
          
        </form>
      </div>

      {/* IMPROVED LIST CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div key={plan.id} className="relative p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg dark:text-white">{plan.name}</h3>
                <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-bold">Active</span>
            </div>
            
            <div className="flex items-baseline gap-1 mb-4">
                <IndianRupee className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <span className="text-3xl font-bold text-slate-900 dark:text-white">{plan.price}</span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                <Clock className="w-4 h-4" />
                <span>Valid for <b>{plan.duration}</b> days</span>
            </div>
            
            <p className="text-sm text-slate-500 dark:text-slate-400 border-t pt-4 border-slate-100 dark:border-slate-800">
                {plan.description || "No description provided."}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}