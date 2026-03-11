'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { PERMISSIONS, PERMISSIONS_BY_CATEGORY, PERMISSION_CATEGORIES, ROLE_DEFAULTS, FEATURE_PERMISSIONS } from '@/lib/permissions';
import { User, Shield, Trash2, Edit2, Plus, X, KeyRound } from 'lucide-react';

export default function StaffPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    hotelId: hotelId,
    name: '',
    role: 'CASHIER',
    pinCode: '',
    permissions: [] as string[]
  });

  useEffect(() => { loadStaff(); }, [hotelId]);

  async function loadStaff() {
    const res = await fetchWithAuth(`/api/hotel/staff/${hotelId}`);
    if (res.ok) setStaffList(await res.json());
    setLoading(false);
  }

  function togglePermission(perm: string) {
    setFormData(prev => {
      const exists = prev.permissions.includes(perm);
      if (exists) return { ...prev, permissions: prev.permissions.filter(p => p !== perm) };
      return { ...prev, permissions: [...prev.permissions, perm] };
    });
  }

  function hasPermission(perm: string): boolean {
    return formData.permissions.includes(perm);
  }

  function handleRoleChange(role: string) {
    setFormData({
      ...formData,
      role,
      permissions: ROLE_DEFAULTS[role] || []
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const url = editingId ? `/api/hotel/staff/${editingId}` : `/api/hotel/staff`;
    const method = editingId ? 'PUT' : 'POST';

    const payload: any = {
      name: formData.name,
      role: formData.role,
      permissions: formData.permissions
    };

    if (!editingId) {
      payload.hotelId = formData.hotelId;
      payload.pinCode = formData.pinCode;
    }

    if (editingId && formData.pinCode.trim() !== '') {
      payload.pinCode = formData.pinCode;
    }

    try {
      const res = await fetchWithAuth(url, { method, body: JSON.stringify(payload) });
      if(res.ok) {
          setIsModalOpen(false);
          loadStaff();
      } else {
          alert("Failed to save staff member.");
      }
    } catch(err) { alert("Network Error"); }
  }

  async function handleDelete(id: string) {
      if(!confirm("Remove this staff member?")) return;
      await fetchWithAuth(`/api/hotel/staff/${id}`, { method: 'DELETE' });
      loadStaff();
  }

  function openEdit(staff: any) {
    setEditingId(staff.id);
    setFormData({
      hotelId: hotelId,
      name: staff.name,
      role: staff.role,
      pinCode: '',
      permissions: (staff.permissions && staff.permissions.length > 0)
        ? staff.permissions.filter((p: string) => FEATURE_PERMISSIONS.includes(p))
        : ROLE_DEFAULTS[staff.role] || []
    });
    setIsModalOpen(true);
  }

  function openAdd() {
    setEditingId(null);
    setFormData({
        hotelId: hotelId,
        name: '',
        role: 'CASHIER',
        pinCode: '',
        permissions: ROLE_DEFAULTS['CASHIER']
    });
    setIsModalOpen(true);
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Staff & Permissions</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage POS users and access levels.</p>
        </div>
        <button onClick={openAdd} className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition">
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* STAFF GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffList.map(staff => (
          <div key={staff.id} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative group hover:border-blue-300 transition-all">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-full flex items-center justify-center font-bold text-xl uppercase">
                        {staff.name[0]}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg dark:text-white">{staff.name}</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded uppercase tracking-wide">{staff.role}</span>
                    </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleDelete(staff.id)} className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"><Trash2 className="w-4 h-4" /></button>
                </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 mb-4 flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300 tracking-widest text-lg">
                    {staff.pinCode}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-auto">POS PIN</span>
            </div>

            <button onClick={() => openEdit(staff)} className="w-full py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition">
                <Edit2 className="w-3 h-3"/> Configure Access
            </button>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950">
              <h2 className="font-bold text-xl dark:text-white">{editingId ? 'Edit Employee' : 'New Employee'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-700 transition"><X className="w-5 h-5"/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <form id="staffForm" onSubmit={handleSubmit} className="space-y-6">

                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">Employee Name</label>
                    <input className="input-field w-full p-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 dark:text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="e.g. Rahul" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">POS PIN Code</label>
                    <input className="input-field w-full font-mono tracking-widest p-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 dark:text-white" maxLength={4} value={formData.pinCode} onChange={e => setFormData({...formData, pinCode: e.target.value})} required placeholder="1234" />
                  </div>
                </div>

                {/* Role Template */}
                <div>
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase block mb-2">Role Template</label>
                    <div className="flex gap-2">
                        {['MANAGER', 'CASHIER', 'WAITER', 'CHEF'].map(r => (
                            <button
                                key={r}
                                type="button"
                                onClick={() => handleRoleChange(r)}
                                className={`flex-1 py-2.5 text-xs font-bold rounded-lg border transition-all ${
                                    formData.role === r
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                    : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                </div>

                {/* FEATURE PERMISSIONS - Only controllable features */}
                <div className="bg-slate-50 dark:bg-slate-100 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-purple-500"/> Extra Features (Optional)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                    All staff can perform basic billing (view tables, create orders, settle payments). Enable extra features below.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(PERMISSIONS_BY_CATEGORY).map(([categoryName, perms]) => (
                      <div key={categoryName} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">{categoryName}</h4>
                        <div className="space-y-2">
                          {perms.map(perm => {
                            const permInfo = PERMISSION_CATEGORIES[perm as keyof typeof PERMISSION_CATEGORIES];
                            if (!permInfo) return null;
                            
                            return (
                              <label key={perm} className="flex items-start gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg transition -ml-2">
                                <input
                                  type="checkbox"
                                  checked={hasPermission(perm)}
                                  onChange={() => togglePermission(perm)}
                                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-lg">{permInfo.icon}</span>
                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{permInfo.label}</span>
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 ml-7">{permInfo.description}</p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </form>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-200 dark:hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-sm transition">Cancel</button>
              <button type="submit" form="staffForm" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-none transition">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
