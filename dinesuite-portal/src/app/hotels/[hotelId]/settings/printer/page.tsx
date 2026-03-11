'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Printer, Save, FileText } from 'lucide-react';

export default function PrinterPage() {
    const params = useParams();
    const hotelId = params.hotelId as string;

    const [config, setConfig] = useState({
        header: '',
        footer: '',
        hotelName: '',
        address: '',
        phone: '',
        gstin: ''
    });

    useEffect(() => {
        fetchWithAuth('/api/hotel/mine').then(async (res) => {
            const hotels = await res.json();
            const current = hotels.find((h: any) => h.id === hotelId);
            if (current) {
                setConfig({
                    header: current.printHeader || '',
                    footer: current.printFooter || '',
                    hotelName: current.name,
                    address: current.address,
                    phone: current.phone,
                    gstin: current.gstNumber
                });
            }
        });
    }, [hotelId]);

    async function saveConfig() {
        await fetchWithAuth(`/api/hotel/${hotelId}`, {
            method: 'PUT',
            body: JSON.stringify({
                printHeader: config.header,
                printFooter: config.footer
            })
        });
        alert("Layout Saved!");
    }

    return (
        <div className="p-8 max-w-6xl mx-auto flex gap-10 h-[calc(100vh-100px)]">

            {/* LEFT: EDITOR */}
            <div className="flex-1 space-y-6">
                <div>
                    <h1 className="text-3xl font-bold dark:text-white">Printer Layout</h1>
                    <p className="text-slate-500">Customize your thermal receipts.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Header Text (Top Message)</label>
                    <textarea
                        className="input-field w-full h-24 font-mono text-sm"
                        placeholder="Welcome to our restaurant!"
                        value={config.header}
                        onChange={e => setConfig({ ...config, header: e.target.value })}
                    />

                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block mt-6">Footer Text (Bottom Message)</label>
                    <textarea
                        className="input-field w-full h-24 font-mono text-sm"
                        placeholder="Thank you, Visit Again!"
                        value={config.footer}
                        onChange={e => setConfig({ ...config, footer: e.target.value })}
                    />

                    <button onClick={saveConfig} className="btn-primary w-full mt-6 py-3 flex justify-center gap-2">
                        <Save className="w-4 h-4" /> Save Layout
                    </button>
                </div>
            </div>

            {/* RIGHT: LIVE PREVIEW (THERMAL PAPER STYLE) */}
            <div className="w-[380px] bg-slate-200 dark:bg-slate-950 p-4 rounded-xl flex justify-center overflow-y-auto border-4 border-slate-300 dark:border-slate-800">
                <div className="w-[300px] bg-white text-black font-mono text-xs shadow-xl p-4 min-h-[500px] relative">
                    {/* Paper Tear Effect */}
                    <div className="absolute -bottom-2 left-0 w-full h-4 bg-white" style={{ clipPath: "polygon(0% 0%, 5% 100%, 10% 0%, 15% 100%, 20% 0%, 25% 100%, 30% 0%, 35% 100%, 40% 0%, 45% 100%, 50% 0%, 55% 100%, 60% 0%, 65% 100%, 70% 0%, 75% 100%, 80% 0%, 85% 100%, 90% 0%, 95% 100%, 100% 0%)" }}></div>

                    <div className="text-center mb-4">
                        <h2 className="font-bold text-lg uppercase mb-1">{config.hotelName || "HOTEL NAME"}</h2>
                        <p>{config.address || "123, Street Name, City"}</p>
                        <p>Phone: {config.phone || "9999999999"}</p>
                        {config.gstin && <p>GSTIN: {config.gstin}</p>}
                    </div>

                    <div className="border-b-2 border-dashed border-black my-2"></div>

                    {/* Dynamic Header */}
                    {config.header && (
                        <div className="text-center my-3 font-bold">
                            {config.header}
                        </div>
                    )}

                    <div className="flex justify-between font-bold border-b border-black pb-1 mb-2">
                        <span>Item</span>
                        <span>Amt</span>
                    </div>

                    {/* Mock Items */}
                    <div className="space-y-1 mb-4">
                        <div className="flex justify-between"><span>2 x Cappuccino</span><span>300.00</span></div>
                        <div className="flex justify-between"><span>1 x Sandwich</span><span>150.00</span></div>
                        <div className="flex justify-between"><span>1 x Water Bottle</span><span>20.00</span></div>
                    </div>

                    <div className="border-t border-black pt-2 space-y-1">
                        <div className="flex justify-between"><span>Subtotal</span><span>470.00</span></div>
                        <div className="flex justify-between"><span>CGST (2.5%)</span><span>11.75</span></div>
                        <div className="flex justify-between"><span>SGST (2.5%)</span><span>11.75</span></div>
                        <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t-2 border-black">
                            <span>TOTAL</span>
                            <span>493.50</span>
                        </div>
                    </div>

                    {/* Dynamic Footer */}
                    {config.footer && (
                        <div className="text-center mt-6 pt-2 border-t border-black font-bold">
                            {config.footer}
                        </div>
                    )}

                    <div className="text-center mt-4 text-[10px] text-slate-500">
                        Powered by Dine Suite POS
                    </div>
                </div>
            </div>
        </div>
    );
}