'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import {
  Plus, Trash2, Loader2, ChevronRight, Edit2, Check, X,
  UtensilsCrossed, Tag, ToggleLeft, ToggleRight, ArrowLeft,
  ChevronDown, ChevronUp, GitBranch, Layers, Save,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Papa from 'papaparse';

/* ═══════════════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════════════ */

type FoodType = 'VEG' | 'NON_VEG' | 'EGG' | 'LIQUOR';
type TaxType = 'GST' | 'VAT' | 'NONE';

interface TaxSlab {
  id: string;
  name: string;
  taxType: TaxType;
  totalRate: number;
  cgstRate?: number | null;
  sgstRate?: number | null;
  vatRate?: number | null;
  isActive: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
  hotelId: string;
  parentId: string | null;
  sortOrder: number;
}

// Nested option — leaf level; has minSelect/maxSelect
// Nested option — leaf level; has minSelect/maxSelect
// Nested option — leaf level; min/max now on parent group
interface NestedOption {
  id: string;
  name: string;
  price: number;
  nestedOptionGroupId: string;
}

// Nested option group — owns minSelect/maxSelect (hotel owner configures)
interface NestedOptionGroup {
  id: string;
  name: string;
  parentOptionId: string;
  minSelect: number;
  maxSelect: number;
  options: NestedOption[];
}

// Option — no longer owns min/max; those are on the parent OptionGroup
interface Option {
  id: string;
  name: string;
  price: number;
  isDefault: boolean;
  isActive: boolean;
  optionGroupId: string;
  nestedOptionGroups: NestedOptionGroup[];
}

// Option group — owns minSelect/maxSelect (default 1/1 = pick exactly one)
interface OptionGroup {
  id: string;
  name: string;
  isRequired: boolean;
  sortOrder: number;
  minSelect: number;
  maxSelect: number;
  itemId: string;
  options: Option[];
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  basePrice: number;
  foodType: FoodType;
  shortCode?: string;
  itemCode?: string;
  isAvailable: boolean;
  isTaxInclusive: boolean;
  categoryId: string;
  hotelId: string;
  taxes: { id: string; taxId: string; tax: TaxSlab }[];
  optionGroups: OptionGroup[];
}

/* ═══════════════════════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════════════════════ */

const FOOD_DOT: Record<FoodType, string> = {
  VEG: 'bg-emerald-400',
  NON_VEG: 'bg-red-400',
  EGG: 'bg-yellow-400',
  LIQUOR: 'bg-purple-400',
};
const FOOD_BADGE: Record<FoodType, string> = {
  VEG: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
  NON_VEG: 'text-red-400    border-red-500/40     bg-red-500/10',
  EGG: 'text-yellow-400 border-yellow-500/40  bg-yellow-500/10',
  LIQUOR: 'text-purple-400 border-purple-500/40  bg-purple-500/10',
};

/* ─── Tax helper ─────────────────────────────────────────── */
// Formats the applied taxes on a menu item for display.
// Correctly reads cgstRate/sgstRate for GST and vatRate for VAT.
function formatTaxLabel(t: { tax: TaxSlab }): string {
  const tx = t.tax;
  if (tx.taxType === 'GST') {
    const cgst = tx.cgstRate ?? 0;
    const sgst = tx.sgstRate ?? 0;
    return `${tx.name}: CGST ${cgst}% + SGST ${sgst}% = ${cgst + sgst}%`;
  }
  if (tx.taxType === 'VAT') {
    const vat = tx.vatRate ?? 0;
    return `${tx.name}: VAT ${vat}%`;
  }
  return tx.name;
}

/* ═══════════════════════════════════════════════════════════
   SMALL SHARED COMPONENTS
═══════════════════════════════════════════════════════════ */

function InlineEdit({ value, onSave, className = '' }: {
  value: string; onSave: (v: string) => Promise<void>; className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  const [saving, setSaving] = useState(false);

  async function commit() {
    if (!val.trim() || val === value) { setEditing(false); setVal(value); return; }
    setSaving(true);
    await onSave(val.trim());
    setSaving(false); setEditing(false);
  }

  if (!editing) return (
    <span className={`cursor-pointer hover:text-blue-300 transition-colors group/ie ${className}`}
      onClick={() => setEditing(true)}>
      {value}
      <Edit2 className="inline w-3 h-3 ml-1 opacity-0 group-hover/ie:opacity-30 transition-opacity" />
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1">
      <input autoFocus value={val} onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setEditing(false); setVal(value); } }}
        className={`bg-slate-800 border border-blue-500 rounded px-2 py-0.5 text-white outline-none text-sm ${className}`} />
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); commit(); }}
        disabled={saving}
        className="text-emerald-400 hover:text-emerald-300"
      >
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditing(false);
          setVal(value);
        }}
        className="text-slate-500 hover:text-red-400"
      >
      </button>
    </span>
  );
}

function PriceEdit({ value, onSave }: { value: number; onSave: (v: number) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value.toString());
  const [saving, setSaving] = useState(false);

  async function commit() {
    setSaving(true);
    await onSave(parseFloat(val) || 0);
    setSaving(false); setEditing(false);
  }

  if (!editing) return (
    <span onClick={() => setEditing(true)}
      className="text-xs text-emerald-400 cursor-pointer hover:text-emerald-300 tabular-nums min-w-[2.5rem] inline-block">
      {value.toFixed(2)}
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1">
      <input autoFocus type="number" value={val} onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
        className="w-16 bg-slate-800 border border-emerald-500 rounded px-1.5 py-0.5 text-emerald-400 text-xs outline-none" />
      <button onClick={commit} disabled={saving} className="text-emerald-400">
        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
      </button>
    </span>
  );
}

function NumEdit({ value, label, onSave }: { value: number; label: string; onSave: (v: number) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const safeValue = typeof value === 'number' ? value : 1;
  const [val, setVal] = useState(safeValue.toString());
  const [saving, setSaving] = useState(false);

  async function commit() {
    setSaving(true);
    await onSave(parseInt(val) || 1);
    setSaving(false); setEditing(false);
  }

  if (!editing) return (
    <button onClick={() => setEditing(true)}
      className="text-[10px] text-slate-500 hover:text-slate-600 dark:text-slate-300 tabular-nums transition-colors">
      {label} {safeValue}
    </button>
  );
  return (
    <span className="inline-flex items-center gap-1">
      <span className="text-[10px] text-slate-500">{label}</span>
      <input autoFocus type="number" min="1" value={val} onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
        className="w-10 bg-slate-800 border border-blue-500 rounded px-1.5 py-0.5 text-white text-xs outline-none" />
      <button onClick={commit} disabled={saving} className="text-emerald-400">
        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
      </button>
    </span>
  );
}

function Confirm({ label, onYes, onNo }: { label?: string; onYes: () => void; onNo: () => void }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label && <span className="text-xs text-red-400">{label}</span>}
      <button onClick={onYes} className="text-[10px] bg-red-500 hover:bg-red-400 text-white px-2 py-0.5 rounded font-medium">Yes</button>
      <button onClick={onNo} className="text-[10px] bg-slate-700 hover:bg-slate-600 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded">No</button>
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   ITEM FORM MODAL  (add / edit)
   Includes corrected tax display: shows CGST+SGST for GST,
   VAT for VAT — never "undefined"
═══════════════════════════════════════════════════════════ */

function ItemFormModal({ hotelId, categoryId, taxes, item, onClose, onSaved }: {
  hotelId: string; categoryId: string; taxes: TaxSlab[];
  item?: MenuItem | null; onClose: () => void; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: item?.name || '',
    description: item?.description || '',
    basePrice: item?.basePrice?.toString() || '0',
    foodType: (item?.foodType || 'VEG') as FoodType,
    shortCode: item?.shortCode || '',
    itemCode: item?.itemCode || '',
    isTaxInclusive: item?.isTaxInclusive || false,
  });
  const [selectedTaxIds, setSelectedTaxIds] = useState<string[]>(
    item?.taxes?.map(t => t.taxId) ?? []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function toggleTax(id: string) {
    setSelectedTaxIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }

  /* Build a readable label for each tax slab option in the pill list */
  function taxPillLabel(tax: TaxSlab): string {
    if (tax.taxType === 'GST') {
      const cgst = tax.cgstRate ?? 0;
      const sgst = tax.sgstRate ?? 0;
      return `${tax.name} — CGST ${cgst}% + SGST ${sgst}% (${cgst + sgst}% total)`;
    }
    if (tax.taxType === 'VAT') {
      return `${tax.name} — VAT ${tax.vatRate ?? 0}%`;
    }
    return tax.name;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Name is required'); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        ...form,
        hotelId,
        categoryId,
        taxIds: selectedTaxIds,
        basePrice: parseFloat(form.basePrice) || 0,
      };
      const res = await fetchWithAuth(
        item ? `/api/menu/items/${item.id}` : `/api/menu/items`,
        { method: item ? 'PUT' : 'POST', body: JSON.stringify(payload) }
      );
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Save failed'); }
      onSaved(); onClose();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">

        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{item ? 'Edit Item' : 'Add Menu Item'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900 dark:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-3 text-sm">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Item Name *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500 transition-colors"
              placeholder="e.g. Paneer Butter Masala" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500 resize-none"
              rows={2} placeholder="Optional" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Base Price (₹) *</label>
              <input type="number" min="0" step="0.5" value={form.basePrice}
                onChange={e => setForm({ ...form, basePrice: e.target.value })}
                className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Food Type *</label>
              <select value={form.foodType} onChange={e => setForm({ ...form, foodType: e.target.value as FoodType })}
                className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500">
                <option value="VEG">Veg</option>
                <option value="NON_VEG">Non-Veg</option>
                <option value="EGG">Egg</option>
                <option value="LIQUOR">Liquor</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Short Code</label>
              <input type="text" value={form.shortCode} onChange={e => setForm({ ...form, shortCode: e.target.value })}
                className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500" placeholder="PBM" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Item Code</label>
              <input type="text" value={form.itemCode} onChange={e => setForm({ ...form, itemCode: e.target.value })}
                className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-white outline-none focus:border-blue-500" placeholder="M001" />
            </div>
          </div>

          {/* ── Tax pills — shows correct CGST/SGST or VAT ── */}
          {taxes.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Apply Taxes</label>
              <div className="space-y-2">
                {taxes.map(tax => (
                  <button key={tax.id} type="button" onClick={() => toggleTax(tax.id)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border transition-all text-sm ${selectedTaxIds.includes(tax.id)
                      ? 'bg-blue-500/15 border-blue-500/60 text-blue-300'
                      : 'bg-slate-800/60 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-500'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{tax.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${tax.taxType === 'GST'
                        ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
                        {tax.taxType}
                      </span>
                    </div>
                    {/* ── Correct rate display ── */}
                    <div className="mt-1 text-xs text-slate-500">
                      {tax.taxType === 'GST' && (
                        <>CGST {tax.cgstRate ?? 0}% + SGST {tax.sgstRate ?? 0}% = <span className="text-slate-600 dark:text-slate-300 font-medium">{(tax.cgstRate ?? 0) + (tax.sgstRate ?? 0)}% total</span></>
                      )}
                      {tax.taxType === 'VAT' && (
                        <>VAT <span className="text-slate-600 dark:text-slate-300 font-medium">{tax.vatRate ?? 0}%</span></>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button type="button" onClick={() => setForm({ ...form, isTaxInclusive: !form.isTaxInclusive })}
            className="flex items-center gap-3">
            {form.isTaxInclusive
              ? <ToggleRight className="w-5 h-5 text-blue-400" />
              : <ToggleLeft className="w-5 h-5 text-slate-500" />}
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {form.isTaxInclusive ? 'Tax inclusive pricing' : 'Tax exclusive pricing'}
            </span>
          </button>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2.5 rounded-lg font-medium disabled:opacity-50 hover:shadow-lg hover:shadow-blue-500/20 transition-all">
              {saving
                ? <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Saving…</span>
                : (item ? 'Update Item' : 'Add Item')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   NESTED OPTION GROUP PANEL
   – No minSelect/maxSelect (compulsory)
   – NestedOptions have minSelect/maxSelect
═══════════════════════════════════════════════════════════ */

function NestedOptionGroupPanel({ group, onRefresh }: { group: NestedOptionGroup; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [editName, setEditName] = useState(false);
  const [nameVal, setNameVal] = useState(group.name);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const [deletingOptId, setDeletingOptId] = useState<string | null>(null);

  // Add nested option state
  const [addName, setAddName] = useState('');
  const [addPrice, setAddPrice] = useState('0');
  const [adding, setAdding] = useState(false);

  // Group-level min/max (editable inline)
  const [editMinMax, setEditMinMax] = useState(false);
  const [minVal, setMinVal] = useState((group.minSelect ?? 0).toString());
  const [maxVal, setMaxVal] = useState((group.maxSelect ?? 0).toString());
  const [savingMinMax, setSavingMinMax] = useState(false);

  async function saveMinMax() {
    setSavingMinMax(true);
    await fetchWithAuth(`/api/menu/nested-groups/${group.id}`, {
      method: 'PUT', body: JSON.stringify({ name: nameVal, minSelect: Number(minVal) || 0, maxSelect: Number(maxVal) || 0 })
    });
    setSavingMinMax(false); setEditMinMax(false); onRefresh();
  }

  // Add nested option state
  const [addOptName, setAddOptName] = useState('');
  const [addOptPrice, setAddOptPrice] = useState('0');
  const [addingOpt, setAddingOpt] = useState(false);

  async function saveName() {
    await fetchWithAuth(`/api/menu/nested-groups/${group.id}`, {
      method: 'PUT', body: JSON.stringify({ name: nameVal })
    });
    setEditName(false); onRefresh();
  }

  async function deleteGroup() {
    await fetchWithAuth(`/api/menu/nested-groups/${group.id}`, { method: 'DELETE' });
    onRefresh();
  }

  async function addNestedOption(e: React.FormEvent) {
    e.preventDefault();
    if (!addName.trim()) return;
    setAdding(true);
    await fetchWithAuth(`/api/menu/nested-groups/${group.id}/nested-options`, {
      method: 'POST',
      body: JSON.stringify({ name: addName.trim(), price: parseFloat(addPrice) || 0 })
    });
    setAddName(''); setAddPrice('0');
    setAdding(false); onRefresh();
  }

  async function updateNestedOption(opt: NestedOption, patch: Partial<NestedOption>) {
    await fetchWithAuth(`/api/menu/nested-options/${opt.id}`, {
      method: 'PUT', body: JSON.stringify({ name: opt.name, price: opt.price, ...patch })
    });
    onRefresh();
  }

  async function deleteNestedOption(id: string) {
    await fetchWithAuth(`/api/menu/nested-options/${id}`, { method: 'DELETE' });
    setDeletingOptId(null); onRefresh();
  }

  return (
    <div className="border border-slate-300 dark:border-slate-700/50 rounded-lg bg-white dark:bg-slate-900/40 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2">
        <GitBranch className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />

        {editName ? (
          <span className="flex items-center gap-1 flex-1">
            <input value={nameVal} onChange={e => setNameVal(e.target.value)}
              className="flex-1 bg-slate-800 border border-violet-500 rounded px-2 py-0.5 text-white text-sm outline-none min-w-0" />
            <button onClick={saveName} className="text-emerald-400"><Check className="w-3.5 h-3.5" /></button>
            <button onClick={() => { setEditName(false); setNameVal(group.name); }} className="text-slate-500"><X className="w-3.5 h-3.5" /></button>
          </span>
        ) : (
          <span className="flex-1 text-sm font-medium text-violet-300 truncate">{group.name}</span>
        )}

        {/* min/max on group — inline edit */}
        {editMinMax ? (
          <span className="flex items-center gap-1 flex-shrink-0">
            <span className="text-[10px] text-slate-500">Min</span>
            <input type="number" min="1" value={minVal} onChange={e => setMinVal(e.target.value)}
              className="w-10 bg-slate-800 border border-violet-500 rounded px-1.5 py-0.5 text-white text-xs outline-none" />
            <span className="text-[10px] text-slate-500">Max</span>
            <input type="number" min="1" value={maxVal} onChange={e => setMaxVal(e.target.value)}
              className="w-10 bg-slate-800 border border-violet-500 rounded px-1.5 py-0.5 text-white text-xs outline-none" />
            <button onClick={saveMinMax} disabled={savingMinMax} className="text-emerald-400">
              {savingMinMax ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
            </button>
            <button onClick={() => setEditMinMax(false)} className="text-slate-500"><X className="w-3 h-3" /></button>
          </span>
        ) : (
          <button onClick={() => setEditMinMax(true)}
            className="text-[10px] text-slate-500 hover:text-violet-400 flex-shrink-0 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 transition-colors">
            {group.minSelect === group.maxSelect ? `Pick ${group.minSelect}` : `Pick ${group.minSelect}–${group.maxSelect}`}
          </button>
        )}
        <span className="text-[10px] text-slate-600 flex-shrink-0">{group.options.length} opts</span>

        {!editName && (
          <>
            <button onClick={() => setEditName(true)} className="p-1 text-slate-600 hover:text-blue-400"><Edit2 className="w-3 h-3" /></button>
            {deletingGroup
              ? <Confirm label="Delete?" onYes={deleteGroup} onNo={() => setDeletingGroup(false)} />
              : <button onClick={() => setDeletingGroup(true)} className="p-1 text-slate-600 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
            }
          </>
        )}
        <button onClick={() => setExpanded(p => !p)} className="p-1 text-slate-500 hover:text-slate-900 dark:text-white">
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-3 pb-3 pt-2 border-t border-slate-200 dark:border-slate-800/50 space-y-1.5">
              {group.options.length === 0 && (
                <p className="text-xs text-slate-600 py-1">No nested options yet</p>
              )}

              {group.options.map(opt => (
                <div key={opt.id} className="group/nopt flex items-center gap-2 bg-slate-800/40 rounded-lg px-2.5 py-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />

                  <InlineEdit value={opt.name} className="text-sm text-slate-600 dark:text-slate-300 flex-1"
                    onSave={name => updateNestedOption(opt, { name })} />

                  <span className="text-slate-600 text-xs">₹</span>
                  <PriceEdit value={opt.price} onSave={price => updateNestedOption(opt, { price })} />


                  {deletingOptId === opt.id
                    ? <Confirm onYes={() => deleteNestedOption(opt.id)} onNo={() => setDeletingOptId(null)} />
                    : <button onClick={() => setDeletingOptId(opt.id)}
                      className="opacity-0 group-hover/nopt:opacity-100 text-slate-600 hover:text-red-400 transition-all">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  }
                </div>
              ))}

              {/* Add nested option */}
              <form onSubmit={addNestedOption} className="flex items-center gap-1.5 pt-1 flex-wrap">
                <input value={addName} onChange={e => setAddName(e.target.value)} placeholder="Name…"
                  className="flex-1 min-w-[80px] bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-white text-xs outline-none focus:border-violet-500" />
                <span className="text-xs text-slate-500">₹</span>
                <input type="number" min="0" step="0.5" value={addPrice} onChange={e => setAddPrice(e.target.value)}
                  className="w-14 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2 py-1.5 text-white text-xs outline-none focus:border-violet-500" />
                <button type="submit" disabled={adding || !addName.trim()}
                  className="flex items-center gap-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors">
                  {adding ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />} Add
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   OPTION ROW
   – Has minSelect / maxSelect (controls nested selections)
   – Clicking "nested groups" expands them
═══════════════════════════════════════════════════════════ */

function OptionRow({ option, onRefresh }: { option: Option; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [deletingOpt, setDeletingOpt] = useState(false);
  const [addNGName, setAddNGName] = useState('');
  const [addingNG, setAddingNG] = useState(false);

  async function update(patch: Partial<Option>) {
    await fetchWithAuth(`/api/menu/options/${option.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: option.name, price: option.price,
        isDefault: option.isDefault, isActive: option.isActive,
        ...patch
      })
    });
    onRefresh();
  }

  async function deleteOption() {
    await fetchWithAuth(`/api/menu/options/${option.id}`, { method: 'DELETE' });
    onRefresh();
  }

  async function addNestedGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!addNGName.trim()) return;
    setAddingNG(true);
    await fetchWithAuth(`/api/menu/options/${option.id}/nested-groups`, {
      method: 'POST', body: JSON.stringify({ name: addNGName.trim() })
    });
    setAddNGName(''); setAddingNG(false); onRefresh();
  }

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${option.isActive
      ? 'border-slate-300 dark:border-slate-700/60 bg-white dark:bg-slate-900/40'
      : 'border-slate-200 dark:border-slate-800/40 bg-slate-900/10 opacity-50'}`}>

      {/* Option header row */}
      <div className="flex items-center gap-2 px-3 py-2.5 flex-wrap">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />

        {/* Name */}
        <InlineEdit value={option.name} className="text-sm text-slate-200 flex-1 min-w-[80px]"
          onSave={name => update({ name })} />

        {/* Price */}
        <span className="text-xs text-slate-500">+₹</span>
        <PriceEdit value={option.price} onSave={price => update({ price })} />

        {/* Default badge */}
        <button onClick={() => update({ isDefault: !option.isDefault })}
          className={`text-[10px] px-1.5 py-0.5 rounded border transition-all flex-shrink-0 ${option.isDefault
            ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
            : 'bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 hover:text-slate-500 dark:text-slate-400'}`}>
          {option.isDefault ? '★ Default' : '☆'}
        </button>

        {/* Active toggle */}
        <button onClick={() => update({ isActive: !option.isActive })} className="flex-shrink-0">
          {option.isActive
            ? <ToggleRight className="w-4 h-4 text-emerald-400" />
            : <ToggleLeft className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Nested groups expand */}
        <button onClick={() => setExpanded(p => !p)}
          className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-violet-400 transition-colors flex-shrink-0 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5">
          <GitBranch className="w-3 h-3" />
          {option.nestedOptionGroups.length} nested
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {/* Delete */}
        {deletingOpt
          ? <Confirm label="Delete option?" onYes={deleteOption} onNo={() => setDeletingOpt(false)} />
          : <button onClick={() => setDeletingOpt(true)} className="text-slate-600 hover:text-red-400 flex-shrink-0">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        }
      </div>

      {/* Nested option groups */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 pb-3 pt-2 border-t border-slate-200 dark:border-slate-800/50 space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <GitBranch className="w-3 h-3 text-violet-400" />
                <span className="text-xs font-semibold text-violet-300">Nested Groups</span>
                <span className="text-[10px] text-slate-600">(compulsory — customer must pick from each)</span>
              </div>

              {option.nestedOptionGroups.length === 0 && (
                <p className="text-xs text-slate-600 pl-1">No nested groups yet</p>
              )}
              {option.nestedOptionGroups.map(ng => (
                <NestedOptionGroupPanel key={ng.id} group={ng} onRefresh={onRefresh} />
              ))}

              {/* Add nested group */}
              <form onSubmit={addNestedGroup} className="flex items-center gap-2 pt-1">
                <input value={addNGName} onChange={e => setAddNGName(e.target.value)}
                  placeholder="Nested group name (e.g. Sauce, Add-ons)…"
                  className="flex-1 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none focus:border-violet-500 transition-colors" />
                <button type="submit" disabled={addingNG || !addNGName.trim()}
                  className="flex items-center gap-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors flex-shrink-0">
                  {addingNG ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                  Add Group
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   OPTION GROUP PANEL
   – Radio: pick exactly 1 option (no minSelect/maxSelect here)
   – isRequired = must the group be answered
═══════════════════════════════════════════════════════════ */

function OptionGroupPanel({ group, onRefresh }: { group: OptionGroup; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(true);
  const [editingGroup, setEditingGroup] = useState(false);
  const [groupForm, setGroupForm] = useState({
    name: group.name, isRequired: group.isRequired,
    minSelect: group.minSelect ?? 1, maxSelect: group.maxSelect ?? 1,
  });
  const [savingGroup, setSavingGroup] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const [addOptName, setAddOptName] = useState('');
  const [addOptPrice, setAddOptPrice] = useState('0');
  const [addOptMin, setAddOptMin] = useState('1');
  const [addOptMax, setAddOptMax] = useState('1');
  const [addingOpt, setAddingOpt] = useState(false);

  async function saveGroup() {
    setSavingGroup(true);
    await fetchWithAuth(`/api/menu/option-groups/${group.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: groupForm.name,
        isRequired: groupForm.isRequired,
        minSelect: groupForm.minSelect,
        maxSelect: groupForm.maxSelect,
      })
    });
    setSavingGroup(false); setEditingGroup(false); onRefresh();
  }

  async function deleteGroup() {
    await fetchWithAuth(`/api/menu/option-groups/${group.id}`, { method: 'DELETE' });
    onRefresh();
  }

  async function addOption(e: React.FormEvent) {
    e.preventDefault();
    if (!addOptName.trim()) return;
    setAddingOpt(true);
    await fetchWithAuth(`/api/menu/option-groups/${group.id}/options`, {
      method: 'POST',
      body: JSON.stringify({
        name: addOptName.trim(),
        price: parseFloat(addOptPrice) || 0,
      })
    });
    setAddOptName(''); setAddOptPrice('0');
    setAddingOpt(false); onRefresh();
  }

  const activeOptions = group.options.filter((o: any) => !o.deletedAt);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900/50">

      {/* Group header */}
      <div className={`flex items-center gap-3 px-4 py-3 ${editingGroup ? 'bg-slate-800/80' : 'bg-slate-800/40'}`}>
        <Layers className="w-4 h-4 text-blue-400 flex-shrink-0" />

        {editingGroup ? (
          <div className="flex items-center gap-2 flex-1 flex-wrap">
            <input value={groupForm.name} onChange={e => setGroupForm({ ...groupForm, name: e.target.value })}
              className="bg-slate-700 border border-blue-500 rounded px-2.5 py-1 text-white text-sm outline-none min-w-[120px]" />
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" checked={groupForm.isRequired}
                onChange={e => setGroupForm({ ...groupForm, isRequired: e.target.checked })}
                className="accent-blue-500 w-3.5 h-3.5" />
              Required
            </label>
            <span className="text-xs text-slate-500">Min</span>
            <input type="number" min="0" value={groupForm.minSelect}
              onChange={e => setGroupForm({ ...groupForm, minSelect: Number(e.target.value) || 0 })}
              className="w-12 bg-slate-700 border border-blue-500 rounded px-1.5 py-1 text-white text-xs outline-none" />
            <span className="text-xs text-slate-500">Max</span>
            <input type="number" min="0" value={groupForm.maxSelect}
              onChange={e => setGroupForm({ ...groupForm, maxSelect: Number(e.target.value) || 0 })}
              className="w-12 bg-slate-700 border border-blue-500 rounded px-1.5 py-1 text-white text-xs outline-none" />
            <button onClick={saveGroup} disabled={savingGroup}
              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs px-3 py-1 rounded-lg font-medium transition-colors">
              {savingGroup ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
            </button>
            <button onClick={() => setEditingGroup(false)} className="text-slate-500 hover:text-red-400"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer" onClick={() => setExpanded(p => !p)}>
              <span className="font-semibold text-white text-sm truncate">{group.name}</span>
              <span className="text-[10px] bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full border border-slate-600 flex-shrink-0">
                {group.minSelect === group.maxSelect
                  ? `Pick ${group.minSelect}`
                  : `Pick ${group.minSelect}–${group.maxSelect}`}
              </span>
              {group.isRequired && (
                <span className="text-[10px] bg-red-500/20 border border-red-500/40 text-red-400 px-1.5 py-0.5 rounded-full flex-shrink-0">Required</span>
              )}
              <span className="text-[10px] text-slate-600 flex-shrink-0">{activeOptions.length} option{activeOptions.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button onClick={() => setEditingGroup(true)} className="p-1.5 text-slate-500 hover:text-blue-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {deletingGroup
                ? <Confirm label="Delete group + all options?" onYes={deleteGroup} onNo={() => setDeletingGroup(false)} />
                : <button onClick={() => setDeletingGroup(true)} className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              }
              <button onClick={() => setExpanded(p => !p)} className="p-1.5 text-slate-500 hover:text-white rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Options body */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="p-4 space-y-2">
              {activeOptions.length === 0 && (
                <div className="text-xs text-slate-600 text-center py-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                  No options yet — add below
                </div>
              )}
              {activeOptions.map(opt => (
                <OptionRow key={opt.id} option={opt} onRefresh={onRefresh} />
              ))}

              {/* Add option */}
              <div className="pt-2">
                <p className="text-xs text-slate-600 mb-2">
                  Add Option — <span className="text-slate-500">name + price only; selection limits are set on the group above</span>
                </p>
                <form onSubmit={addOption} className="flex items-center gap-1.5 flex-wrap">
                  <input value={addOptName} onChange={e => setAddOptName(e.target.value)}
                    placeholder="Option name (e.g. Large, Extra Spicy)…"
                    className="flex-1 min-w-[120px] bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500 transition-colors" />
                  <span className="text-xs text-slate-500">+₹</span>
                  <input type="number" min="0" step="0.5" value={addOptPrice} onChange={e => setAddOptPrice(e.target.value)}
                    className="w-16 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-2 text-white text-sm outline-none focus:border-blue-500" />
                  <button type="submit" disabled={addingOpt || !addOptName.trim()}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm px-3 py-2 rounded-lg font-medium transition-colors flex-shrink-0">
                    {addingOpt ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    Add Option
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ITEM DETAIL PANEL  (right column)
═══════════════════════════════════════════════════════════ */

function ItemDetailPanel({ item, taxes, onBack, onItemUpdated }: {
  item: MenuItem; taxes: TaxSlab[]; onBack: () => void; onItemUpdated: () => void;
}) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [addGroupForm, setAddGroupForm] = useState({ name: '', isRequired: false });
  const [addingGroup, setAddingGroup] = useState(false);
  const [showAddGroup, setShowAddGroup] = useState(false);

  async function addOptionGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!addGroupForm.name.trim()) return;
    setAddingGroup(true);
    await fetchWithAuth(`/api/menu/items/${item.id}/option-groups`, {
      method: 'POST',
      body: JSON.stringify({ name: addGroupForm.name.trim(), isRequired: addGroupForm.isRequired })
    });
    setAddGroupForm({ name: '', isRequired: false });
    setAddingGroup(false); setShowAddGroup(false); onItemUpdated();
  }

  const activeGroups = item.optionGroups.filter((g: any) => !g.deletedAt);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Item header */}
      <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-800 bg-slate-900/60 px-5 py-3">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${FOOD_DOT[item.foodType]}`} />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white truncate">{item.name}</h3>
            <div className="flex items-center gap-2 flex-wrap mt-0.5">
              <span className="text-emerald-400 text-sm font-semibold">₹{item.basePrice.toFixed(2)}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${FOOD_BADGE[item.foodType]}`}>
                {item.foodType.replace('_', '-')}
              </span>
              {/* ── Fixed tax display: never shows undefined ── */}
              {item.taxes.map(t => (
                <span key={t.id} className="text-[10px] text-slate-500">{formatTaxLabel(t)}</span>
              ))}
              {item.shortCode && (
                <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded font-mono">{item.shortCode}</span>
              )}
              {!item.isAvailable && (
                <span className="text-[10px] bg-red-500/10 border border-red-500/30 text-red-400 px-1.5 py-0.5 rounded">Unavailable</span>
              )}
            </div>
          </div>
          <button onClick={() => setShowEditModal(true)}
            className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </button>
        </div>
      </div>

      {/* Option groups */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            <h4 className="font-semibold text-white text-sm">Option Groups</h4>
            <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">{activeGroups.length}</span>
          </div>
          <button onClick={() => setShowAddGroup(p => !p)}
            className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-blue-500/20 hover:shadow-lg text-white px-3 py-1.5 rounded-lg font-medium transition-all">
            <Plus className="w-3.5 h-3.5" /> Add Group
          </button>
        </div>

        {/* Add group form */}
        <AnimatePresence>
          {showAddGroup && (
            <motion.form initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} onSubmit={addOptionGroup}
              className="bg-slate-800/60 border border-blue-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <Layers className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-semibold text-blue-300">New Option Group</span>
                <span className="text-xs text-slate-500">— Radio style, customer picks exactly 1</span>
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Group Name *</label>
                <input value={addGroupForm.name} onChange={e => setAddGroupForm({ ...addGroupForm, name: e.target.value })}
                  placeholder="e.g. Size, Spice Level, Crust Type"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500 transition-colors"
                  required />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={addGroupForm.isRequired}
                  onChange={e => setAddGroupForm({ ...addGroupForm, isRequired: e.target.checked })}
                  className="accent-blue-500 w-4 h-4" />
                <span className="text-sm text-slate-600 dark:text-slate-300">Required — customer must choose before ordering</span>
              </label>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowAddGroup(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-600 dark:text-slate-300 py-2 rounded-lg text-sm font-medium">Cancel</button>
                <button type="submit" disabled={addingGroup || !addGroupForm.name.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 disabled:opacity-40 text-white py-2 rounded-lg text-sm font-medium hover:shadow-blue-500/20 hover:shadow-lg transition-all">
                  {addingGroup ? <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Adding…</span>
                    : 'Create Group'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {activeGroups.length === 0 && !showAddGroup && (
          <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center">
            <Layers className="w-8 h-8 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">No option groups yet</p>
            <p className="text-slate-600 text-xs mt-1 max-w-xs mx-auto">
              Groups let customers customise — e.g. Size (S/M/L), Spice Level, etc.
              Each group is radio-style (pick exactly 1).
            </p>
          </div>
        )}

        <div className="space-y-3">
          {activeGroups.map(group => (
            <OptionGroupPanel key={group.id} group={group} onRefresh={onItemUpdated} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showEditModal && (
          <ItemFormModal
            hotelId={item.hotelId} categoryId={item.categoryId}
            taxes={taxes} item={item}
            onClose={() => setShowEditModal(false)}
            onSaved={onItemUpdated}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════ */

export default function MenuPage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [taxes, setTaxes] = useState<TaxSlab[]>([]);
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);

  const [newCatName, setNewCatName] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [importingCsv, setImportingCsv] = useState(false);
  const [updatingTax, setUpdatingTax] = useState(false);

  /* ── Loaders ── */

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingCsv(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results: any) => {
        try {
          const rows = results.data as any[];
          const itemsMap = new Map<string, any>();

          for (const row of rows) {
            const catName = row['Category']?.trim();
            const itemName = row['Item Name']?.trim();
            if (!catName || !itemName) continue;

            const itemKey = `${catName}|${itemName}`;
            if (!itemsMap.has(itemKey)) {
              itemsMap.set(itemKey, {
                categoryName: catName,
                name: itemName,
                basePrice: parseFloat(row['Base Price']) || 0,
                foodType: row['Food Type']?.trim().toUpperCase() || 'VEG',
                shortCode: row['Short Code']?.trim() || null,
                optionGroups: []
              });
            }

            const item = itemsMap.get(itemKey);
            const ogName = row['Option Group Name']?.trim();

            if (ogName) {
              let og = item.optionGroups.find((g: any) => g.name === ogName);
              if (!og) {
                const reqStr = String(row['Is Required?']).trim().toUpperCase();
                og = {
                  name: ogName,
                  isRequired: reqStr === 'YES' || reqStr === 'TRUE',
                  options: []
                };
                item.optionGroups.push(og);
              }

              const optName = row['Option Name']?.trim();
              if (optName) {
                let opt = og.options.find((o: any) => o.name === optName);
                if (!opt) {
                  opt = {
                    name: optName,
                    price: parseFloat(row['Option Price']) || 0,
                    nestedGroups: []
                  };
                  og.options.push(opt);
                }

                const ngName = row['Nested Group Name']?.trim();
                if (ngName) {
                  let ng = opt.nestedGroups.find((n: any) => n.name === ngName);
                  if (!ng) {
                    ng = {
                      name: ngName,
                      minSelect: row['Nested Min'] ? parseInt(row['Nested Min']) : 0,
                      maxSelect: row['Nested Max'] ? parseInt(row['Nested Max']) : 0,
                      options: []
                    };
                    opt.nestedGroups.push(ng);
                  }

                  const noName = row['Nested Option Name']?.trim();
                  if (noName) {
                    ng.options.push({
                      name: noName,
                      price: parseFloat(row['Nested Option Price']) || 0
                    });
                  }
                }
              }
            }
          }

          const itemsToSave = Array.from(itemsMap.values());
          if (itemsToSave.length === 0) {
            throw new Error("No valid data found in CSV. Please check the columns.");
          }

          const res = await fetchWithAuth('/api/menu/bulk-import', {
            method: 'POST',
            body: JSON.stringify({ hotelId, items: itemsToSave })
          });

          if (!res.ok) throw new Error('Failed to import CSV');

          setSelectedCatId(null);
          setSelectedItem(null);
          await loadCategories();
          alert('CSV imported successfully!');
        } catch (err: any) {
          console.error(err);
          alert(`Error importing CSV: ${err.message}`);
        } finally {
          setImportingCsv(false);
          if (e.target) e.target.value = '';
        }
      },
      error: (error: any) => {
        setImportingCsv(false);
        alert(`Failed to parse CSV: ${error.message}`);
        if (e.target) e.target.value = '';
      }
    });
  }

  async function toggleGlobalTaxInclusive(isInclusive: boolean) {
    if (!confirm(`Are you sure you want to set ALL menu items to tax ${isInclusive ? 'inclusive' : 'exclusive'}?`)) return;
    setUpdatingTax(true);
    try {
      const res = await fetchWithAuth('/api/menu/bulk-tax-inclusive', {
        method: 'PUT',
        body: JSON.stringify({ hotelId, isTaxInclusive: isInclusive })
      });
      if (!res.ok) throw new Error('Failed to update tax configuration');

      if (selectedCatId) await loadItems(selectedCatId);
      alert(`All items are now tax ${isInclusive ? 'inclusive' : 'exclusive'}.`);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingTax(false);
    }
  }

  const loadCategories = useCallback(async () => {
    const res = await fetchWithAuth(`/api/menu/categories/${hotelId}`);
    if (res.ok) setCategories(await res.json());
  }, [hotelId]);

  const loadTaxes = useCallback(async () => {
    const res = await fetchWithAuth(`/api/hotel/${hotelId}/taxes`);
    if (res.ok) setTaxes(await res.json());
  }, [hotelId]);

  const loadItems = useCallback(async (catId: string) => {
    setItemsLoading(true);
    try {
      const res = await fetchWithAuth(`/api/menu/items/${catId}`);
      if (res.ok) {
        const data: MenuItem[] = await res.json();
        setItems(data);
        // keep the detail panel in sync
        if (selectedItem) {
          const fresh = data.find(i => i.id === selectedItem.id);
          setSelectedItem(fresh ?? null);
        }
      }
    } finally { setItemsLoading(false); }
  }, [selectedItem]);

  useEffect(() => {
    if (!hotelId) return;
    Promise.all([loadCategories(), loadTaxes()]).finally(() => setLoading(false));
  }, [hotelId]);

  useEffect(() => {
    if (selectedCatId) loadItems(selectedCatId);
    else { setItems([]); setSelectedItem(null); }
  }, [selectedCatId]);

  /* ── Category CRUD ── */

  async function addCategory() {
    if (!newCatName.trim()) return;
    setAddingCat(true);
    const res = await fetchWithAuth('/api/menu/categories', {
      method: 'POST', body: JSON.stringify({ hotelId, name: newCatName.trim() })
    });
    if (res.ok) { setNewCatName(''); await loadCategories(); }
    setAddingCat(false);
  }

  async function renameCategory(id: string, name: string) {
    await fetchWithAuth(`/api/menu/categories/${id}`, { method: 'PUT', body: JSON.stringify({ name }) });
    await loadCategories();
  }

  async function deleteCategory(id: string) {
    await fetchWithAuth(`/api/menu/categories/${id}`, { method: 'DELETE' });
    if (selectedCatId === id) setSelectedCatId(null);
    await loadCategories();
    setDeletingCatId(null);
  }

  /* ── Item CRUD ── */

  async function toggleAvailability(item: MenuItem) {
    await fetchWithAuth(`/api/menu/items/${item.id}/availability`, { method: 'PATCH' });
    if (selectedCatId) await loadItems(selectedCatId);
  }

  async function deleteItem(id: string) {
    await fetchWithAuth(`/api/menu/items/${id}`, { method: 'DELETE' });
    if (selectedItem?.id === id) setSelectedItem(null);
    if (selectedCatId) await loadItems(selectedCatId);
    setDeletingItemId(null);
  }

  const refreshItems = useCallback(() => {
    if (selectedCatId) loadItems(selectedCatId);
  }, [selectedCatId, loadItems]);

  /* ── Render ── */

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-950">
      <div className="w-14 h-14 rounded-full border-4 border-t-blue-500 border-r-purple-500 border-b-transparent border-l-transparent animate-spin" />
    </div>
  );

  const selectedCategory = categories.find(c => c.id === selectedCatId);

  return (
    <div className="h-screen flex flex-col bg-slate-950 overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      {/* Header */}
      <div className="flex-shrink-0 relative z-10 border-b border-slate-200 dark:border-slate-800 bg-slate-950/80 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Menu Management
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {categories.length} categories · {taxes.length} tax slabs
              {selectedCategory && ` · ${selectedCategory.name}: ${items.length} items`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700">
              <button
                onClick={() => toggleGlobalTaxInclusive(true)}
                disabled={updatingTax}
                className="text-xs px-3 py-1.5 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors">
                All Tax Inclusive
              </button>
              <button
                onClick={() => toggleGlobalTaxInclusive(false)}
                disabled={updatingTax}
                className="text-xs px-3 py-1.5 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors">
                All Tax Exclusive
              </button>
            </div>

            <button
              // @ts-ignore
              onClick={() => document.getElementById('csv-upload')?.click()}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded-xl font-medium transition-all border border-slate-700">
              {importingCsv ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />} Import CSV
            </button>
            <input type="file" id="csv-upload" accept=".csv" className="hidden" onChange={handleCsvUpload} />

            {selectedCatId && !selectedItem && (
              <button onClick={() => setShowItemModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg hover:shadow-blue-500/25 text-white text-sm px-4 py-2 rounded-xl font-medium transition-all">
                <Plus className="w-4 h-4" /> Add Item
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3-column body */}
      <div className="flex-1 flex overflow-hidden relative z-10">

        {/* Col 1: Categories */}
        <div className="w-56 flex-shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-950/60">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800/50">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2.5 px-1">
              <Tag className="w-3.5 h-3.5" /> CATEGORIES
            </div>
            <div className="flex gap-1.5">
              <input value={newCatName} onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCategory()}
                placeholder="New category…"
                className="flex-1 bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none focus:border-blue-500 min-w-0" />
              <button onClick={addCategory} disabled={addingCat || !newCatName.trim()}
                className="bg-blue-500 hover:bg-blue-400 disabled:opacity-40 text-white rounded-lg p-1.5 flex-shrink-0">
                {addingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {categories.length === 0 && <p className="text-center text-xs text-slate-700 py-6">No categories</p>}
            {categories.map(cat => (
              <div key={cat.id} className="group/cat relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => { setSelectedCatId(cat.id); setSelectedItem(null); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setSelectedCatId(cat.id);
                      setSelectedItem(null);
                    }
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2 transition-all text-sm cursor-pointer"
                >
                  <InlineEdit
                    value={cat.name}
                    onSave={v => renameCategory(cat.id, v)}
                    className="flex-1 truncate text-sm"
                  />
                </div>

                {deletingCatId === cat.id ? (
                  <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-slate-800 border border-red-500/30 rounded-lg p-2 shadow-xl">
                    <p className="text-slate-600 dark:text-slate-300 text-xs mb-2">Delete and soft-delete all items?</p>
                    <div className="flex gap-1.5">
                      <button onClick={() => deleteCategory(cat.id)}
                        className="flex-1 bg-red-500 hover:bg-red-400 text-white rounded py-1 text-xs font-medium">Delete</button>
                      <button onClick={() => setDeletingCatId(null)}
                        className="flex-1 bg-slate-700 text-slate-600 dark:text-slate-300 rounded py-1 text-xs">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setDeletingCatId(cat.id)}
                    className="absolute right-8 top-1/2 -translate-y-1/2 opacity-0 group-hover/cat:opacity-100 text-slate-600 hover:text-red-400 p-1 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Col 2: Items */}
        <div className={`flex flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-950/40 transition-all duration-300 ${selectedItem ? 'w-72 flex-shrink-0' : 'flex-1'}`}>
          {!selectedCatId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <UtensilsCrossed className="w-10 h-10 text-slate-800 mb-3" />
              <p className="text-slate-600 text-sm">Select a category from the left</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800/50 flex-shrink-0">
                <div>
                  <span className="font-semibold text-white text-sm">{selectedCategory?.name}</span>
                  <span className="text-slate-600 text-xs ml-2">
                    {itemsLoading ? '…' : `${items.length} item${items.length !== 1 ? 's' : ''}`}
                  </span>
                </div>
                {selectedItem && (
                  <button onClick={() => setShowItemModal(true)}
                    className="p-1.5 bg-blue-500 hover:bg-blue-400 text-white rounded-lg transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {itemsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-center">
                    <UtensilsCrossed className="w-8 h-8 text-slate-800 mb-2" />
                    <p className="text-slate-600 text-sm">No items yet</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {items.map(item => (
                      <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        onClick={() => setSelectedItem(item)}
                        className={`group/item relative cursor-pointer rounded-xl border p-3 transition-all ${selectedItem?.id === item.id
                          ? 'bg-blue-500/10 border-blue-500/50'
                          : item.isAvailable
                            ? 'bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-600 hover:bg-white dark:bg-slate-900'
                            : 'bg-slate-900/20 border-slate-200 dark:border-slate-800/40 opacity-50'}`}>
                        <div className="flex items-start gap-2">
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${FOOD_DOT[item.foodType]}`} />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-medium text-white truncate block">{item.name}</span>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="text-emerald-400 text-xs font-semibold">₹{item.basePrice.toFixed(2)}</span>
                              {item.optionGroups.filter((g: any) => !g.deletedAt).length > 0 && (
                                <span className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                                  {item.optionGroups.filter((g: any) => !g.deletedAt).length} group{item.optionGroups.filter((g: any) => !g.deletedAt).length !== 1 ? 's' : ''}
                                </span>
                              )}
                              {/* Tax display — correct rates */}
                              {item.taxes.map(t => (
                                <span key={t.id} className="text-[10px] text-slate-600">
                                  {t.tax.taxType === 'GST'
                                    ? `GST ${(t.tax.cgstRate ?? 0) + (t.tax.sgstRate ?? 0)}%`
                                    : `VAT ${t.tax.vatRate ?? 0}%`}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 mt-1 transition-all ${selectedItem?.id === item.id ? 'text-blue-400 rotate-90' : 'text-slate-700'}`} />
                        </div>

                        {/* Hover quick actions */}
                        <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                          <button onClick={e => { e.stopPropagation(); toggleAvailability(item); }}
                            className="p-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded">
                            {item.isAvailable ? <ToggleRight className="w-3.5 h-3.5 text-emerald-400" /> : <ToggleLeft className="w-3.5 h-3.5 text-slate-500" />}
                          </button>
                          {deletingItemId === item.id ? (
                            <span className="flex gap-1" onClick={e => e.stopPropagation()}>
                              <button onClick={() => deleteItem(item.id)} className="bg-red-500 text-white rounded px-1.5 py-0.5 text-[10px] font-medium">Del</button>
                              <button onClick={() => setDeletingItemId(null)} className="bg-slate-700 text-slate-600 dark:text-slate-300 rounded px-1.5 py-0.5 text-[10px]">No</button>
                            </span>
                          ) : (
                            <button onClick={e => { e.stopPropagation(); setDeletingItemId(item.id); }}
                              className="p-1 bg-slate-800 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </>
          )}
        </div>

        {/* Col 3: Item detail */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div key={selectedItem.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }} className="flex-1 overflow-hidden">
              <ItemDetailPanel
                item={selectedItem} taxes={taxes}
                onBack={() => setSelectedItem(null)}
                onItemUpdated={refreshItems}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {selectedCatId && !selectedItem && items.length > 0 && (
          <div className="hidden lg:flex flex-1 items-center justify-center text-center">
            <div>
              <ChevronRight className="w-8 h-8 text-slate-800 mx-auto mb-2" />
              <p className="text-slate-700 text-sm">Click an item to manage its option groups</p>
            </div>
          </div>
        )}
      </div>

      {/* Add item modal */}
      <AnimatePresence>
        {showItemModal && (
          <ItemFormModal
            hotelId={hotelId} categoryId={selectedCatId!}
            taxes={taxes} item={null}
            onClose={() => setShowItemModal(false)}
            onSaved={refreshItems}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
