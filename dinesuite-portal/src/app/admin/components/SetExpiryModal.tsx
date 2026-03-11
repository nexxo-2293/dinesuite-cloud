'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Loader2 } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';

interface Hotel {
  id: string;
  name: string;
  licenseExpiry: string | null;
}

interface SetExpiryModalProps {
  hotel: Hotel | null;
  onClose: () => void;
  onUpdate: () => void; // Callback to refresh the hotel list
}

export default function SetExpiryModal({ hotel, onClose, onUpdate }: SetExpiryModalProps) {
  // Initialize with the current expiry or today's date
  const initialDate = hotel?.licenseExpiry ? new Date(hotel.licenseExpiry).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
  const [expiryDate, setExpiryDate] = useState<string>(initialDate);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hotel) return;

    setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/admin/hotels/${hotel.id}/set-expiry`, {
        method: 'POST',
        body: JSON.stringify({ expiryDate: expiryDate })
      });

      if (res.ok) {
        alert('License expiry updated successfully!');
        onUpdate(); // Refresh the list
        onClose();
      } else {
        const err = await res.json();
        alert(`Failed to update: ${err.error}`);
      }
    } catch (error) {
      console.error('Failed to set expiry date', error);
      alert('An error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {hotel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl w-full max-w-md p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400"/>
                Set License Expiry
              </h2>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mb-6 text-slate-500 dark:text-slate-400">
              Set a new license expiry date for <span className="font-bold text-slate-900 dark:text-white">{hotel.name}</span>.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="expiry-date" className="text-sm font-medium text-slate-600 dark:text-slate-300">New Expiry Date</label>
              <input
                id="expiry-date"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full mt-2 p-2 rounded-md bg-slate-800 border border-slate-300 dark:border-slate-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md bg-slate-700 hover:bg-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : null}
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}