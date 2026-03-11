'use client';

import { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, X, Check, Shield, User, KeyRound } from 'lucide-react';
import { PERMISSIONS, PERMISSIONS_BY_CATEGORY, PERMISSION_CATEGORIES, ROLE_DEFAULTS, FEATURE_PERMISSIONS } from '@/lib/permissions';
import { fetchWithAuth } from '@/lib/api';

interface Staff {
    id: string;
    name: string;
    role: string;
    permissions: string[];
    pinCode: string;
}

interface StaffManagerProps {
    hotelId: string;
}

export default function StaffManager({ hotelId }: StaffManagerProps) {
    const [staff, setStaff] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        role: 'CASHIER',
        pinCode: '',
        permissions: [] as string[]
    });

    useEffect(() => {
        if (hotelId) {
            fetchStaff();
        }
    }, [hotelId]);

    async function fetchStaff() {
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/staff`);
            if (!res.ok) throw new Error('Failed to fetch staff.');
            const data = await res.json();
            setStaff(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Permission Toggle Logic
    function togglePermission(perm: string) {
        setFormData(prev => {
            const exists = prev.permissions.includes(perm);
            if (exists) return { ...prev, permissions: prev.permissions.filter(p => p !== perm) };
            return { ...prev, permissions: [...prev.permissions, perm] };
        });
    }

    // Role Change Logic (Auto-fill defaults)
    function handleRoleChange(role: string) {
        setFormData({
            ...formData,
            role,
            permissions: ROLE_DEFAULTS[role] || []
        });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const url = editingId
            ? `/api/admin/hotels/${hotelId}/staff/${editingId}`
            : `/api/admin/hotels/${hotelId}/staff`;

        const method = editingId ? 'PUT' : 'POST';

        const payload = {
            name: formData.name,
            role: formData.role,
            permissions: formData.permissions,
            pinCode: formData.pinCode
        };

        try {
            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsModalOpen(false);
                fetchStaff();
            } else {
                const data = await res.json();
                alert(data.error || "Failed to save staff member.");
            }
        } catch (err) {
            alert("Network Error");
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Remove this staff member?")) return;
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/staff/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                fetchStaff();
            } else {
                const data = await res.json();
                alert(data.error || "Failed to delete staff member.");
            }
        } catch (err) {
            alert("Network Error");
        }
    }

    function openEdit(s: Staff) {
        setEditingId(s.id);
        setFormData({
            name: s.name,
            role: s.role,
            pinCode: '',
            permissions: (s.permissions && s.permissions.length > 0)
                ? s.permissions.filter((p: string) => FEATURE_PERMISSIONS.includes(p))
                : ROLE_DEFAULTS[s.role] || []
        });
        setIsModalOpen(true);
    }

    function openAdd() {
        setEditingId(null);
        setFormData({
            name: '',
            role: 'CASHIER',
            pinCode: '',
            permissions: ROLE_DEFAULTS['CASHIER']
        });
        setIsModalOpen(true);
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Staff Management</h2>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
                >
                    <PlusCircle className="w-5 h-5" />
                    Add Staff
                </button>
            </div>

            {loading && <p className="text-slate-900 dark:text-white">Loading staff...</p>}
            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {staff.map(s => (
                        <div key={s.id} className="bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg relative group hover:border-blue-500/50 transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center font-bold text-lg">
                                        {s.name[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white">{s.name}</h3>
                                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-800 text-slate-500 dark:text-slate-400 rounded uppercase tracking-wide">
                                            {s.role}
                                        </span>
                                    </div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                    <button
                                        onClick={() => openEdit(s)}
                                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                                    >
                                        <Edit className="w-4 h-4 text-blue-400" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(s.id)}
                                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                                    >
                                        <Trash2 className="w-4 h-4 text-red-400" />
                                    </button>
                                </div>
                            </div>

                            <div className="bg-slate-100 dark:bg-slate-800/50 rounded-lg p-3 mb-4 flex items-center gap-3">
                                <KeyRound className="w-4 h-4 text-slate-500" />
                                <span className="font-mono font-bold text-slate-600 dark:text-slate-300 tracking-widest text-sm">
                                    {s.pinCode}
                                </span>
                                <span className="text-xs text-slate-500 ml-auto">POS PIN</span>
                            </div>

                            <div className="flex flex-wrap gap-1 mb-4">
                                {(s.permissions || []).slice(0, 3).map((p: string) => (
                                    <span key={p} className="text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded border border-blue-500/20">
                                        {p.replace(/_/g, ' ').toUpperCase()}
                                    </span>
                                ))}
                                {(s.permissions || []).length > 3 && (
                                    <span className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-500 dark:text-slate-400 rounded">
                                        +{s.permissions.length - 3} more
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={() => openEdit(s)}
                                className="w-full py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
                            >
                                <Edit className="w-3 h-3" /> Configure Access
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-950">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingId ? 'Edit Employee' : 'New Employee'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="staffForm" onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Info */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Employee Name</label>
                                        <input
                                            className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                            placeholder="e.g. Rahul"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase block mb-1">POS PIN Code</label>
                                        <input
                                            className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono tracking-widest"
                                            maxLength={4}
                                            value={formData.pinCode}
                                            onChange={e => setFormData({ ...formData, pinCode: e.target.value })}
                                            required={!editingId}
                                            placeholder="1234"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Role Template</label>
                                    <div className="flex gap-2">
                                        {['MANAGER', 'CASHIER', 'WAITER', 'CHEF'].map(r => (
                                            <button
                                                key={r}
                                                type="button"
                                                onClick={() => handleRoleChange(r)}
                                                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${formData.role === r
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                                        : 'bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                                                    }`}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* PERMISSION GRID */}
                                <div className="bg-slate-100 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-300 dark:border-slate-700">
                                    <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-purple-500" /> Extra Features (Optional)
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                                        All staff can perform basic billing operations. Enable extra features below.
                                    </p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {Object.entries(PERMISSIONS_BY_CATEGORY).map(([categoryName, perms]) => (
                                            <div key={categoryName} className="bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                                                <h4 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-3">{categoryName}</h4>
                                                <div className="space-y-2">
                                                    {perms.map(perm => {
                                                        const permInfo = PERMISSION_CATEGORIES[perm as keyof typeof PERMISSION_CATEGORIES];
                                                        if (!permInfo) return null;
                                                        const isChecked = formData.permissions.includes(perm);

                                                        return (
                                                            <label key={perm} className="flex items-start gap-3 cursor-pointer hover:bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg transition -ml-2">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isChecked}
                                                                    onChange={(e) => togglePermission(perm)}
                                                                    className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500"
                                                                />
                                                                <div>
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span className="text-lg">{permInfo.icon}</span>
                                                                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{permInfo.label}</span>
                                                                    </div>
                                                                    <p className="text-xs text-slate-500 ml-7">{permInfo.description}</p>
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

                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-950 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="staffForm"
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 shadow-lg"
                            >
                                {editingId ? 'Update' : 'Create'} Employee
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
