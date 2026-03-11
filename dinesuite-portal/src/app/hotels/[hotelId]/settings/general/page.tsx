'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Loader2, Save } from 'lucide-react';

export default function GeneralSettingsPage() {
    const params = useParams();
    const hotelId = params.hotelId as string;
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: '', address: '', phone: '', email: '', website: '', dayEndTime: '23:59'
    });

    useEffect(() => {
        fetchWithAuth('/api/hotel/mine').then(async (res) => {
            const hotels = await res.json();
            const current = hotels.find((h: any) => h.id === hotelId);
            if (current) {
                setFormData({
                    name: current.name || '',
                    address: current.address || '',
                    phone: current.phone || '',
                    email: current.email || '',
                    website: current.website || '',
                    dayEndTime: current.dayEndTime || '23:59'
                });
            }
        });
    }, [hotelId]);

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            await fetchWithAuth(`/api/hotel/${hotelId}`, {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            alert("General Settings Saved!");
        } catch (e) { alert("Failed to save"); }
        finally { setLoading(false); }
    }

    return (
        <div className="max-w-3xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold dark:text-white">General Information</h2>
                <p className="text-slate-500">Update your hotel's public profile and contact details.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6 bg-white dark:bg-slate-900 rounded-xl">
                <Input
                    label="Hotel Name"
                    value={formData.name}
                    onChange={(v: string) => setFormData({ ...formData, name: v })}
                    placeholder="e.g. Grand Plaza"
                />

                <Input
                    label="Address"
                    value={formData.address}
                    onChange={(v: string) => setFormData({ ...formData, address: v })}
                    placeholder="Full Street Address"
                />

                <div className="grid grid-cols-2 gap-6">
                    <Input
                        label="Phone Number"
                        value={formData.phone}
                        onChange={(v: string) => setFormData({ ...formData, phone: v })}
                        placeholder="+91..."
                    />
                    <Input
                        label="Email Address"
                        value={formData.email}
                        onChange={(v: string) => setFormData({ ...formData, email: v })}
                        placeholder="admin@hotel.com"
                    />
                </div>

                <Input
                    label="Website / Social Link"
                    value={formData.website}
                    onChange={(v: string) => setFormData({ ...formData, website: v })}
                    placeholder="https://..."
                />

                <div className="border-t border-slate-200 dark:border-slate-700 pt-6 mt-2">
                    <h3 className="text-lg font-bold dark:text-white mb-1">Day End Settings</h3>
                    <p className="text-xs text-slate-500 mb-4">Set the time at which the POS should automatically close the business day and generate the Z-Report. Leave at 23:59 if you close before midnight. Set to 00:00 to disable auto-close entirely.</p>
                    <div className="max-w-xs">
                        <label className="text-xs font-bold text-slate-500 mb-2 block uppercase tracking-wider">Normal Close Time</label>
                        <input
                            type="time"
                            className="input-field w-full py-3"
                            value={formData.dayEndTime || '23:59'}
                            onChange={e => setFormData({ ...formData, dayEndTime: e.target.value })}
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <button type="submit" disabled={loading} className="btn-primary px-8 py-3 flex items-center gap-2 rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-none transition-all hover:scale-105 active:scale-95">
                        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
    );
}

// Simple Input Helper
function Input({ label, value, onChange, placeholder }: any) {
    return (
        <div>
            <label className="text-xs font-bold text-slate-500 mb-2 block uppercase tracking-wider">{label}</label>
            <input
                className="input-field w-full py-3"
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}