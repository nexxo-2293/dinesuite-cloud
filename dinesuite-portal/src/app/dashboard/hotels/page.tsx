'use client';

import { useState, useEffect } from 'react';
import {
  Plus,
  MapPin,
  Loader2,
  Building2,
  Users,
  Settings,
  X,
  History,
  Trash2,
  ArrowRightLeft,
  Share2,
  MoreVertical,
  ChevronRight,
  Globe,
  Phone,
  Lock,
  Sparkles,
  BarChart,
  TrendingUp,
  Eye
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DeleteButton from '@/app/components/DeleteButton';
import HotelSettingsModal from '@/app/components/HotelSettingModal';

// Types
interface Hotel {
  id: string;
  name: string;
  address: string;
  hotelIdCode: string;
  ownershipShare: number;
  unallocatedPercentage?: number;
  phone?: string;
  activeDevices?: number;
}

interface Partner {
  id: string;
  userId: string;
  ownershipShare: number;
  user: {
    email: string;
    fullName: string;
  }
}

interface Log {
  id: string;
  action: string;
  details: string;
  createdAt: string;
  user: { fullName: string };
}

export default function MyHotelsPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Hotel State
  const [newHotel, setNewHotel] = useState({
    name: '',
    address: '',
    phone: '',
    masterPin: '',
    partnershipPercentage: ''
  });

  // Modals State
  const [settingsHotel, setSettingsHotel] = useState<Hotel | null>(null);

  // Partners Modal Logic
  const [selectedHotelForPartners, setSelectedHotelForPartners] = useState<Hotel | null>(null);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [activeTab, setActiveTab] = useState<'partners' | 'logs'>('partners');

  // Forms
  const [newPartner, setNewPartner] = useState({
    email: '',
    percentage: ''
  });
  const [removeData, setRemoveData] = useState<{
    removingId: string,
    targetId: string
  } | null>(null);

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    },
  };

  // --- LOAD HOTELS ---
  useEffect(() => {
    loadHotels();
  }, []);

  async function loadHotels() {
    try {
      const res = await fetchWithAuth('/api/hotel/mine');
      if (res.ok) {
        const data = await res.json();
        setHotels(data);
      }
    } catch (error) {
      console.error("Failed to load hotels");
    } finally {
      setLoading(false);
    }
  }

  // --- CREATE HOTEL ---
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetchWithAuth('/api/hotel/create', {
        method: 'POST',
        body: JSON.stringify(newHotel)
      });
      if (res.ok) {
        await loadHotels();
        setShowCreateForm(false);
        setNewHotel({ name: '', address: '', phone: '', masterPin: '', partnershipPercentage: '' });
      } else {
        const data = await res.json();
        alert(`Failed to create hotel: ${data.error}`);
      }
    } catch (error) {
      alert("Error connecting to server");
    }
  }

  // --- PARTNER LOGIC ---
  async function openPartnersModal(hotel: Hotel) {
    setSelectedHotelForPartners(hotel);
    setActiveTab('partners');
    await Promise.all([
      loadPartners(hotel.id),
      loadLogs(hotel.id)
    ]);
  }

  async function loadPartners(hotelId: string) {
    const res = await fetchWithAuth(`/api/hotel/partners/${hotelId}`);
    if (res.ok) setPartners(await res.json());
  }

  async function loadLogs(hotelId: string) {
    const res = await fetchWithAuth(`/api/hotel/logs/${hotelId}`);
    if (res.ok) setLogs(await res.json());
  }

  async function handleAddPartner(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHotelForPartners) return;

    try {
      const res = await fetchWithAuth('/api/hotel/partner/add', {
        method: 'POST',
        body: JSON.stringify({
          hotelId: selectedHotelForPartners.id,
          newPartnerEmail: newPartner.email,
          sharePercent: newPartner.percentage
        })
      });

      const data = await res.json();
      if (res.ok) {
        await Promise.all([
          loadPartners(selectedHotelForPartners.id),
          loadLogs(selectedHotelForPartners.id)
        ]);
        setNewPartner({ email: '', percentage: '' });
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert("Failed to add partner");
    }
  }

  async function handleRemovePartner() {
    if (!selectedHotelForPartners || !removeData) return;

    const body = {
      hotelId: selectedHotelForPartners.id,
      partnerIdToRemove: removeData.removingId,
      partnerIdToReceive: removeData.targetId || null
    };

    try {
      const res = await fetchWithAuth('/api/hotel/partner/remove', {
        method: 'POST',
        body: JSON.stringify(body)
      });

      if (res.ok) {
        await Promise.all([
          loadPartners(selectedHotelForPartners.id),
          loadLogs(selectedHotelForPartners.id)
        ]);
        setRemoveData(null);
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (err) {
      alert("Failed to remove");
    }
  }

  return (
    <div className="space-y-8">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Hotels</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your properties and ownership shares</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateForm(true)}
          className="group relative px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold overflow-hidden hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
        >
          <span className="relative z-10 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Hotel
          </span>
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6 }}
          />
        </motion.button>
      </motion.div>

      {/* Hotels Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="w-8 h-8 text-blue-500" />
          </motion.div>
        </div>
      ) : hotels.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative group text-center p-12 bg-slate-50 dark:bg-black/50 backdrop-blur-sm rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 theme-transition"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300" />
          <div className="relative">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center"
            >
              <Building2 className="w-10 h-10 text-blue-600 dark:text-blue-400" />
            </motion.div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No Hotels Yet</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">Create your first property to get started</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              Create First Hotel
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {hotels.map((hotel, index) => (
            <motion.div
              key={hotel.id}
              variants={itemVariants}
              custom={index * 0.1}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="relative group"
            >
              {/* Glow Effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-300" />

              <Link href={`/hotels/${hotel.id}`} className="block">
                <div className="relative bg-slate-50 dark:bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden theme-transition">
                  {/* Animated Background Element */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full"
                  />

                  <div className="relative z-10">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6">
                      <motion.div
                        whileHover={{ rotate: 5, scale: 1.1 }}
                        className="p-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20"
                      >
                        <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </motion.div>

                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openPartnersModal(hotel);
                          }}
                          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 hover:bg-blue-500/20 border border-slate-300 dark:border-slate-700 hover:border-blue-500/30 transition-colors group"
                          title="Manage Team"
                        >
                          <Users className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-blue-400" />
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSettingsHotel(hotel);
                          }}
                          className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 hover:bg-purple-500/20 border border-slate-300 dark:border-slate-700 hover:border-purple-500/30 transition-colors group"
                          title="Settings"
                        >
                          <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-purple-400" />
                        </motion.button>
                      </div>
                    </div>

                    {/* Hotel Info */}
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {hotel.name}
                    </h3>

                    <div className="flex items-start gap-3 text-slate-600 dark:text-slate-400 text-sm mb-6">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <p className="line-clamp-2">{hotel.address}</p>
                    </div>

                    {/* Stats */}
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Login Code</p>
                        <div className="flex items-center gap-2">
                          <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                          <p className="font-mono font-bold text-slate-900 dark:text-white">{hotel.hotelIdCode}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">My Share</p>
                        <div className="flex items-center gap-2">
                          <div className="relative w-16 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${hotel.ownershipShare}%` }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                              className="absolute h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                            />
                          </div>
                          <p className="font-bold text-blue-600 dark:text-blue-400">{hotel.ownershipShare}%</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Active POS</p>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${hotel.activeDevices === undefined || hotel.activeDevices === 0 ? 'bg-slate-400 dark:bg-slate-600' : 'bg-green-500 animate-pulse'}`} />
                          <p className={`font-bold ${hotel.activeDevices === undefined || hotel.activeDevices === 0 ? 'text-slate-600 dark:text-slate-400' : 'text-green-600 dark:text-green-400'}`}>
                            {hotel.activeDevices || 0} Online
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500 mb-1">Actions</p>
                        <div className="flex gap-1">
                          <DeleteButton
                            model="hotel"
                            id={hotel.id}
                            onDeleted={loadHotels}
                          />
                        </div>
                      </div>
                    </div>

                    {/* View Dashboard Button */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileHover={{ opacity: 1, y: 0 }}
                      className="absolute bottom-6 right-6"
                    >
                      <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-slate-900 dark:text-white">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </motion.div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* --- SETTINGS MODAL --- */}
      {settingsHotel && (
        <HotelSettingsModal
          hotel={settingsHotel}
          onClose={() => setSettingsHotel(null)}
          onUpdate={loadHotels}
        />
      )}

      {/* --- CREATE HOTEL MODAL --- */}
      <AnimatePresence>
        {showCreateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateForm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg"
            >
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur opacity-50" />

              <div className="relative bg-white dark:bg-slate-50 dark:bg-black/90 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-2xl theme-transition">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add New Property</h2>
                    <p className="text-slate-600 dark:text-slate-400">Create a new hotel management dashboard</p>
                  </div>
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    onClick={() => setShowCreateForm(false)}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors theme-transition"
                  >
                    <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                  </motion.button>
                </div>

                {/* Form */}
                <form onSubmit={handleCreate} className="space-y-6">
                  <div className="space-y-4">
                    {[
                      {
                        icon: Building2,
                        placeholder: "Hotel Name",
                        value: newHotel.name,
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewHotel({ ...newHotel, name: e.target.value })
                      },
                      {
                        icon: MapPin,
                        placeholder: "Address",
                        value: newHotel.address,
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewHotel({ ...newHotel, address: e.target.value })
                      },
                      {
                        icon: Phone,
                        placeholder: "Phone Number",
                        value: newHotel.phone,
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewHotel({ ...newHotel, phone: e.target.value })
                      },
                      {
                        icon: Lock,
                        placeholder: "Master PIN (6 Digit)",
                        value: newHotel.masterPin,
                        type: "password",
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewHotel({ ...newHotel, masterPin: e.target.value })
                      },
                      {
                        icon: Share2,
                        placeholder: "Your Initial Partnership %",
                        value: newHotel.partnershipPercentage,
                        type: "number",
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                          setNewHotel({ ...newHotel, partnershipPercentage: e.target.value })
                      }
                    ].map((field, index) => (
                      <motion.div
                        key={field.placeholder}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative group"
                      >
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                        <div className="relative flex items-center">
                          <div className="absolute left-4 w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                            <field.icon className="w-5 h-5 text-blue-400" />
                          </div>
                          <input
                            type={field.type || "text"}
                            placeholder={field.placeholder}
                            className="w-full pl-16 pr-4 py-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all theme-transition"
                            value={field.value}
                            onChange={field.onChange}
                            required={!['Phone Number', 'Your Initial Partnership %'].includes(field.placeholder)}
                            maxLength={field.placeholder.includes("PIN") ? 6 : undefined}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-slate-800/50 transition-colors theme-transition"
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative flex-1 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold overflow-hidden hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                    >
                      <span className="relative z-10">Create Hotel</span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                      />
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- PARTNERS & LOGS MODAL --- */}
      <AnimatePresence>
        {selectedHotelForPartners && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedHotelForPartners(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl h-[80vh] flex flex-col"
            >
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur opacity-30" />

              <div className="relative flex-1 bg-slate-50 dark:bg-black/90 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                        {selectedHotelForPartners.name}
                      </h2>
                      <p className="text-slate-500 dark:text-slate-400">Manage ownership and audit logs</p>
                    </div>
                    <motion.button
                      whileHover={{ rotate: 90 }}
                      onClick={() => setSelectedHotelForPartners(null)}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </motion.button>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-1 bg-white dark:bg-slate-900/50 p-1 rounded-xl w-fit">
                    {[
                      { key: 'partners', label: 'Ownership', icon: Users },
                      { key: 'logs', label: 'Audit Logs', icon: History }
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as any)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.key
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                            : 'text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                      >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-6">
                  {activeTab === 'partners' ? (
                    <div className="space-y-8">
                      {/* Partners List */}
                      <div className="grid gap-4">
                        {partners.map((partner, index) => (
                          <motion.div
                            key={partner.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center justify-between p-4 bg-white dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/30 transition-colors group"
                          >
                            <div className="flex items-center gap-4">
                              <motion.div
                                whileHover={{ scale: 1.1 }}
                                className="relative"
                              >
                                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                                  {partner.user.fullName.charAt(0)}
                                </div>
                                {partner.ownershipShare >= 50 && (
                                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center">
                                    <span className="text-xs">â˜…</span>
                                  </div>
                                )}
                              </motion.div>

                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-slate-900 dark:text-white">
                                    {partner.user.fullName}
                                  </p>
                                  {partner.id === (newPartner as any).sourceId && (
                                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{partner.user.email}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="flex items-center gap-2">
                                  <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${partner.ownershipShare}%` }}
                                      transition={{ duration: 1, delay: index * 0.2 }}
                                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                    />
                                  </div>
                                  <span className="font-bold text-blue-400 min-w-[40px]">
                                    {partner.ownershipShare}%
                                  </span>
                                </div>
                              </div>

                              {partners.length > 1 && (
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => setRemoveData({
                                    removingId: partner.id,
                                    targetId: partners.find(x => x.id !== partner.id)?.id || ''
                                  })}
                                  className="p-2 rounded-lg hover:bg-red-500/20 text-slate-500 dark:text-slate-400 hover:text-red-400 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </motion.button>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Add Partner Form */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800"
                      >
                        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                          <Plus className="w-4 h-4" /> Add New Partner
                        </h3>

                        <form onSubmit={handleAddPartner} className="space-y-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-sm text-slate-500 dark:text-slate-400">Partner Email</label>
                              <input
                                type="email"
                                placeholder="partner@example.com"
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
                                value={newPartner.email}
                                onChange={(e) => setNewPartner({ ...newPartner, email: e.target.value })}
                                required
                              />
                            </div>

                            <div className="space-y-2">
                              <label className="text-sm text-slate-500 dark:text-slate-400">Share Percentage</label>
                              <input
                                type="number"
                                placeholder="20"
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
                                value={newPartner.percentage}
                                onChange={(e) => setNewPartner({ ...newPartner, percentage: e.target.value })}
                                required
                              />
                            </div>
                          </div>

                          <motion.button
                            type="submit"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                          >
                            Add Partner
                          </motion.button>
                        </form>
                      </motion.div>
                    </div>
                  ) : (
                    /* Audit Logs */
                    <div className="space-y-4">
                      {logs.length === 0 ? (
                        <div className="text-center py-12">
                          <History className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                          <p className="text-slate-500 dark:text-slate-400">No audit history yet</p>
                        </div>
                      ) : (
                        logs.map((log, index) => (
                          <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex gap-4 p-4 rounded-xl hover:bg-white dark:bg-slate-900/50 transition-colors group"
                          >
                            <div className="mt-1">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                                <History className="w-4 h-4 text-blue-400" />
                              </div>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-slate-900 dark:text-white">
                                <span className="font-semibold">{log.user.fullName}</span>
                                {' '}{log.action.replace('_', ' ')}
                              </p>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{log.details}</p>
                              <p className="text-xs text-slate-500 mt-2">
                                {new Date(log.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <div className="w-2 h-2 mt-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </motion.div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Remove Partner Sub-Modal */}
            <AnimatePresence>
              {removeData && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setRemoveData(null)} />

                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.9 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-md"
                  >
                    <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-rose-500 rounded-3xl blur opacity-30" />

                    <div className="relative bg-black/90 backdrop-blur-xl rounded-2xl border border-red-500/30 p-8 text-center">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 0.5 }}
                        className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-red-500 to-rose-500 flex items-center justify-center"
                      >
                        <ArrowRightLeft className="w-8 h-8 text-slate-900 dark:text-white" />
                      </motion.div>

                      <h3 className="text-xl font-bold text-white mb-2">Reallocate Equity</h3>
                      <p className="text-slate-500 dark:text-slate-400 mb-6">
                        You are removing a partner. Where should their shares go?
                      </p>

                      <select
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-white mb-6 focus:outline-none focus:ring-2 focus:ring-red-500/50"
                        value={removeData.targetId}
                        onChange={(e) => setRemoveData({ ...removeData, targetId: e.target.value })}
                      >
                        <option value="">Return to Hotel (Unallocated)</option>
                        {partners
                          .filter(p => p.id !== removeData.removingId)
                          .map(p => (
                            <option key={p.id} value={p.id}>
                              Transfer to {p.user.fullName} (Current: {p.ownershipShare}%)
                            </option>
                          ))
                        }
                      </select>

                      <div className="flex gap-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setRemoveData(null)}
                          className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-white hover:bg-slate-100 dark:bg-slate-800/50"
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleRemovePartner}
                          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white font-semibold hover:shadow-lg hover:shadow-red-500/25"
                        >
                          Confirm Removal
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}