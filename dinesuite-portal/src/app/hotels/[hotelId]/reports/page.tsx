'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Receipt, FileText, Download, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

interface DayEndReport {
    id: string;
    date: string;
    pdfUrl: string | null;
    excelUrl: string | null;
    createdAt: string;
}

export default function DayEndReportsPage() {
    const params = useParams();
    const hotelId = params.hotelId as string;

    const [reports, setReports] = useState<DayEndReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchReports();
    }, [hotelId]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/day-end-reports?hotelId=${hotelId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!res.ok) throw new Error('Failed to fetch reports');
            const data = await res.json();
            setReports(data.reports || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Day End Reports
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">View and download your daily Z-Reports securely from the cloud.</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
                </div>
            ) : error ? (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                    {error}
                </div>
            ) : reports.length === 0 ? (
                <div className="text-center p-12 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <Receipt className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No Reports Found</h3>
                    <p className="text-slate-500 dark:text-slate-400">Day End reports will appear here after they are generated and synced from the POS.</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-100 dark:bg-slate-800/50 border-b border-slate-300 dark:border-slate-700">
                                <th className="p-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">Business Date</th>
                                <th className="p-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">Generated On</th>
                                <th className="p-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">Downloads</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.map((report, idx) => {
                                const bDate = new Date(report.date).toLocaleDateString('en-IN', {
                                    weekday: 'short',
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                });
                                const generatedAt = new Date(report.createdAt).toLocaleString('en-IN', {
                                    hour: '2-digit', minute: '2-digit'
                                });

                                return (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={report.id}
                                        className="border-b border-slate-200 dark:border-slate-800/50 hover:bg-slate-50 dark:bg-slate-800/30 transition-colors"
                                    >
                                        <td className="p-4 text-white font-medium flex items-center gap-3">
                                            <Calendar className="w-4 h-4 text-blue-400" />
                                            {bDate}
                                        </td>
                                        <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">
                                            {generatedAt}
                                        </td>
                                        <td className="p-4 flex gap-3">
                                            {report.pdfUrl ? (
                                                <a
                                                    href={`${API_URL}${report.pdfUrl}`}
                                                    target="_blank" rel="noreferrer"
                                                    className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-sm transition-all"
                                                >
                                                    <FileText className="w-4 h-4" /> PDF
                                                </a>
                                            ) : (
                                                <span className="text-slate-600 px-3 py-1.5 text-sm">N/A</span>
                                            )}

                                            {report.excelUrl ? (
                                                <a
                                                    href={`${API_URL}${report.excelUrl}`}
                                                    target="_blank" rel="noreferrer"
                                                    className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 rounded-lg text-sm transition-all"
                                                >
                                                    <Download className="w-4 h-4" /> Excel
                                                </a>
                                            ) : (
                                                <span className="text-slate-600 px-3 py-1.5 text-sm">N/A</span>
                                            )}
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
