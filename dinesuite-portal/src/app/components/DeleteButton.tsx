'use client';

import { Trash2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { fetchWithAuth } from '@/lib/api';

interface DeleteProps {
  model: 'product' | 'category' | 'employee' | 'table' | 'area' | 'hotel' | 'taxGroup';
  id: string;
  onDeleted: () => void;
  className?: string; // Add this line
}

export default function DeleteButton({ model, id, onDeleted }: DeleteProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();  // Prevents the Link from navigating
    e.stopPropagation(); // Prevents the click from bubbling up to the card
    if (!confirm("Are you sure? This cannot be undone.")) return;

    setLoading(true);
    try {
      const endpoint = model === 'hotel' ? `/api/hotel/${id}` : `/api/generic/${model}/${id}`;
      const res = await fetchWithAuth(endpoint, { method: 'DELETE' });
      if (res.ok) onDeleted();
      else alert("Could not delete.");
    } catch (err) {
      alert("Error deleting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="p-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors theme-transition"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
    </button>
  );
}