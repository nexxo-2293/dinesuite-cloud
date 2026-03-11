'use client';

import { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { Loader2, Hotel, Plus, Trash2, Repeat } from 'lucide-react';
import { motion } from 'framer-motion';

// Mock Modal - will be replaced by a real one
const ConvertDemoModal = ({ hotel, users, onClose, onUpdate }: { hotel: any, users: any[], onClose: any, onUpdate: any }) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(false);

  // Filter for users who are approved and don't have any hotels yet
  const availableUsers = users.filter(u => u.isApproved && u._count.hotelAccess === 0);

  async function handleConvert() {
    if (!selectedUserId) {
      alert("Please select a user to assign this hotel to.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/admin/demo-hotels/${hotel.id}/convert`, {
        method: 'POST',
        body: JSON.stringify({ userId: selectedUserId })
      });
      if (res.ok) {
        alert("Hotel converted successfully!");
        onUpdate();
        onClose();
      } else {
        const err = await res.json();
        alert(`Conversion failed: ${err.error}`);
      }
    } catch (e) {
      alert("An error occurred during conversion.");
    } finally {
      setLoading(false);
    }
  }

  if (!hotel) return null;

  return (
     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      <div className="relative bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4">Convert to Live Hotel</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Assign <span className="font-bold text-slate-900 dark:text-white">{hotel.name}</span> to a registered user.</p>
        
        <select 
          value={selectedUserId}
          onChange={e => setSelectedUserId(e.target.value)}
          className="w-full p-2 rounded-md bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
        >
          <option value="">Select a user...</option>
          {availableUsers.map(user => (
            <option key={user.id} value={user.id}>{user.fullName} ({user.email})</option>
          ))}
        </select>
        {availableUsers.length === 0 && <p className="text-xs text-yellow-500 mt-2">No approved, unassigned users found. Please approve a user first.</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-md bg-slate-700">Cancel</button>
          <button onClick={handleConvert} disabled={loading || !selectedUserId} className="px-4 py-2 rounded-md bg-blue-600 flex items-center gap-2 disabled:opacity-50">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirm Conversion
          </button>
        </div>
      </div>
    </div>
  )
};

export default function AdminDemosPage() {
  const [demoHotels, setDemoHotels] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hotelToConvert, setHotelToConvert] = useState<any>(null);
  
  const [newDemo, setNewDemo] = useState({ name: '', address: '', email: '', phone: '', demoExpiresAt: '' });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [hotelsRes, usersRes] = await Promise.all([
        fetchWithAuth('/api/admin/demo-hotels'),
        fetchWithAuth('/api/admin/users')
      ]);
      if (hotelsRes.ok) setDemoHotels(await hotelsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (error) {
      alert("Failed to load page data.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateDemo(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetchWithAuth('/api/admin/demo-hotel', {
        method: 'POST',
        body: JSON.stringify(newDemo)
      });
      if (res.ok) {
        alert("Demo hotel created!");
        setNewDemo({ name: '', address: '', email: '', phone: '', demoExpiresAt: '' });
        fetchData();
      } else {
        const err = await res.json();
        alert(`Creation failed: ${err.error}`);
      }
    } catch (error) {
      alert('An error occurred during creation.');
    } finally {
      setSubmitting(false);
    }
  }
  
  async function handleCleanup() {
      if(!confirm("Are you sure you want to permanently delete all expired demo hotels? This action cannot be undone.")) return;
      
      setSubmitting(true);
      try {
          const res = await fetchWithAuth('/api/admin/demo-hotels/cleanup', { method: 'DELETE' });
          const data = await res.json();
          alert(data.message || "Cleanup process finished.");
          fetchData();
      } catch (e) {
          alert("An error occurred during cleanup.");
      } finally {
          setSubmitting(false);
      }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Hotel className="w-8 h-8 text-purple-400" />
          <h1 className="text-3xl font-bold">Demo Hotel Management</h1>
        </div>
        <button onClick={handleCleanup} className="px-4 py-2 text-sm rounded-md bg-red-800/50 text-red-300 hover:bg-red-800 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            Cleanup Expired
        </button>
      </div>

      {/* Create Form */}
      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Create New Demo Hotel</h2>
        <form onSubmit={handleCreateDemo} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input value={newDemo.name} onChange={e => setNewDemo({...newDemo, name: e.target.value})} placeholder="Hotel Name" required className="input" />
          <input value={newDemo.email} onChange={e => setNewDemo({...newDemo, email: e.target.value})} placeholder="Contact Email (Optional)" className="input" />
          <input type="date" value={newDemo.demoExpiresAt} onChange={e => setNewDemo({...newDemo, demoExpiresAt: e.target.value})} required className="input" />
          <button type="submit" disabled={submitting} className="btn-primary md:col-span-3 flex items-center justify-center gap-2">
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus />}
            Create Demo
          </button>
        </form>
      </div>

      {/* Hotel List */}
      {loading ? (
        <div className="text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>
      ) : (
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg overflow-hidden">
          <table className="min-w-full divide-y divide-slate-800">
            <thead className="bg-slate-800/60">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Demo Hotel</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Credentials</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Expires On</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {demoHotels.map(hotel => (
                <tr key={hotel.id}>
                  <td className="px-6 py-4">{hotel.name}</td>
                  <td className="px-6 py-4 font-mono text-sm">
                    <div>Code: <span className="font-bold text-blue-400">{hotel.hotelIdCode}</span></div>
                    <div>PIN: <span className="font-bold text-purple-400">{hotel.masterPin}</span></div>
                  </td>
                  <td className="px-6 py-4">{new Date(hotel.demoExpiresAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => setHotelToConvert(hotel)} className="btn-secondary text-xs flex items-center gap-1">
                      <Repeat className="w-3 h-3" /> Convert
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hotelToConvert && (
        <ConvertDemoModal 
          hotel={hotelToConvert}
          users={users}
          onClose={() => setHotelToConvert(null)}
          onUpdate={fetchData}
        />
      )}
    </div>
  );
}

// Basic styling for input for reusability, can be moved to globals.css
// JSX won't work in this file, so I'm adding a comment here for what the CSS should be.
/*
.input {
  @apply w-full p-2 rounded-md bg-slate-800 border border-slate-300 dark:border-slate-700 text-white focus:ring-2 focus:ring-blue-500 outline-none;
}
.btn-primary {
  @apply px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50;
}
.btn-secondary {
  @apply px-3 py-1.5 rounded-md bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-600;
}
*/