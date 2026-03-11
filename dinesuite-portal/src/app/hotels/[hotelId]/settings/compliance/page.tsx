'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Loader2, Save, ShieldCheck, FileText } from 'lucide-react';

export default function CompliancePage() {
  const params = useParams();
  const hotelId = params.hotelId as string;
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    gstNumber: '', fssaiNumber: '', printHeader: '', printFooter: ''
  });

  useEffect(() => {
    fetchWithAuth('/api/hotel/mine').then(async (res) => {
        const hotels = await res.json();
        const current = hotels.find((h: any) => h.id === hotelId);
        if(current) setFormData(current);
    });
  }, [hotelId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
        await fetchWithAuth(`/api/hotel/${hotelId}`, { method: 'PUT', body: JSON.stringify(formData) });
        alert("Compliance Settings Saved!");
    } catch(e) { alert("Failed to save"); }
    finally { setLoading(false); }
  }

  return (
    <div>
        <div className="mb-6">
            <h2 className="text-2xl font-bold dark:text-white">Compliance & Receipts</h2>
            <p className="text-slate-500">Manage legal IDs and receipt text.</p>
        </div>
        
        <form onSubmit={handleSave} className="max-w-2xl space-y-8">
            <div className="bg-slate-50 dark:bg-slate-100 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <ShieldCheck className="w-5 h-5 text-blue-500"/> Legal Information
                </h3>
                <div className="grid grid-cols-2 gap-6">
                    <Input label="GST Number" value={formData.gstNumber} onChange={(v: string) => setFormData({...formData, gstNumber: v})} />
                    <Input label="FSSAI License" value={formData.fssaiNumber} onChange={(v: string) => setFormData({...formData, fssaiNumber: v})} />
                </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-100 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <FileText className="w-5 h-5 text-blue-500"/> Receipt Text
                </h3>
                <div className="space-y-4">
                    <Input label="Header Message" value={formData.printHeader} onChange={(v: string) => setFormData({...formData, printHeader: v})} />
                    <Input label="Footer Message" value={formData.printFooter} onChange={(v: string) => setFormData({...formData, printFooter: v})} />
                </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary px-8 py-3 flex items-center gap-2">
                {loading ? <Loader2 className="animate-spin w-4 h-4"/> : <Save className="w-4 h-4"/>} Save Settings
            </button>
        </form>
    </div>
  );
}

function Input({ label, value, onChange }: any) {
    return (
      <div>
        <label className="text-xs font-bold text-slate-500 mb-1.5 block uppercase tracking-wider">{label}</label>
        <input className="input-field w-full" value={value || ''} onChange={e => onChange(e.target.value)} />
      </div>
    );
}