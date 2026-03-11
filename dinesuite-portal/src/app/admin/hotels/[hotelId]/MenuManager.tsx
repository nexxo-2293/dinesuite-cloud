'use client';

import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, X, Check, Loader2, UtensilsCrossed, Tag, ToggleLeft, ToggleRight, ChevronDown, ChevronUp, GitBranch, Layers } from 'lucide-react';
import { fetchWithAuth } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuCategory {
    id: string;
    name: string;
}

interface TaxSlab {
    id: string;
    name: string;
    taxType: 'GST' | 'VAT' | 'NONE';
    cgstRate?: number;
    sgstRate?: number;
    vatRate?: number;
    totalRate: number;
    isActive: boolean;
}

interface NestedOption {
    id: string;
    name: string;
    price: number;
    nestedOptionGroupId: string;
    minSelect: number;
    maxSelect: number;
}

interface NestedOptionGroup {
    id: string;
    name: string;
    parentOptionId: string;
    minSelect: number;
    maxSelect: number;
    options: NestedOption[];
}

interface Option {
    id: string;
    name: string;
    price: number;
    isDefault: boolean;
    isActive: boolean;
    optionGroupId: string;
    nestedOptionGroups: NestedOptionGroup[];
}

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
    basePrice: number;
    foodType: 'VEG' | 'NON_VEG' | 'EGG' | 'LIQUOR';
    description?: string;
    isTaxInclusive: boolean;
    taxes: { id: string; taxId: string; tax: TaxSlab }[];
    optionGroups: OptionGroup[];
}

interface MenuManagerProps {
    hotelId: string;
}

const FOOD_DOT: Record<string, string> = {
    VEG: 'bg-emerald-400',
    NON_VEG: 'bg-red-400',
    EGG: 'bg-yellow-400',
    LIQUOR: 'bg-purple-400',
};

export default function MenuManager({ hotelId }: MenuManagerProps) {
    const [categories, setCategories] = useState<MenuCategory[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<MenuCategory | null>(null);
    const [items, setItems] = useState<MenuItem[]>([]);
    const [taxes, setTaxes] = useState<TaxSlab[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingItems, setLoadingItems] = useState(false);
    const [loadingTaxes, setLoadingTaxes] = useState(true);

    // Modal States
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [newCategoryName, setNewCategoryName] = useState('');

    // Item Form State
    const [itemForm, setItemForm] = useState({
        name: '',
        description: '',
        basePrice: '0',
        foodType: 'VEG' as 'VEG' | 'NON_VEG' | 'EGG' | 'LIQUOR',
        isTaxInclusive: false,
        taxIds: [] as string[]
    });

    useEffect(() => {
        if (hotelId) {
            fetchCategories();
            fetchTaxes();
        }
    }, [hotelId]);

    useEffect(() => {
        if (selectedCategory) {
            fetchItems();
        }
    }, [selectedCategory, hotelId]);

    async function fetchCategories() {
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/categories`);
            if (!res.ok) throw new Error('Failed to fetch categories.');
            const data = await res.json();
            setCategories(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingCategories(false);
        }
    }

    async function fetchTaxes() {
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/taxes`);
            if (!res.ok) throw new Error('Failed to fetch taxes.');
            const data = await res.json();
            setTaxes(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingTaxes(false);
        }
    }

    async function fetchItems() {
        if (!selectedCategory) return;
        setLoadingItems(true);
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/categories/${selectedCategory.id}/items`);
            if (!res.ok) throw new Error('Failed to fetch menu items.');
            const data = await res.json();
            setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingItems(false);
        }
    }

    async function handleAddCategory(e: React.FormEvent) {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/categories`, {
                method: 'POST',
                body: JSON.stringify({ name: newCategoryName })
            });

            if (res.ok) {
                setNewCategoryName('');
                setIsCategoryModalOpen(false);
                fetchCategories();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to create category');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    function openAddItem() {
        setEditingItem(null);
        setItemForm({
            name: '',
            description: '',
            basePrice: '0',
            foodType: 'VEG',
            isTaxInclusive: false,
            taxIds: []
        });
        setIsItemModalOpen(true);
    }

    function openEditItem(item: MenuItem) {
        setEditingItem(item);
        setItemForm({
            name: item.name,
            description: item.description || '',
            basePrice: item.basePrice.toString(),
            foodType: item.foodType,
            isTaxInclusive: item.isTaxInclusive,
            taxIds: item.taxes.map(t => t.taxId)
        });
        setIsItemModalOpen(true);
    }

    async function handleSaveItem(e: React.FormEvent) {
        e.preventDefault();
        if (!itemForm.name.trim() || !selectedCategory) return;

        try {
            const url = editingItem
                ? `/api/admin/hotels/${hotelId}/menu/items/${editingItem.id}`
                : `/api/admin/hotels/${hotelId}/menu/categories/${selectedCategory.id}/items`;

            const method = editingItem ? 'PUT' : 'POST';

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify({
                    ...itemForm,
                    basePrice: parseFloat(itemForm.basePrice) || 0,
                    taxIds: itemForm.taxIds
                })
            });

            if (res.ok) {
                setIsItemModalOpen(false);
                fetchItems();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save item');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    async function handleDeleteItem(item: MenuItem) {
        if (!confirm(`Delete "${item.name}"?`)) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/items/${item.id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchItems();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete item');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    function toggleTax(taxId: string) {
        setItemForm(prev => ({
            ...prev,
            taxIds: prev.taxIds.includes(taxId)
                ? prev.taxIds.filter(id => id !== taxId)
                : [...prev.taxIds, taxId]
        }));
    }

    function getTaxLabel(tax: TaxSlab): string {
        if (tax.taxType === 'GST') {
            return `${tax.name}: CGST ${tax.cgstRate || 0}% + SGST ${tax.sgstRate || 0}% = ${tax.totalRate}%`;
        }
        if (tax.taxType === 'VAT') {
            return `${tax.name}: VAT ${tax.vatRate || 0}%`;
        }
        return tax.name;
    }

    // Calculate price range for an item with option groups
    function calculatePriceRange(item: MenuItem) {
        if (!item.optionGroups || item.optionGroups.length === 0) {
            return { min: item.basePrice, max: item.basePrice };
        }

        let minAdditional = 0;
        let maxAdditional = 0;

        for (const group of item.optionGroups) {
            if (!group.options || group.options.length === 0) continue;

            // Sort options by price
            const sortedOptions = [...group.options].sort((a, b) => a.price - b.price);
            
            // Calculate minimum additional price (based on minSelect)
            if (group.minSelect > 0) {
                // Add the cheapest options for minimum
                for (let i = 0; i < Math.min(group.minSelect, sortedOptions.length); i++) {
                    minAdditional += sortedOptions[i].price;
                }
            }

            // Calculate maximum additional price (based on maxSelect)
            if (group.maxSelect > 0) {
                // Add the most expensive options for maximum
                const expensiveOptions = [...sortedOptions].reverse();
                for (let i = 0; i < Math.min(group.maxSelect, expensiveOptions.length); i++) {
                    maxAdditional += expensiveOptions[i].price;
                }
            } else if (group.maxSelect === 0) {
                // maxSelect = 0 means no limit, add all options
                for (const opt of sortedOptions) {
                    maxAdditional += opt.price;
                }
            }

            // Handle nested options
            for (const option of group.options) {
                if (option.nestedOptionGroups && option.nestedOptionGroups.length > 0) {
                    for (const nestedGroup of option.nestedOptionGroups) {
                        if (!nestedGroup.options || nestedGroup.options.length === 0) continue;
                        
                        const sortedNested = [...nestedGroup.options].sort((a, b) => a.price - b.price);
                        
                        if (nestedGroup.minSelect > 0) {
                            for (let i = 0; i < Math.min(nestedGroup.minSelect, sortedNested.length); i++) {
                                minAdditional += sortedNested[i].price;
                            }
                        }
                        
                        if (nestedGroup.maxSelect > 0) {
                            const expensiveNested = [...sortedNested].reverse();
                            for (let i = 0; i < Math.min(nestedGroup.maxSelect, expensiveNested.length); i++) {
                                maxAdditional += expensiveNested[i].price;
                            }
                        } else if (nestedGroup.maxSelect === 0) {
                            for (const no of sortedNested) {
                                maxAdditional += no.price;
                            }
                        }
                    }
                }
            }
        }

        return {
            min: item.basePrice + minAdditional,
            max: item.basePrice + maxAdditional
        };
    }

    // ==========================================
    // OPTION GROUPS MANAGEMENT
    // ==========================================
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
    const [editingOptionGroup, setEditingOptionGroup] = useState<OptionGroup | null>(null);
    const [optionGroupForm, setOptionGroupForm] = useState({
        name: '',
        isRequired: false,
        minSelect: 0,
        maxSelect: 0
    });
    const [isOptionGroupModalOpen, setIsOptionGroupModalOpen] = useState(false);
    const [selectedItemForOptions, setSelectedItemForOptions] = useState<MenuItem | null>(null);

    async function fetchItemWithOptionGroups(itemId: string) {
        // Option groups are already loaded with fetchItems()
        // This function is kept for future refresh functionality
        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/items/${itemId}`);
            if (res.ok) {
                const data = await res.json();
                setItems(prev => prev.map(item => 
                    item.id === itemId 
                        ? { ...item, optionGroups: data.optionGroups || [] }
                        : item
                ));
            }
        } catch (err) {
            console.error('Failed to refresh item with option groups:', err);
        }
    }

    function toggleItemExpand(itemId: string) {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                newSet.add(itemId);
                // Set the selected item for option management
                const item = items.find(i => i.id === itemId);
                if (item) setSelectedItemForOptions(item);
            }
            return newSet;
        });
    }

    function openAddOptionGroup(item: MenuItem) {
        setSelectedItemForOptions(item);
        setEditingOptionGroup(null);
        setOptionGroupForm({ name: '', isRequired: false, minSelect: 0, maxSelect: 0 });
        setIsOptionGroupModalOpen(true);
    }

    function openEditOptionGroup(item: MenuItem, group: OptionGroup) {
        setSelectedItemForOptions(item);
        setEditingOptionGroup(group);
        setOptionGroupForm({
            name: group.name,
            isRequired: group.isRequired || false,
            minSelect: group.minSelect || 0,
            maxSelect: group.maxSelect || 0
        });
        setIsOptionGroupModalOpen(true);
    }

    async function handleSaveOptionGroup(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedItemForOptions) return;

        try {
            const url = editingOptionGroup
                ? `/api/admin/hotels/${hotelId}/menu/option-groups/${editingOptionGroup.id}`
                : `/api/admin/hotels/${hotelId}/menu/items/${selectedItemForOptions.id}/option-groups`;

            const method = editingOptionGroup ? 'PUT' : 'POST';

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(optionGroupForm)
            });

            if (res.ok) {
                setIsOptionGroupModalOpen(false);
                fetchItemWithOptionGroups(selectedItemForOptions.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save option group');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    async function handleDeleteOptionGroup(item: MenuItem, group: OptionGroup) {
        if (!confirm(`Delete option group "${group.name}"?`)) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/option-groups/${group.id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchItemWithOptionGroups(item.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete option group');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    // Option management
    const [editingOption, setEditingOption] = useState<Option | null>(null);
    const [optionForm, setOptionForm] = useState({
        name: '',
        price: '0',
        isDefault: false,
        isActive: true
    });
    const [isOptionModalOpen, setIsOptionModalOpen] = useState(false);
    const [selectedOptionGroup, setSelectedOptionGroup] = useState<OptionGroup | null>(null);

    function openAddOption(group: OptionGroup) {
        setSelectedOptionGroup(group);
        setEditingOption(null);
        setOptionForm({ name: '', price: '0', isDefault: false, isActive: true });
        setIsOptionModalOpen(true);
    }

    function openEditOption(group: OptionGroup, option: Option) {
        setSelectedOptionGroup(group);
        setEditingOption(option);
        setOptionForm({
            name: option.name,
            price: option.price.toString(),
            isDefault: option.isDefault,
            isActive: option.isActive
        });
        setIsOptionModalOpen(true);
    }

    async function handleSaveOption(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedOptionGroup || !selectedItemForOptions) return;

        try {
            const url = editingOption
                ? `/api/admin/hotels/${hotelId}/menu/options/${editingOption.id}`
                : `/api/admin/hotels/${hotelId}/menu/option-groups/${selectedOptionGroup.id}/options`;

            const method = editingOption ? 'PUT' : 'POST';

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(optionForm)
            });

            if (res.ok) {
                setIsOptionModalOpen(false);
                fetchItemWithOptionGroups(selectedItemForOptions.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save option');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    async function handleDeleteOption(item: MenuItem, option: Option) {
        if (!confirm(`Delete option "${option.name}"?`)) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/options/${option.id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchItemWithOptionGroups(item.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete option');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    // Nested Option Group management
    const [editingNestedGroup, setEditingNestedGroup] = useState<NestedOptionGroup | null>(null);
    const [nestedGroupForm, setNestedGroupForm] = useState({
        name: '',
        minSelect: 0,
        maxSelect: 0
    });
    const [isNestedGroupModalOpen, setIsNestedGroupModalOpen] = useState(false);
    const [selectedParentOption, setSelectedParentOption] = useState<Option | null>(null);

    function openAddNestedGroup(option: Option) {
        setSelectedParentOption(option);
        setEditingNestedGroup(null);
        setNestedGroupForm({ name: '', minSelect: 0, maxSelect: 0 });
        setIsNestedGroupModalOpen(true);
    }

    function openEditNestedGroup(option: Option, group: NestedOptionGroup) {
        setSelectedParentOption(option);
        setEditingNestedGroup(group);
        setNestedGroupForm({
            name: group.name,
            minSelect: group.minSelect || 0,
            maxSelect: group.maxSelect || 0
        });
        setIsNestedGroupModalOpen(true);
    }

    async function handleSaveNestedGroup(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedParentOption || !selectedItemForOptions) return;

        try {
            const url = editingNestedGroup
                ? `/api/admin/hotels/${hotelId}/menu/nested-groups/${editingNestedGroup.id}`
                : `/api/admin/hotels/${hotelId}/menu/options/${selectedParentOption.id}/nested-groups`;

            const method = editingNestedGroup ? 'PUT' : 'POST';

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(nestedGroupForm)
            });

            if (res.ok) {
                setIsNestedGroupModalOpen(false);
                fetchItemWithOptionGroups(selectedItemForOptions.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save nested option group');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    async function handleDeleteNestedGroup(item: MenuItem, nestedGroup: NestedOptionGroup) {
        if (!confirm(`Delete nested option group "${nestedGroup.name}"?`)) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/nested-groups/${nestedGroup.id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchItemWithOptionGroups(item.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete nested option group');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    // Nested Option management
    const [editingNestedOption, setEditingNestedOption] = useState<NestedOption | null>(null);
    const [nestedOptionForm, setNestedOptionForm] = useState({
        name: '',
        price: '0',
        minSelect: 0,
        maxSelect: 0
    });
    const [isNestedOptionModalOpen, setIsNestedOptionModalOpen] = useState(false);
    const [selectedNestedGroup, setSelectedNestedGroup] = useState<NestedOptionGroup | null>(null);

    function openAddNestedOption(group: NestedOptionGroup) {
        setSelectedNestedGroup(group);
        setEditingNestedOption(null);
        setNestedOptionForm({ name: '', price: '0', minSelect: 0, maxSelect: 0 });
        setIsNestedOptionModalOpen(true);
    }

    function openEditNestedOption(group: NestedOptionGroup, option: NestedOption) {
        setSelectedNestedGroup(group);
        setEditingNestedOption(option);
        setNestedOptionForm({
            name: option.name,
            price: option.price.toString(),
            minSelect: option.minSelect || 0,
            maxSelect: option.maxSelect || 0
        });
        setIsNestedOptionModalOpen(true);
    }

    async function handleSaveNestedOption(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedNestedGroup || !selectedItemForOptions) return;

        try {
            const url = editingNestedOption
                ? `/api/admin/hotels/${hotelId}/menu/nested-options/${editingNestedOption.id}`
                : `/api/admin/hotels/${hotelId}/menu/nested-groups/${selectedNestedGroup.id}/nested-options`;

            const method = editingNestedOption ? 'PUT' : 'POST';

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(nestedOptionForm)
            });

            if (res.ok) {
                setIsNestedOptionModalOpen(false);
                fetchItemWithOptionGroups(selectedItemForOptions.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save nested option');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    async function handleDeleteNestedOption(item: MenuItem, nestedOption: NestedOption) {
        if (!confirm(`Delete nested option "${nestedOption.name}"?`)) return;

        try {
            const res = await fetchWithAuth(`/api/admin/hotels/${hotelId}/menu/nested-options/${nestedOption.id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchItemWithOptionGroups(item.id);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete nested option');
            }
        } catch (err) {
            alert('Network error');
        }
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Categories */}
            <div className="md:col-span-1">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h2>
                    <button
                        onClick={() => setIsCategoryModalOpen(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
                    >
                        <PlusCircle className="w-5 h-5" />
                        Add
                    </button>
                </div>
                <div className="bg-white dark:bg-slate-900 shadow-lg rounded-xl border border-slate-200 dark:border-slate-800">
                    {loadingCategories ? <p className="p-4 text-slate-900 dark:text-white">Loading...</p> : (
                        <ul>
                            {categories.map(cat => (
                                <li key={cat.id}>
                                    <button
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`w-full text-left p-4 hover:bg-slate-100 dark:bg-slate-800/50 transition-colors ${
                                            selectedCategory?.id === cat.id ? 'bg-slate-800' : ''
                                        }`}
                                    >
                                        <p className="font-semibold text-slate-900 dark:text-white">{cat.name}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Menu Items */}
            <div className="md:col-span-2">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Menu Items</h2>
                    {selectedCategory && (
                        <button
                            onClick={openAddItem}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
                        >
                            <PlusCircle className="w-5 h-5" />
                            Add Item
                        </button>
                    )}
                </div>

                <div className="bg-white dark:bg-slate-900 shadow-lg rounded-xl border border-slate-200 dark:border-slate-800">
                    {loadingItems ? <p className="p-4 text-slate-900 dark:text-white">Loading items...</p> : (
                        !selectedCategory ? <p className="p-4 text-slate-500 dark:text-slate-400">Select a category to see menu items.</p> : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="border-b border-slate-200 dark:border-slate-800">
                                        <tr>
                                            <th className="p-4 text-slate-500 dark:text-slate-400"></th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400">Type</th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400">Name</th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400">Price</th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400">Taxes</th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400">Options</th>
                                            <th className="p-4 text-slate-500 dark:text-slate-400 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map(item => (
                                            <React.Fragment key={item.id}>
                                                <tr key={`${item.id}-row`} className="border-b border-slate-200 dark:border-slate-800 last:border-b-0 hover:bg-slate-50 dark:bg-slate-800/30">
                                                    <td className="p-4">
                                                        <button
                                                            onClick={() => toggleItemExpand(item.id)}
                                                            className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                        >
                                                            {expandedItems.has(item.id)
                                                                ? <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                                                : <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                                            }
                                                        </button>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`w-3 h-3 rounded-full inline-block ${FOOD_DOT[item.foodType]}`} />
                                                    </td>
                                                    <td className="p-4 text-white font-medium">{item.name}</td>
                                                    <td className="p-4 text-emerald-400 font-mono">
                                                        {(() => {
                                                            const range = calculatePriceRange(item);
                                                            if (range.min === range.max) {
                                                                return `₹${range.min.toFixed(2)}`;
                                                            }
                                                            return `₹${range.min.toFixed(2)} - ₹${range.max.toFixed(2)}`;
                                                        })()}
                                                    </td>
                                                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">
                                                        {item.taxes.length > 0
                                                            ? item.taxes.map(t => t.tax.name).join(', ')
                                                            : <span className="text-slate-600">No tax</span>
                                                        }
                                                    </td>
                                                    <td className="p-4">
                                                        <button
                                                            onClick={() => {
                                                                toggleItemExpand(item.id);
                                                            }}
                                                            className="text-xs bg-violet-500/10 text-violet-400 px-2 py-1 rounded border border-violet-500/30 hover:bg-violet-500/20 flex items-center gap-1"
                                                        >
                                                            <Layers className="w-3 h-3" />
                                                            {item.optionGroups?.length || 0} groups
                                                        </button>
                                                    </td>
                                                    <td className="p-4 flex justify-end gap-2">
                                                        <button
                                                            onClick={() => openEditItem(item)}
                                                            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-md"
                                                        >
                                                            <Edit className="w-4 h-4 text-blue-400" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteItem(item)}
                                                            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-md"
                                                        >
                                                            <Trash2 className="w-4 h-4 text-red-400" />
                                                        </button>
                                                    </td>
                                                </tr>
                                                {/* Expanded Option Groups Section */}
                                                {expandedItems.has(item.id) && (
                                                    <tr>
                                                        <td colSpan={7} className="p-0">
                                                            <div className="bg-slate-50 dark:bg-slate-800/30 p-4 border-t border-slate-300 dark:border-slate-700">
                                                                <div className="flex justify-between items-center mb-3">
                                                                    <h4 className="text-sm font-bold text-violet-400 flex items-center gap-2">
                                                                        <GitBranch className="w-4 h-4" />
                                                                        Option Groups
                                                                    </h4>
                                                                    <button
                                                                        onClick={() => openAddOptionGroup(item)}
                                                                        className="text-xs bg-violet-600 hover:bg-violet-500 text-white px-3 py-1.5 rounded flex items-center gap-1"
                                                                    >
                                                                        <PlusCircle className="w-3 h-3" />
                                                                        Add Option Group
                                                                    </button>
                                                                </div>
                                                                
                                                                {item.optionGroups?.length === 0 ? (
                                                                    <p className="text-xs text-slate-500 italic">No option groups yet. Add one to enable customizations.</p>
                                                                ) : (
                                                                    <div className="space-y-3">
                                                                        {item.optionGroups?.map(group => (
                                                                            <div key={group.id} className="bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3">
                                                                                <div className="flex justify-between items-start mb-2">
                                                                                    <div className="flex items-center gap-2">
                                                                                        <span className="text-sm font-bold text-slate-900 dark:text-white">{group.name}</span>
                                                                                        {(group.minSelect > 0 || group.maxSelect > 0) && (
                                                                                            <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30">
                                                                                                {group.minSelect === 0 ? 'Optional' : 'Required'}: Pick {group.minSelect}-{group.maxSelect > 0 ? group.maxSelect : '∞'}
                                                                                            </span>
                                                                                        )}
                                                                                        {group.minSelect === 0 && group.maxSelect === 0 && (
                                                                                            <span className="text-[10px] bg-slate-500/20 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded border border-slate-500/30">
                                                                                                Display only
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex gap-1">
                                                                                        <button
                                                                                            onClick={() => openEditOptionGroup(item, group)}
                                                                                            className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                        >
                                                                                            <Edit className="w-3 h-3 text-blue-400" />
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => handleDeleteOptionGroup(item, group)}
                                                                                            className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                        >
                                                                                            <Trash2 className="w-3 h-3 text-red-400" />
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                                
                                                                                {/* Options */}
                                                                                <div className="ml-4 mt-2 space-y-2">
                                                                                    <div className="flex justify-between items-center">
                                                                                        <span className="text-xs text-slate-500">Options</span>
                                                                                        <button
                                                                                            onClick={() => openAddOption(group)}
                                                                                            className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
                                                                                        >
                                                                                            <PlusCircle className="w-3 h-3" />
                                                                                            Add Option
                                                                                        </button>
                                                                                    </div>
                                                                                    
                                                                                    {group.options?.length === 0 ? (
                                                                                        <p className="text-xs text-slate-600 italic">No options yet</p>
                                                                                    ) : (
                                                                                        group.options?.map(option => (
                                                                                            <div key={option.id} className="flex justify-between items-center bg-slate-100 dark:bg-slate-800/50 rounded px-2 py-1.5">
                                                                                                <div className="flex items-center gap-2">
                                                                                                    <span className="text-xs text-slate-900 dark:text-white">{option.name}</span>
                                                                                                    {option.isDefault && (
                                                                                                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1 rounded">Default</span>
                                                                                                    )}
                                                                                                    {option.price > 0 && (
                                                                                                        <span className="text-xs text-emerald-400">+₹{option.price.toFixed(2)}</span>
                                                                                                    )}
                                                                                                </div>
                                                                                                <div className="flex gap-1">
                                                                                                    <button
                                                                                                        onClick={() => openEditOption(group, option)}
                                                                                                        className="p-0.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                                    >
                                                                                                        <Edit className="w-3 h-3 text-blue-400" />
                                                                                                    </button>
                                                                                                    <button
                                                                                                        onClick={() => handleDeleteOption(item, option)}
                                                                                                        className="p-0.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                                    >
                                                                                                        <Trash2 className="w-3 h-3 text-red-400" />
                                                                                                    </button>
                                                                                                    {/* Nested Option Groups Button */}
                                                                                                    <button
                                                                                                        onClick={() => openAddNestedGroup(option)}
                                                                                                        className="p-0.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded text-violet-400"
                                                                                                        title="Add nested options"
                                                                                                    >
                                                                                                        <GitBranch className="w-3 h-3" />
                                                                                                    </button>
                                                                                                </div>
                                                                                            </div>
                                                                                        ))
                                                                                    )}
                                                                                </div>
                                                                                
                                                                                {/* Nested Option Groups within each option */}
                                                                                {group.options?.some(opt => opt.nestedOptionGroups?.length > 0) && (
                                                                                    <div className="ml-6 mt-3 pt-3 border-t border-slate-300 dark:border-slate-700/50">
                                                                                        <span className="text-xs text-slate-500">Nested Options</span>
                                                                                        {group.options?.filter(opt => opt.nestedOptionGroups?.length > 0).map(option => (
                                                                                            option.nestedOptionGroups?.map(nestedGroup => (
                                                                                                <div key={nestedGroup.id} className="mt-2 bg-slate-50 dark:bg-slate-800/30 rounded px-2 py-1.5">
                                                                                                    <div className="flex justify-between items-center mb-1">
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <span className="text-xs text-violet-300">{nestedGroup.name}</span>
                                                                                                            {(nestedGroup.minSelect > 0 || nestedGroup.maxSelect > 0) && (
                                                                                                                <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1 rounded border border-purple-500/30">
                                                                                                                    Pick {nestedGroup.minSelect}-{nestedGroup.maxSelect > 0 ? nestedGroup.maxSelect : '∞'}
                                                                                                                </span>
                                                                                                            )}
                                                                                                        </div>
                                                                                                        <div className="flex gap-1">
                                                                                                            <button
                                                                                                                onClick={() => openEditNestedGroup(option, nestedGroup)}
                                                                                                                className="p-0.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                                            >
                                                                                                                <Edit className="w-3 h-3 text-blue-400" />
                                                                                                            </button>
                                                                                                            <button
                                                                                                                onClick={() => handleDeleteNestedGroup(item, nestedGroup)}
                                                                                                                className="p-0.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"
                                                                                                            >
                                                                                                                <Trash2 className="w-3 h-3 text-red-400" />
                                                                                                            </button>
                                                                                                        </div>
                                                                                                    </div>
                                                                                                    {nestedGroup.options?.length === 0 ? (
                                                                                                        <div className="flex justify-between items-center mt-2">
                                                                                                            <p className="text-xs text-slate-600 italic">No nested options</p>
                                                                                                            <button
                                                                                                                onClick={() => openAddNestedOption(nestedGroup)}
                                                                                                                className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 bg-violet-500/10 px-2 py-1 rounded border border-violet-500/30"
                                                                                                            >
                                                                                                                <PlusCircle className="w-3 h-3" />
                                                                                                                Add Nested Option
                                                                                                            </button>
                                                                                                        </div>
                                                                                                    ) : (
                                                                                                        <>
                                                                                                            <div className="flex justify-between items-center mt-2 mb-1">
                                                                                                                <span className="text-xs text-slate-500">{nestedGroup.options.length} nested option(s)</span>
                                                                                                                <button
                                                                                                                    onClick={() => openAddNestedOption(nestedGroup)}
                                                                                                                    className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
                                                                                                                >
                                                                                                                    <PlusCircle className="w-3 h-3" />
                                                                                                                    Add
                                                                                                                </button>
                                                                                                            </div>
                                                                                                            {nestedGroup.options?.map(no => (
                                                                                                                <div key={no.id} className="flex justify-between items-center bg-slate-700/30 rounded px-2 py-1 ml-2">
                                                                                                                    <div className="flex items-center gap-2">
                                                                                                                        <span className="text-xs text-slate-600 dark:text-slate-300">{no.name}</span>
                                                                                                                        {no.price > 0 && (
                                                                                                                            <span className="text-xs text-emerald-400">+₹{no.price.toFixed(2)}</span>
                                                                                                                        )}
                                                                                                                    </div>
                                                                                                                    <div className="flex gap-1">
                                                                                                                        <button
                                                                                                                            onClick={() => openEditNestedOption(nestedGroup, no)}
                                                                                                                            className="p-0.5 hover:bg-slate-600 rounded"
                                                                                                                        >
                                                                                                                            <Edit className="w-3 h-3 text-blue-400" />
                                                                                                                        </button>
                                                                                                                        <button
                                                                                                                            onClick={() => handleDeleteNestedOption(item, no)}
                                                                                                                            className="p-0.5 hover:bg-slate-600 rounded"
                                                                                                                        >
                                                                                                                            <Trash2 className="w-3 h-3 text-red-400" />
                                                                                                                        </button>
                                                                                                                    </div>
                                                                                                                </div>
                                                                                                            ))}
                                                                                                        </>
                                                                                                    )}
                                                                                                </div>
                                                                                            ))
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Category Modal */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">Add Category</h2>
                            <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleAddCategory} className="p-6">
                            <div className="mb-4">
                                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 block mb-2">Category Name</label>
                                <input
                                    type="text"
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Starters"
                                    required
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Item Modal */}
            {isItemModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingItem ? 'Edit Item' : 'Add Menu Item'}</h2>
                            <button onClick={() => setIsItemModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSaveItem} className="p-6 space-y-4 overflow-y-auto flex-1">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Item Name *</label>
                                <input
                                    type="text"
                                    value={itemForm.name}
                                    onChange={e => setItemForm({ ...itemForm, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Paneer Butter Masala"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Description</label>
                                <textarea
                                    value={itemForm.description}
                                    onChange={e => setItemForm({ ...itemForm, description: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 resize-none"
                                    rows={2}
                                    placeholder="Optional"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Base Price (₹) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={itemForm.basePrice}
                                        onChange={e => setItemForm({ ...itemForm, basePrice: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Food Type *</label>
                                    <select
                                        value={itemForm.foodType}
                                        onChange={e => setItemForm({ ...itemForm, foodType: e.target.value as any })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    >
                                        <option value="VEG">Veg</option>
                                        <option value="NON_VEG">Non-Veg</option>
                                        <option value="EGG">Egg</option>
                                        <option value="LIQUOR">Liquor</option>
                                    </select>
                                </div>
                            </div>

                            {/* Tax Selection */}
                            {taxes.length > 0 && (
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">Apply Taxes</label>
                                    <div className="space-y-2">
                                        {taxes.map(tax => (
                                            <button
                                                key={tax.id}
                                                type="button"
                                                onClick={() => toggleTax(tax.id)}
                                                className={`w-full text-left px-4 py-2.5 rounded-xl border transition-all text-sm ${
                                                    itemForm.taxIds.includes(tax.id)
                                                        ? 'bg-blue-500/15 border-blue-500/60 text-blue-300'
                                                        : 'bg-slate-800/60 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-500'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">{tax.name}</span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                                                        tax.taxType === 'GST'
                                                            ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                                    }`}>
                                                        {tax.taxType}
                                                    </span>
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500">
                                                    {getTaxLabel(tax)}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setItemForm({ ...itemForm, isTaxInclusive: !itemForm.isTaxInclusive })}
                                className="flex items-center gap-3 py-2"
                            >
                                {itemForm.isTaxInclusive
                                    ? <ToggleRight className="w-5 h-5 text-blue-400" />
                                    : <ToggleLeft className="w-5 h-5 text-slate-500" />
                                }
                                <span className="text-sm text-slate-600 dark:text-slate-300">
                                    {itemForm.isTaxInclusive ? 'Tax inclusive pricing' : 'Tax exclusive pricing'}
                                </span>
                            </button>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsItemModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2.5 rounded-lg font-medium hover:shadow-lg hover:shadow-blue-500/20"
                                >
                                    {editingItem ? 'Update Item' : 'Add Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Option Group Modal */}
            {isOptionGroupModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingOptionGroup ? 'Edit Option Group' : 'Add Option Group'}</h2>
                            <button onClick={() => setIsOptionGroupModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveOptionGroup} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Group Name *</label>
                                <input
                                    type="text"
                                    value={optionGroupForm.name}
                                    onChange={e => setOptionGroupForm({ ...optionGroupForm, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Spice Level"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Min Select</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={optionGroupForm.minSelect}
                                        onChange={e => setOptionGroupForm({ ...optionGroupForm, minSelect: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    />
                                    <p className="text-xs text-slate-500 mt-1">0 = optional, 1+ = required</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Max Select</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={optionGroupForm.maxSelect}
                                        onChange={e => setOptionGroupForm({ ...optionGroupForm, maxSelect: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    />
                                    <p className="text-xs text-slate-500 mt-1">0 = no limit</p>
                                </div>
                            </div>
                            <div className="bg-slate-100 dark:bg-slate-800/50 rounded-lg p-3 text-xs text-slate-500 dark:text-slate-400">
                                <p className="font-bold mb-1">Examples:</p>
                                <ul className="space-y-1">
                                    <li>• Min 0, Max 0 → Display only (no selection)</li>
                                    <li>• Min 0, Max 1 → Optional, pick 1</li>
                                    <li>• Min 1, Max 1 → Required, pick exactly 1</li>
                                    <li>• Min 0, Max 3 → Optional, up to 3</li>
                                    <li>• Min 2, Max 5 → Required, pick 2-5</li>
                                </ul>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOptionGroupModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-violet-500 to-purple-500 text-white py-2.5 rounded-lg font-medium hover:shadow-lg"
                                >
                                    {editingOptionGroup ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Option Modal */}
            {isOptionModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingOption ? 'Edit Option' : 'Add Option'}</h2>
                            <button onClick={() => setIsOptionModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveOption} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Option Name *</label>
                                <input
                                    type="text"
                                    value={optionForm.name}
                                    onChange={e => setOptionForm({ ...optionForm, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Medium Spicy"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Additional Price (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={optionForm.price}
                                    onChange={e => setOptionForm({ ...optionForm, price: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isDefault"
                                    checked={optionForm.isDefault}
                                    onChange={e => setOptionForm({ ...optionForm, isDefault: e.target.checked })}
                                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-slate-800 text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="isDefault" className="text-sm text-slate-600 dark:text-slate-300">Set as default option</label>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOptionModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-2.5 rounded-lg font-medium hover:shadow-lg"
                                >
                                    {editingOption ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Nested Option Group Modal */}
            {isNestedGroupModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingNestedGroup ? 'Edit Nested Group' : 'Add Nested Option Group'}</h2>
                            <button onClick={() => setIsNestedGroupModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveNestedGroup} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Group Name *</label>
                                <input
                                    type="text"
                                    value={nestedGroupForm.name}
                                    onChange={e => setNestedGroupForm({ ...nestedGroupForm, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Extra Toppings"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Min Select</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={nestedGroupForm.minSelect}
                                        onChange={e => setNestedGroupForm({ ...nestedGroupForm, minSelect: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Max Select</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={nestedGroupForm.maxSelect}
                                        onChange={e => setNestedGroupForm({ ...nestedGroupForm, maxSelect: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsNestedGroupModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2.5 rounded-lg font-medium hover:shadow-lg"
                                >
                                    {editingNestedGroup ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Nested Option Modal */}
            {isNestedOptionModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm z-50">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-xl text-slate-900 dark:text-white">{editingNestedOption ? 'Edit Nested Option' : 'Add Nested Option'}</h2>
                            <button onClick={() => setIsNestedOptionModalOpen(false)} className="text-slate-500 hover:text-slate-900 dark:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSaveNestedOption} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Option Name *</label>
                                <input
                                    type="text"
                                    value={nestedOptionForm.name}
                                    onChange={e => setNestedOptionForm({ ...nestedOptionForm, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                    placeholder="e.g. Extra Cheese"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1.5">Additional Price (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={nestedOptionForm.price}
                                    onChange={e => setNestedOptionForm({ ...nestedOptionForm, price: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsNestedOptionModalOpen(false)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-lg font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-indigo-500 to-blue-500 text-white py-2.5 rounded-lg font-medium hover:shadow-lg"
                                >
                                    {editingNestedOption ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
