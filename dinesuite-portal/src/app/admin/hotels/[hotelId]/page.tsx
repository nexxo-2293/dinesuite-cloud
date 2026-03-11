'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Building2, Users, Utensils } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import StaffManager from './StaffManager';
import MenuManager from './MenuManager';

interface Hotel {
    id: string;
    name: string;
    address: string;
    // ... other hotel fields
}

export default function HotelDetailPage() {
    const params = useParams();
    const hotelId = params.hotelId as string;

    const [hotel, setHotel] = useState<Hotel | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('staff');

    useEffect(() => {
        if (!hotelId) return;

        const fetchHotel = async () => {
            try {
                const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}`);
                if (!res.ok) throw new Error('Failed to fetch hotel details.');
                const data = await res.json();
                setHotel(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchHotel();
    }, [hotelId]);

    if (loading) return <p className="text-slate-900 dark:text-white">Loading hotel details...</p>;
    if (error) return <p className="text-red-500">{error}</p>;
    if (!hotel) return <p className="text-slate-900 dark:text-white">Hotel not found.</p>;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Building2 className="w-8 h-8" />
                    {hotel.name}
                </h1>
                <p className="text-slate-500 dark:text-slate-400">{hotel.address}</p>
            </div>

            <div className="flex border-b border-slate-200 dark:border-slate-800 mb-6">
                <TabButton icon={Users} label="Staff" isActive={activeTab === 'staff'} onClick={() => setActiveTab('staff')} />
                <TabButton icon={Utensils} label="Menu" isActive={activeTab === 'menu'} onClick={() => setActiveTab('menu')} />
            </div>

            <div>
                {activeTab === 'staff' && <StaffManager hotelId={hotelId} />}
                {activeTab === 'menu' && <MenuManager hotelId={hotelId} />}
            </div>
        </div>
    );
}

function TabButton({ icon: Icon, label, isActive, onClick }: any) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive 
                ? 'border-blue-500 text-blue-500' 
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'
            }`}
        >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
        </button>
    )
}
