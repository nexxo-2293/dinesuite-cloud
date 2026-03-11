'use client';

import { useState, useEffect } from 'react';
import {
    Smartphone,
    Search,
    Loader2,
    Signal,
    SignalHigh,
    WifiOff,
    Building2,
    Clock
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import { motion } from 'framer-motion';

interface Device {
    id: string;
    hotelId: string;
    deviceCode: string;
    deviceType: string;
    deviceFingerprint: string;
    lastSeenAt: string;
    isActive: boolean;
    hotel: {
        name: string;
        hotelIdCode: string;
    };
}

export default function AdminDevicesPage() {
    const [devices, setDevices] = useState<Device[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadDevices();
        // Refresh every 30 seconds
        const interval = setInterval(loadDevices, 30000);
        return () => clearInterval(interval);
    }, []);

    async function loadDevices() {
        try {
            const res = await fetchWithAuth('/api/admin/devices');
            if (res.ok) {
                const data = await res.json();
                setDevices(data);
            }
        } catch (error) {
            console.error('Failed to load devices');
        } finally {
            setLoading(false);
        }
    }

    // Calculate status based on last seen time (30 mins = 1800000 ms)
    const getDeviceStatus = (lastSeenAt: string) => {
        if (!lastSeenAt) return 'OFFLINE';
        const lastSeen = new Date(lastSeenAt).getTime();
        const now = new Date().getTime();
        if (now - lastSeen <= 1800000) return 'ONLINE';
        if (now - lastSeen <= 3600000) return 'AWAY'; // 1 hour
        return 'OFFLINE';
    };

    const filteredDevices = devices.filter(d =>
        d.hotel.name.toLowerCase().includes(search.toLowerCase()) ||
        d.deviceCode.toLowerCase().includes(search.toLowerCase()) ||
        d.deviceFingerprint.toLowerCase().includes(search.toLowerCase())
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants: any = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-6 lg:space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white flex items-center gap-3">
                        <Smartphone className="w-8 h-8 text-blue-500" />
                        Active POS Devices
                    </h1>
                    <p className="text-sm lg:text-base text-slate-500 dark:text-slate-400 mt-1">
                        Monitor heartbeat signals from all active terminals
                    </p>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search devices or hotels..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full md:w-80 bg-slate-900 border border-slate-300 dark:border-slate-700 text-white pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Device</th>
                                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Hotel</th>
                                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Last Ping</th>
                                </tr>
                            </thead>
                            <motion.tbody
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                className="divide-y divide-slate-800/50"
                            >
                                {filteredDevices.map(device => {
                                    const status = getDeviceStatus(device.lastSeenAt);
                                    return (
                                        <motion.tr
                                            key={device.id}
                                            variants={itemVariants}
                                            className="hover:bg-slate-50 dark:bg-slate-800/30 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-slate-900 dark:text-white">{device.deviceCode}</span>
                                                    <span className="text-xs text-slate-500 font-mono mt-0.5" title="Fingerprint">{device.deviceFingerprint}</span>
                                                </div>
                                            </td>

                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium text-slate-200">{device.hotel.name}</span>
                                                        <span className="text-xs text-slate-500">{device.hotel.hotelIdCode}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="p-4">
                                                {status === 'ONLINE' && (
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold">
                                                        <SignalHigh className="w-3.5 h-3.5" /> Online
                                                    </div>
                                                )}
                                                {status === 'AWAY' && (
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-semibold">
                                                        <Signal className="w-3.5 h-3.5" /> Away
                                                    </div>
                                                )}
                                                {status === 'OFFLINE' && (
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-500/10 border border-slate-500/20 text-slate-500 dark:text-slate-400 text-xs font-semibold">
                                                        <WifiOff className="w-3.5 h-3.5" /> Offline
                                                    </div>
                                                )}
                                            </td>

                                            <td className="p-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                                    <Clock className="w-4 h-4" />
                                                    {device.lastSeenAt
                                                        ? new Date(device.lastSeenAt).toLocaleString('en-IN', {
                                                            month: 'short', day: 'numeric',
                                                            hour: '2-digit', minute: '2-digit'
                                                        })
                                                        : 'Never'
                                                    }
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                })}

                                {filteredDevices.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-500">
                                            No devices match your search.
                                        </td>
                                    </tr>
                                )}
                            </motion.tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
