'use client';

import { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { Loader2, FileText, Download } from 'lucide-react';
import { motion } from 'framer-motion';

interface SubscriptionPayment {
  id: string;
  hotel: {
    name: string;
  };
  amount: number;
  gstAmount: number;
  finalAmount: number;
  status: string;
  createdAt: string;
}

export default function AdminSubscriptionsPage() {
  const [payments, setPayments] = useState<SubscriptionPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/admin/subscriptions');
      if (res.ok) {
        setPayments(await res.json());
      }
    } catch (error) {
      console.error("Failed to load payments", error);
      alert("Failed to load subscription payments.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadInvoice(paymentId: string) {
    setDownloading(prev => ({ ...prev, [paymentId]: true }));
    try {
      const res = await fetchWithAuth(`/api/admin/subscriptions/${paymentId}/invoice`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        // Extract filename from content-disposition header if possible, otherwise fallback
        const disposition = res.headers.get('content-disposition');
        let filename = `invoice_${paymentId}.pdf`;
        if (disposition && disposition.indexOf('attachment') !== -1) {
            const filenameRegex = /filename[^;=]*=((['"]).*?\2|[^;]*)/;
            const matches = filenameRegex.exec(disposition);
            if (matches != null && matches[1]) { 
              filename = matches[1].replace(/['"]/g, '');
            }
        }
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        const err = await res.json();
        alert(`Failed to download invoice: ${err.error}`);
      }
    } catch (error) {
      console.error("Invoice download failed", error);
      alert("An error occurred during download.");
    } finally {
      setDownloading(prev => ({ ...prev, [paymentId]: false }));
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-8">
        <FileText className="w-8 h-8 text-green-400" />
        <h1 className="text-3xl font-bold">All Subscriptions</h1>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg overflow-hidden">
          <table className="min-w-full divide-y divide-slate-800">
            <thead className="bg-slate-800/60">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Hotel</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Amount (₹)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">GST (₹)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Total (₹)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Date</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {payments.map(payment => (
                <motion.tr 
                  key={payment.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-slate-100 dark:hover:bg-slate-800/40"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{payment.hotel.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300 text-right">{payment.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300 text-right">{payment.gstAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-white text-right">{payment.finalAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      payment.status === 'INVOICE_SENT' ? 'bg-green-900 text-green-300' : 
                      payment.status === 'INVOICE_FAILED' ? 'bg-red-900 text-red-300' :
                      'bg-yellow-900 text-yellow-300'
                    }`}>
                      {payment.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(payment.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleDownloadInvoice(payment.id)}
                      disabled={downloading[payment.id]}
                      className="text-blue-400 hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Download Invoice"
                    >
                      {downloading[payment.id] 
                        ? <Loader2 className="w-5 h-5 animate-spin" />
                        : <Download className="w-5 h-5" />
                      }
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}