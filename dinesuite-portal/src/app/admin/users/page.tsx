'use client';

import { useState, useEffect } from 'react';
import { fetchWithAuth } from '@/lib/api';
import { Loader2, Users, ShieldCheck, ShieldOff, CheckCircle2, XCircle, UserCheck, UserX, UserPlus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  _count: {
    hotelAccess: number;
  };
}

// A simple, reusable switch component
const ToggleSwitch = ({ checked, onChange, disabled, onColor = 'bg-blue-600', offColor = 'bg-slate-700' }: { checked: boolean, onChange: () => void, disabled?: boolean, onColor?: string, offColor?: string }) => (
  <button
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none disabled:opacity-50 ${checked ? onColor : offColor}`}
  >
    <span
      className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${checked ? 'translate-x-6' : 'translate-x-1'}`}
    />
  </button>
);


export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<Record<string, boolean>>({});

  // Create User State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [newUserData, setNewUserData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: ''
  });

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/admin/users');
      if (res.ok) {
        setUsers(await res.json());
      }
    } catch (error) {
      console.error("Failed to load users", error);
      alert("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleUserProperty(userId: string, property: 'approval' | 'active') {
    setUpdating(prev => ({ ...prev, [userId]: true }));
    try {
      const res = await fetchWithAuth(`/api/admin/users/${userId}/toggle-${property}`, {
        method: 'POST'
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setUsers(prevUsers => 
          prevUsers.map(u => u.id === userId ? { ...u, ...updatedUser } : u)
        );
      } else {
        alert(`Failed to toggle user ${property}`);
      }
    } catch (error) {
      console.error(`Failed to toggle user ${property}`, error);
      alert(`An error occurred while updating the user.`);
    } finally {
      setUpdating(prev => ({ ...prev, [userId]: false }));
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreatingUser(true);
    try {
      const res = await fetchWithAuth('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(newUserData)
      });
      if (res.ok) {
        const createdUser = await res.json();
        // Since the user might not have _count populated from the creation response exactly as the list expects,
        // we provide a fallback so it doesn't break the UI.
        const userWithCount = { ...createdUser, _count: { hotelAccess: 0 } };
        setUsers(prev => [userWithCount, ...prev]);
        setIsCreateModalOpen(false);
        setNewUserData({ fullName: '', email: '', password: '', phoneNumber: '' });
      } else {
        const errorData = await res.json();
        alert(`Failed to create user: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Failed to create user", error);
      alert("An error occurred while creating the user.");
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold">User Management</h1>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all text-sm font-medium"
        >
          <UserPlus className="w-4 h-4" />
          Create User
        </button>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg overflow-hidden">
          <table className="min-w-full divide-y divide-slate-800">
            <thead className="bg-slate-800/60">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Approved</th>
                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Hotels</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <AnimatePresence>
                {users.map(user => (
                  <motion.tr 
                    key={user.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center font-bold">
                          {user.fullName.charAt(0)}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900 dark:text-white">{user.fullName}</div>
                          <div className="text-sm text-slate-500 dark:text-slate-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.role === 'SUPER_ADMIN' ? 'bg-purple-900 text-purple-300' : 'bg-blue-900 text-blue-300'
                      }`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center items-center gap-2">
                        {updating[user.id] 
                          ? <Loader2 className="w-4 h-4 animate-spin" /> 
                          : <ToggleSwitch 
                              checked={user.isApproved} 
                              onChange={() => toggleUserProperty(user.id, 'approval')}
                              onColor="bg-green-600"
                            />
                        }
                        {user.isApproved 
                          ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                          : <XCircle className="w-5 h-5 text-slate-500" />
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center items-center gap-2">
                        {updating[user.id] 
                          ? <Loader2 className="w-4 h-4 animate-spin" /> 
                          : <ToggleSwitch 
                              checked={user.isActive} 
                              onChange={() => toggleUserProperty(user.id, 'active')}
                            />
                        }
                        {user.isActive 
                          ? <UserCheck className="w-5 h-5 text-blue-500" />
                          : <UserX className="w-5 h-5 text-red-500" />
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300 text-center">{user._count.hotelAccess}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {/* Create User Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => !creatingUser && setIsCreateModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create New User</h2>
                <button 
                  onClick={() => setIsCreateModalOpen(false)}
                  disabled={creatingUser}
                  className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newUserData.fullName}
                    onChange={e => setNewUserData({...newUserData, fullName: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white outline-none"
                    placeholder="John Doe"
                    disabled={creatingUser}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newUserData.email}
                    onChange={e => setNewUserData({...newUserData, email: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white outline-none"
                    placeholder="john@example.com"
                    disabled={creatingUser}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Temporary Password</label>
                  <input
                    type="text"
                    required
                    value={newUserData.password}
                    onChange={e => setNewUserData({...newUserData, password: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white outline-none"
                    placeholder="Provide a strong temporary password"
                    disabled={creatingUser}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={newUserData.phoneNumber}
                    onChange={e => setNewUserData({...newUserData, phoneNumber: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:text-white outline-none"
                    placeholder="+1 234 567 8900"
                    disabled={creatingUser}
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    disabled={creatingUser}
                    className="px-4 py-2 font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingUser}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center gap-2"
                  >
                    {creatingUser && <Loader2 className="w-4 h-4 animate-spin" />}
                    Create User
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}