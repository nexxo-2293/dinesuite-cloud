// src/lib/permissions.ts
// ==========================================
// SYNROVA POS PORTAL - ENTERPRISE PERMISSION SYSTEM
// ==========================================
// BASIC permissions = Every user needs (always granted)
// FEATURE permissions = Extra features that can be enabled/disabled
// ==========================================

export const PERMISSIONS = {
  // ==========================================
  // BASIC PERMISSIONS (Always granted)
  // ==========================================
  TABLE_VIEW: 'table_view',
  MENU_VIEW: 'menu_view',
  ORDER_CREATE: 'order_create',
  ORDER_MODIFY_QTY: 'order_modify_qty',
  ORDER_DELETE_ITEM: 'order_delete_item',
  KOT_VIEW: 'kot_view',
  KOT_SEND: 'kot_send',
  CUSTOMER_VIEW: 'customer_view',
  PAYMENT_PROCESS: 'payment_process',

  // ==========================================
  // FEATURE PERMISSIONS (Can be controlled)
  // ==========================================
  // Discount features
  DISCOUNT_APPLY: 'discount_apply',
  DISCOUNT_CREATE: 'discount_create',
  
  // Payment features
  PAYMENT_DUE: 'payment_due',
  PAYMENT_WAIVE: 'payment_waive',
  PAYMENT_SPLIT: 'payment_split',
  
  // KOT features
  KOT_MODIFY: 'kot_modify',
  KOT_CANCEL: 'kot_cancel',
  ORDER_CANCEL: 'order_cancel',
  
  // Customer features
  CUSTOMER_CREATE: 'customer_create',
  CUSTOMER_EDIT: 'customer_edit',
  
  // Table features
  TABLE_TRANSFER: 'table_transfer',
  TABLE_MERGE: 'table_merge',
  
  // Menu features
  MENU_TOGGLE_AVAILABILITY: 'menu_toggle_availability',
  
  // Report features
  REPORT_VIEW: 'report_view',
  REPORT_EXPORT: 'report_export',
  REPORT_AUDIT: 'report_audit',
  
  // Settings features
  SETTINGS_VIEW: 'settings_view',
  SETTINGS_PRINTER: 'settings_printer',
  SETTINGS_SYNC: 'settings_sync',
  
  // Staff features
  STAFF_VIEW: 'staff_view',
  STAFF_MANAGE: 'staff_manage',

  // Cash Management
  CASH_VIEW: 'cash_management_view',
  CASH_ADD_MOVEMENT: 'cash_add_movement',

  // Day End
  DAY_END_VIEW: 'day_end_view',
  DAY_END_TRIGGER: 'day_end_trigger',
  DAY_END_HISTORY: 'day_end_history',
};

export const BASIC_PERMISSIONS = [
  PERMISSIONS.TABLE_VIEW,
  PERMISSIONS.MENU_VIEW,
  PERMISSIONS.ORDER_CREATE,
  PERMISSIONS.ORDER_MODIFY_QTY,
  PERMISSIONS.ORDER_DELETE_ITEM,
  PERMISSIONS.KOT_VIEW,
  PERMISSIONS.KOT_SEND,
  PERMISSIONS.CUSTOMER_VIEW,
  PERMISSIONS.PAYMENT_PROCESS,
];

export const FEATURE_PERMISSIONS = [
  PERMISSIONS.DISCOUNT_APPLY,
  PERMISSIONS.DISCOUNT_CREATE,
  PERMISSIONS.PAYMENT_DUE,
  PERMISSIONS.PAYMENT_WAIVE,
  PERMISSIONS.PAYMENT_SPLIT,
  PERMISSIONS.KOT_MODIFY,
  PERMISSIONS.KOT_CANCEL,
  PERMISSIONS.ORDER_CANCEL,
  PERMISSIONS.CUSTOMER_CREATE,
  PERMISSIONS.CUSTOMER_EDIT,
  PERMISSIONS.TABLE_TRANSFER,
  PERMISSIONS.TABLE_MERGE,
  PERMISSIONS.MENU_TOGGLE_AVAILABILITY,
  PERMISSIONS.REPORT_VIEW,
  PERMISSIONS.REPORT_EXPORT,
  PERMISSIONS.REPORT_AUDIT,
  PERMISSIONS.SETTINGS_VIEW,
  PERMISSIONS.SETTINGS_PRINTER,
  PERMISSIONS.SETTINGS_SYNC,
  PERMISSIONS.STAFF_VIEW,
  PERMISSIONS.STAFF_MANAGE,
  PERMISSIONS.CASH_VIEW,
  PERMISSIONS.CASH_ADD_MOVEMENT,
  PERMISSIONS.DAY_END_VIEW,
  PERMISSIONS.DAY_END_TRIGGER,
  PERMISSIONS.DAY_END_HISTORY,
];

export interface PermissionCategoryInfo {
  category: string;
  label: string;
  description: string;
  icon: string;
  permission: string;
}

export const PERMISSION_CATEGORIES = {
  [PERMISSIONS.DISCOUNT_APPLY]: {
    category: 'Discount Features',
    label: 'Apply Discounts',
    description: 'Apply custom discounts to bills',
    icon: '🏷️',
    permission: PERMISSIONS.DISCOUNT_APPLY
  } as PermissionCategoryInfo,
  [PERMISSIONS.DISCOUNT_CREATE]: {
    category: 'Discount Features',
    label: 'Create Discounts',
    description: 'Create custom discount reasons',
    icon: '🏷️',
    permission: PERMISSIONS.DISCOUNT_CREATE
  } as PermissionCategoryInfo,

  [PERMISSIONS.PAYMENT_DUE]: {
    category: 'Payment Features',
    label: 'DUE Payments',
    description: 'Allow credit/DUE payments',
    icon: '💳',
    permission: PERMISSIONS.PAYMENT_DUE
  } as PermissionCategoryInfo,
  [PERMISSIONS.PAYMENT_WAIVE]: {
    category: 'Payment Features',
    label: 'Waive Off',
    description: 'Waive off amounts from bills',
    icon: '💳',
    permission: PERMISSIONS.PAYMENT_WAIVE
  } as PermissionCategoryInfo,
  [PERMISSIONS.PAYMENT_SPLIT]: {
    category: 'Payment Features',
    label: 'Split Bills',
    description: 'Split bills between customers',
    icon: '💳',
    permission: PERMISSIONS.PAYMENT_SPLIT
  } as PermissionCategoryInfo,

  [PERMISSIONS.KOT_MODIFY]: {
    category: 'KOT Features',
    label: 'Modify KOTs',
    description: 'Modify existing KOT items',
    icon: '🍳',
    permission: PERMISSIONS.KOT_MODIFY
  } as PermissionCategoryInfo,
  [PERMISSIONS.KOT_CANCEL]: {
    category: 'KOT Features',
    label: 'Cancel KOTs',
    description: 'Cancel KOT items',
    icon: '🍳',
    permission: PERMISSIONS.KOT_CANCEL
  } as PermissionCategoryInfo,
  [PERMISSIONS.ORDER_CANCEL]: {
    category: 'KOT Features',
    label: 'Cancel Orders',
    description: 'Cancel entire orders',
    icon: '🍳',
    permission: PERMISSIONS.ORDER_CANCEL
  } as PermissionCategoryInfo,

  [PERMISSIONS.CUSTOMER_CREATE]: {
    category: 'Customer Features',
    label: 'Create Customers',
    description: 'Create new customers',
    icon: '👥',
    permission: PERMISSIONS.CUSTOMER_CREATE
  } as PermissionCategoryInfo,
  [PERMISSIONS.CUSTOMER_EDIT]: {
    category: 'Customer Features',
    label: 'Edit Customers',
    description: 'Edit customer details',
    icon: '👥',
    permission: PERMISSIONS.CUSTOMER_EDIT
  } as PermissionCategoryInfo,

  [PERMISSIONS.TABLE_TRANSFER]: {
    category: 'Table Features',
    label: 'Transfer Tables',
    description: 'Transfer orders between tables',
    icon: '🪑',
    permission: PERMISSIONS.TABLE_TRANSFER
  } as PermissionCategoryInfo,
  [PERMISSIONS.TABLE_MERGE]: {
    category: 'Table Features',
    label: 'Merge Tables',
    description: 'Merge multiple tables',
    icon: '🪑',
    permission: PERMISSIONS.TABLE_MERGE
  } as PermissionCategoryInfo,

  [PERMISSIONS.MENU_TOGGLE_AVAILABILITY]: {
    category: 'Menu Features',
    label: 'Toggle Availability',
    description: 'Mark items as available/unavailable',
    icon: '📋',
    permission: PERMISSIONS.MENU_TOGGLE_AVAILABILITY
  } as PermissionCategoryInfo,

  [PERMISSIONS.REPORT_VIEW]: {
    category: 'Reports',
    label: 'View Reports',
    description: 'View dashboard and analytics',
    icon: '📊',
    permission: PERMISSIONS.REPORT_VIEW
  } as PermissionCategoryInfo,
  [PERMISSIONS.REPORT_EXPORT]: {
    category: 'Reports',
    label: 'Export Reports',
    description: 'Export reports to CSV/PDF',
    icon: '📊',
    permission: PERMISSIONS.REPORT_EXPORT
  } as PermissionCategoryInfo,
  [PERMISSIONS.REPORT_AUDIT]: {
    category: 'Reports',
    label: 'Audit Logs',
    description: 'View audit logs',
    icon: '📊',
    permission: PERMISSIONS.REPORT_AUDIT
  } as PermissionCategoryInfo,

  [PERMISSIONS.SETTINGS_VIEW]: {
    category: 'Settings',
    label: 'View Settings',
    description: 'View settings pages',
    icon: '⚙️',
    permission: PERMISSIONS.SETTINGS_VIEW
  } as PermissionCategoryInfo,
  [PERMISSIONS.SETTINGS_PRINTER]: {
    category: 'Settings',
    label: 'Printer Config',
    description: 'Configure printers',
    icon: '⚙️',
    permission: PERMISSIONS.SETTINGS_PRINTER
  } as PermissionCategoryInfo,
  [PERMISSIONS.SETTINGS_SYNC]: {
    category: 'Settings',
    label: 'Sync Data',
    description: 'Sync data from cloud',
    icon: '⚙️',
    permission: PERMISSIONS.SETTINGS_SYNC
  } as PermissionCategoryInfo,

  [PERMISSIONS.STAFF_VIEW]: {
    category: 'Staff',
    label: 'View Staff',
    description: 'View staff list',
    icon: '👤',
    permission: PERMISSIONS.STAFF_VIEW
  } as PermissionCategoryInfo,
  [PERMISSIONS.STAFF_MANAGE]: {
    category: 'Staff',
    label: 'Manage Staff',
    description: 'Add/Edit staff (portal only)',
    icon: '👤',
    permission: PERMISSIONS.STAFF_MANAGE
  } as PermissionCategoryInfo,

  [PERMISSIONS.CASH_VIEW]: {
    category: 'Cash Management',
    label: 'View Cash',
    description: 'View cash management and movements',
    icon: '💵',
    permission: PERMISSIONS.CASH_VIEW
  } as PermissionCategoryInfo,
  [PERMISSIONS.CASH_ADD_MOVEMENT]: {
    category: 'Cash Management',
    label: 'Add Cash Movement',
    description: 'Add cash in/out movements',
    icon: '💵',
    permission: PERMISSIONS.CASH_ADD_MOVEMENT
  } as PermissionCategoryInfo,

  [PERMISSIONS.DAY_END_VIEW]: {
    category: 'Day End',
    label: 'View Day End',
    description: 'View day end reports',
    icon: '📄',
    permission: PERMISSIONS.DAY_END_VIEW
  } as PermissionCategoryInfo,
  [PERMISSIONS.DAY_END_TRIGGER]: {
    category: 'Day End',
    label: 'Trigger Day End',
    description: 'Trigger day end closing',
    icon: '📄',
    permission: PERMISSIONS.DAY_END_TRIGGER
  } as PermissionCategoryInfo,
  [PERMISSIONS.DAY_END_HISTORY]: {
    category: 'Day End',
    label: 'Day End History',
    description: 'View day end history',
    icon: '📄',
    permission: PERMISSIONS.DAY_END_HISTORY
  } as PermissionCategoryInfo,
} as const;

// Group by category for UI
export const PERMISSIONS_BY_CATEGORY: Record<string, string[]> = {
  'Discount Features': [PERMISSIONS.DISCOUNT_APPLY, PERMISSIONS.DISCOUNT_CREATE],
  'Payment Features': [PERMISSIONS.PAYMENT_DUE, PERMISSIONS.PAYMENT_WAIVE, PERMISSIONS.PAYMENT_SPLIT],
  'KOT Features': [PERMISSIONS.KOT_MODIFY, PERMISSIONS.KOT_CANCEL, PERMISSIONS.ORDER_CANCEL],
  'Customer Features': [PERMISSIONS.CUSTOMER_CREATE, PERMISSIONS.CUSTOMER_EDIT],
  'Table Features': [PERMISSIONS.TABLE_TRANSFER, PERMISSIONS.TABLE_MERGE],
  'Menu Features': [PERMISSIONS.MENU_TOGGLE_AVAILABILITY],
  'Reports': [PERMISSIONS.REPORT_VIEW, PERMISSIONS.REPORT_EXPORT, PERMISSIONS.REPORT_AUDIT],
  'Settings': [PERMISSIONS.SETTINGS_VIEW, PERMISSIONS.SETTINGS_PRINTER, PERMISSIONS.SETTINGS_SYNC],
  'Staff': [PERMISSIONS.STAFF_VIEW, PERMISSIONS.STAFF_MANAGE],
  'Cash Management': [PERMISSIONS.CASH_VIEW, PERMISSIONS.CASH_ADD_MOVEMENT],
  'Day End': [PERMISSIONS.DAY_END_VIEW, PERMISSIONS.DAY_END_TRIGGER, PERMISSIONS.DAY_END_HISTORY],
};

// ==========================================
// ROLE DEFAULTS (Feature permissions only)
// ==========================================
export const ROLE_DEFAULTS: Record<string, string[]> = {
  MANAGER: FEATURE_PERMISSIONS,
  CASHIER: [
    PERMISSIONS.DISCOUNT_APPLY,
    PERMISSIONS.PAYMENT_DUE,
    PERMISSIONS.PAYMENT_WAIVE,
    PERMISSIONS.KOT_MODIFY,
    PERMISSIONS.KOT_CANCEL,
    PERMISSIONS.ORDER_CANCEL,
    PERMISSIONS.CUSTOMER_CREATE,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_SYNC,
    PERMISSIONS.DAY_END_VIEW,
  ],
  WAITER: [
    PERMISSIONS.KOT_SEND,
    PERMISSIONS.KOT_MODIFY,
    PERMISSIONS.TABLE_TRANSFER,
    PERMISSIONS.CUSTOMER_CREATE,
  ],
  CHEF: [
    PERMISSIONS.KOT_MODIFY,
    PERMISSIONS.KOT_CANCEL,
    PERMISSIONS.MENU_TOGGLE_AVAILABILITY,
    PERMISSIONS.REPORT_VIEW,
  ],
};

export function getAllPermissions(): string[] {
  return [...BASIC_PERMISSIONS, ...FEATURE_PERMISSIONS];
}

export function getCategoryInfo(categoryName: string): { info: PermissionCategoryInfo[] } | null {
  const categoryPerms = PERMISSIONS_BY_CATEGORY[categoryName];
  if (!categoryPerms) return null;
  
  const infos = categoryPerms
    .map(p => PERMISSION_CATEGORIES[p as keyof typeof PERMISSION_CATEGORIES])
    .filter(Boolean) as PermissionCategoryInfo[];
  
  return { info: infos };
}

export type RoleType = 'MANAGER' | 'CASHIER' | 'WAITER' | 'CHEF';
