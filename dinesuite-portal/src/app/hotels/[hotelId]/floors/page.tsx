'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import { Plus, Armchair, LayoutGrid, Loader2, Trash2, MapPin, Grid3x3, Users, Settings, Sparkles, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Table {
  id: string;
  name: string;
  capacity: number;
}

interface Area {
  id: string;
  name: string;
  tables: Table[];
}

export default function FloorPlanPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [areas, setAreas] = useState<Area[]>([]);
  const [activeArea, setActiveArea] = useState<Area | null>(null);
  const [loading, setLoading] = useState(true);

  // forms
  const [showAreaForm, setShowAreaForm] = useState(false);
  const [showTableForm, setShowTableForm] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [newTable, setNewTable] = useState({ name: '', capacity: '4' });

  /* ---------------- LOAD FLOORS ---------------- */

  useEffect(() => {
    if (hotelId) loadFloors();
  }, [hotelId]);

  async function loadFloors() {
    setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/hotel/floors/${hotelId}`);
      const data = await res.json();
      setAreas(data);

      if (data.length > 0) {
        setActiveArea(prev => data.find((a: any) => a.id === prev?.id) || data[0]);
      } else {
        setActiveArea(null);
      }
    } finally {
      setLoading(false);
    }
  }


  /* ---------------- ACTIONS ---------------- */

  async function handleAddArea(e: React.FormEvent) {
    e.preventDefault();
    await fetchWithAuth('/api/hotel/floors/area', {
      method: 'POST',
      body: JSON.stringify({ hotelId, name: newAreaName })
    });
    setNewAreaName('');
    setShowAreaForm(false);
    loadFloors();
  }

  async function handleAddTable(e: React.FormEvent) {
    e.preventDefault();
    if (!activeArea) return;

    await fetchWithAuth('/api/hotel/floors/table', {
      method: 'POST',
      body: JSON.stringify({
        areaId: activeArea.id,
        name: newTable.name,
        capacity: newTable.capacity
      })
    });

    setNewTable({ name: '', capacity: '4' });
    setShowTableForm(false);
    loadFloors();
  }

  async function handleDeleteTable(tableId: string) {
    if (!confirm('Delete this table?')) return;
    await fetchWithAuth(`/api/hotel/floors/table/${tableId}`, { method: 'DELETE' });
    loadFloors();
  }

  /* ---------------- RENDER ---------------- */

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="relative"
        >
          <div className="w-16 h-16 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 to-purple-500 animate-spin [mask:linear-gradient(#fff,#fff)_content-box,linear-gradient(#fff,#fff)] [mask-composite:exclude]" />
          <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-900 dark:text-white" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-full p-8 relative">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />
        <motion.div
          animate={{ y: [0, -40, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-20 left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl p-6 border border-slate-200 dark:border-slate-800/50"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Floor Plan
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Configure your dining areas and tables</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-slate-100 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
              <span className="text-slate-500 dark:text-slate-400 mr-2">Total Areas:</span>
              <span className="text-white font-bold">{areas.length}</span>
            </div>
            <div className="bg-slate-100 dark:bg-slate-800/50 px-4 py-2 rounded-xl">
              <span className="text-slate-500 dark:text-slate-400 mr-2">Total Tables:</span>
              <span className="text-white font-bold">
                {areas.reduce((acc, area) => acc + area.tables.length, 0)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex gap-8 overflow-hidden h-[calc(100vh-200px)]">
        {/* LEFT: AREAS SIDEBAR */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="w-80 flex flex-col"
        >
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
            <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-full">
              {/* Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-800/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  <h3 className="font-bold text-white text-lg">Dining Areas</h3>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowAreaForm(true)}
                  className="p-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 hover:from-blue-500/30 hover:to-purple-500/30 rounded-lg text-blue-400 transition-all"
                >
                  <Plus className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Area List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <AnimatePresence>
                  {showAreaForm && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleAddArea}
                      className="relative mb-4"
                    >
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-30" />
                      <div className="relative bg-slate-900/80 backdrop-blur-sm p-4 rounded-xl border border-blue-500/30">
                        <input
                          autoFocus
                          className="w-full bg-transparent border-b border-slate-300 dark:border-slate-700 outline-none text-white placeholder-slate-500 pb-2 mb-3"
                          placeholder="Enter area name..."
                          value={newAreaName}
                          onChange={e => setNewAreaName(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                          <motion.button 
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => setShowAreaForm(false)}
                            className="px-3 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
                          >
                            Cancel
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="submit"
                            className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-sm font-bold"
                          >
                            Create
                          </motion.button>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {areas.map((area, index) => (
                  <motion.div 
                    key={area.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="relative group/area"
                  >
                    <div className={`absolute -inset-0.5 rounded-xl blur opacity-0 group-hover/area:opacity-30 transition duration-300 ${
                      activeArea?.id === area.id 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 opacity-20' 
                        : 'bg-gradient-to-r from-slate-700 to-slate-800'
                    }`} />
                    
                    <div className={`relative flex items-center gap-3 p-4 rounded-xl border transition-all duration-300 ${
                      activeArea?.id === area.id 
                        ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30' 
                        : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:border-slate-700'
                    }`}>
                      <button
                        onClick={() => setActiveArea(area)}
                        className="flex-1 text-left flex items-center gap-3"
                      >
                        <div className={`p-2 rounded-lg ${
                          activeArea?.id === area.id 
                            ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                            : 'bg-slate-800'
                        }`}>
                          <Grid3x3 className="w-4 h-4 text-slate-900 dark:text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white">{area.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{area.tables.length} tables</p>
                        </div>
                      </button>

                      {/* Delete Area Button */}
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={async () => {
                          if (!confirm('Delete this Area? All tables inside it will be removed.')) return;

                          const res = await fetchWithAuth(`/api/hotel/floors/area/${area.id}`, {
                            method: 'DELETE'
                          });

                          if (res.ok) {
                            loadFloors();
                            if (activeArea?.id === area.id) setActiveArea(null);
                          } else {
                            alert('Failed to delete area');
                          }
                        }}
                        className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 opacity-0 group-hover/area:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}

                {areas.length === 0 && !showAreaForm && (
                  <div className="text-center py-12 text-slate-500">
                    <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No areas created yet</p>
                    <p className="text-sm mt-2">Start by creating your first dining area</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT: TABLES GRID */}
        <div className="flex-1 overflow-hidden">
          {!activeArea ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex items-center justify-center bg-white/20 dark:bg-black/20 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800/50"
            >
              <div className="text-center text-slate-500">
                <LayoutGrid className="w-16 h-16 mx-auto mb-6 text-slate-600" />
                <h3 className="text-xl font-bold text-white mb-2">No Area Selected</h3>
                <p className="text-slate-500 dark:text-slate-400">Select an area from the sidebar to view tables</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col"
            >
              {/* Area Header */}
              <div className="relative group mb-8">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
                <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">{activeArea.name}</h2>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <Grid3x3 className="w-4 h-4 text-blue-400" />
                          <span className="text-slate-500 dark:text-slate-400">{activeArea.tables.length} tables</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-emerald-400" />
                          <span className="text-slate-500 dark:text-slate-400">
                            {activeArea.tables.reduce((acc, table) => acc + table.capacity, 0)} seats
                          </span>
                        </div>
                      </div>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowTableForm(true)}
                      className="flex items-center gap-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                    >
                      <Plus className="w-5 h-5" />
                      Add Table
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Tables Grid */}
              <div className="flex-1 overflow-y-auto pr-4">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  <AnimatePresence>
                    {showTableForm && (
                      <motion.form 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        onSubmit={handleAddTable}
                        className="relative group/form"
                      >
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur opacity-30" />
                        <div className="relative aspect-square bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-full border-2 border-dashed border-blue-500/50 flex flex-col items-center justify-center p-8">
                          <input
                            autoFocus
                            className="w-full text-center bg-transparent border-b border-slate-300 dark:border-slate-700 outline-none text-white placeholder-slate-500 text-xl font-bold mb-4"
                            placeholder="T-1"
                            value={newTable.name}
                            onChange={e =>
                              setNewTable({ ...newTable, name: e.target.value })
                            }
                          />
                          <select
                            className="w-full text-center bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-white outline-none mb-4"
                            value={newTable.capacity}
                            onChange={e => setNewTable({ ...newTable, capacity: e.target.value })}
                          >
                            {[2, 4, 6, 8, 10].map(num => (
                              <option key={num} value={num} className="bg-white dark:bg-slate-900">
                                {num} seats
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <motion.button 
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => setShowTableForm(false)}
                              className="px-3 py-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
                            >
                              Cancel
                            </motion.button>
                            <motion.button 
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              type="submit"
                              className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg text-sm font-bold"
                            >
                              Add
                            </motion.button>
                          </div>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {activeArea.tables.map((table, index) => (
                    <motion.div
                      key={table.id}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -5 }}
                      className="relative group/table"
                    >
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur opacity-0 group-hover/table:opacity-30 transition duration-300" />
                      
                      <div className="relative aspect-square bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-full border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-6 group-hover/table:border-slate-300 dark:border-slate-700 transition-all duration-300">
                        {/* Delete Button */}
                        <motion.button 
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteTable(table.id)}
                          className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white p-2 rounded-full opacity-0 group-hover/table:opacity-100 shadow-lg z-10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </motion.button>

                        {/* Table Icon */}
                        <div className="mb-4 p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full">
                          <Armchair className="w-8 h-8 text-blue-400" />
                        </div>

                        {/* Table Info */}
                        <h3 className="text-xl font-bold text-white mb-2">{table.name}</h3>
                        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/50 px-3 py-1.5 rounded-full">
                          <Users className="w-3 h-3 text-emerald-400" />
                          <span className="text-sm font-bold text-slate-900 dark:text-white">{table.capacity}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">seats</span>
                        </div>

                        {/* Status Indicator */}
                        <div className="absolute bottom-4 w-3 h-3 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/30" />
                      </div>
                    </motion.div>
                  ))}

                  {activeArea.tables.length === 0 && !showTableForm && (
                    <div className="col-span-full text-center py-16">
                      <Armchair className="w-16 h-16 mx-auto mb-6 text-slate-600" />
                      <h3 className="text-xl font-bold text-white mb-2">No Tables Yet</h3>
                      <p className="text-slate-500 dark:text-slate-400 mb-6">Add tables to start organizing your dining area</p>
                      <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowTableForm(true)}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                      >
                        <Plus className="w-5 h-5" />
                        Add First Table
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}