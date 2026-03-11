'use client';

import { useState, useEffect } from 'react';
import { Building2, PlusCircle, ChevronRight } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import Link from 'next/link';

interface Hotel {
    id: string;
    name: string;
    address: string;
    isLicenseActive: boolean;
    owners: { user: { fullName: string } }[];
}

export default function AdminHotelsPage() {
    const [hotels, setHotels] = useState<Hotel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchHotels = async () => {
            try {
                const res = await fetchWithAuth('/api/admin/hotels');

                if (!res.ok) {
                    throw new Error('Failed to fetch hotels.');
                }

                const data = await res.json();
                setHotels(data);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchHotels();
    }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                    <Building2 className="w-8 h-8" />
                    Hotels & Licenses
                </h1>
                <Link href="/admin/hotels/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                    <PlusCircle className="w-5 h-5" />
                    Add New Hotel
                </Link>
            </div>

            {loading && <p className="text-slate-900 dark:text-white">Loading hotels...</p>}
            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && (
                <div className="bg-white dark:bg-slate-900 shadow-lg rounded-xl border border-slate-200 dark:border-slate-800">
                    <ul role="list" className="divide-y divide-slate-800">
                        {hotels.map((hotel) => (
                            <li key={hotel.id}>
                                <Link href={`/admin/hotels/${hotel.id}`} className="flex items-center justify-between p-6 hover:bg-slate-100 dark:bg-slate-800/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-3 h-3 rounded-full ${hotel.isLicenseActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                        <div>
                                            <p className="text-lg font-semibold text-slate-900 dark:text-white">{hotel.name}</p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">{hotel.address}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="text-sm text-slate-600 dark:text-slate-300">
                                            Owner: {hotel.owners.map(o => o.user.fullName).join(', ') || 'N/A'}
                                        </p>
                                        <ChevronRight className="w-5 h-5 text-slate-500" />
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
