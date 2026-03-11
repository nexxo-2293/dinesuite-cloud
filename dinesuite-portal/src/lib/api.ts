const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = localStorage.getItem('token');

  // ✅ Use a plain object (safe to index)
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  // ✅ Only set JSON header when body is NOT FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const url = `${API_URL}${endpoint}`;
  console.log('Fetching:', url, options);


  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    // optional logout / redirect
    // window.location.href = '/login';
  }

  return response;
}

// ═══════════════════════════════════════════════════════════
// EXPENSES API
// ═══════════════════════════════════════════════════════════

export interface Expense {
  id: string;
  hotelId: string;
  title: string;
  amount: number;
  category: string;
  description?: string | null;
  paymentMode?: string | null;
  billNumber?: string | null;
  notes?: string | null;
  paidBy?: string | null;
  createdBy?: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface ExpenseFormData {
  title: string;
  amount: number;
  category: string;
  description?: string;
  paymentMode?: string;
  billNumber?: string;
  notes?: string;
  paidBy?: string;
  date?: string;
}

export const expensesApi = {
  async getAll(hotelId: string, params?: { startDate?: string; endDate?: string; limit?: number }): Promise<Expense[]> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);
    if (params?.limit) queryParams.set('limit', params.limit.toString());

    const res = await fetchWithAuth(`/api/expenses/${hotelId}?${queryParams.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },

  async create(hotelId: string, data: ExpenseFormData): Promise<Expense> {
    const res = await fetchWithAuth('/api/expenses', {
      method: 'POST',
      body: JSON.stringify({ ...data, hotelId })
    });
    if (!res.ok) throw new Error('Failed to create expense');
    return res.json();
  },

  async update(id: string, data: Partial<ExpenseFormData>): Promise<Expense> {
    const res = await fetchWithAuth(`/api/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update expense');
    return res.json();
  },

  async delete(id: string): Promise<void> {
    const res = await fetchWithAuth(`/api/expenses/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete expense');
  }
};

// ═══════════════════════════════════════════════════════════
// ORDERS API
// ═══════════════════════════════════════════════════════════

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  unitPrice: number;
  taxAmount: number;
  totalPrice: number;
  notes?: string | null;
}

export interface OrderPayment {
  id: string;
  orderId: string;
  hotelId: string;
  amount: number;
  method: string;
  transactionRef?: string | null;
  createdAt: string;
}

export interface SettlementKotItem {
  id: string;
  kotId: string;
  productId: string;
  name: string;
  qty: number;
  price: number;
  total: number;
  addons?: string | null;
  note?: string | null;
}

export interface SettlementKot {
  id: string;
  orderId: string;
  sequenceNo: number;
  startedAt?: string | null;
  foodReadyAt?: string | null;
  kitchenNote?: string | null;
  createdAt: string;
  items: SettlementKotItem[];
}

export interface Order {
  id: string;
  hotelId: string;
  employeeId: string;
  tableId?: string | null;
  customerId?: string | null;
  orderNumber: number;
  status: 'PENDING' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
  type: string;
  subTotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  billNo?: string | null;
  billDate?: string | null;
  businessDate?: string | null;
  billType?: string | null;
  paymentMode?: string | null;
  paidAmount?: number | null;
  waivedOff?: number | null;
  cancellationReason?: string | null;
  firstKotAt?: string | null;
  completedAt?: string | null;
  preparationTime?: number | null;
  parentSessionId?: string | null;
  splitIndex?: number | null;
  splitCount?: number | null;
  deviceUuid?: string | null;
  createdAt: string;
  updatedAt: string;
  employee?: { id: string; name: string; role: string };
  table?: { id: string; name: string };
  customer?: { id: string; name: string; phone: string };
  items: OrderItem[];
  payments: OrderPayment[];
  kots: SettlementKot[];
}

export const ordersApi = {
  async getAll(hotelId: string, params?: { limit?: number; status?: string; startDate?: string; endDate?: string }): Promise<Order[]> {
    const queryParams = new URLSearchParams({ hotelId });
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.status) queryParams.set('status', params.status);
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);

    const res = await fetchWithAuth(`/api/pos/orders/live?${queryParams.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async getById(id: string): Promise<Order> {
    const res = await fetchWithAuth(`/api/pos/orders/${id}`);
    if (!res.ok) throw new Error('Failed to fetch order');
    return res.json();
  },

  async getStats(hotelId: string, params?: { startDate?: string; endDate?: string }): Promise<{
    totalRevenue: number;
    totalOrders: number;
    cancelledOrders: number;
    avgOrderValue: number;
    totalDiscount: number;
    totalWaivedOff: number;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);

    const res = await fetchWithAuth(`/api/dashboard/orders/${hotelId}?${queryParams.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch order stats');
    return res.json();
  }
};

// ═══════════════════════════════════════════════════════════
// DASHBOARD API
// ═══════════════════════════════════════════════════════════

export const dashboardApi = {
  async getSummary(hotelId: string, params?: { startDate?: string; endDate?: string }): Promise<{
    revenue: number;
    ordersCount: number;
    expensesAmount: number;
    netRevenue: number;
    topItems: { productId: string; name?: string; _sum: { quantity: number } }[];
    date: string;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);

    const res = await fetchWithAuth(`/api/dashboard/summary/${hotelId}?${queryParams.toString()}`);
    if (!res.ok) {
      const error = await res.text();
      console.error('Dashboard summary error:', error);
      throw new Error('Failed to fetch dashboard summary');
    }
    return res.json();
  },

  async getAllHotelsSummary(params?: { startDate?: string; endDate?: string }): Promise<{
    revenue: number;
    ordersCount: number;
    expensesAmount: number;
    netRevenue: number;
    profitShare: number;
    revenueByHotel: Record<string, { revenue: number; ownershipShare: number; userShare: number }>;
    topItems: { productId: string; _sum: { quantity: number } }[];
    hotelsCount: number;
    date: string;
  }> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);

    const res = await fetchWithAuth(`/api/dashboard/summary/all?${queryParams.toString()}`);
    if (!res.ok) {
      const error = await res.text();
      console.error('All hotels dashboard summary error:', error);
      throw new Error('Failed to fetch dashboard summary');
    }
    return res.json();
  },

  async getOrderTypeBreakdown(hotelId: string, params?: { startDate?: string; endDate?: string }): Promise<{
    type: string;
    count: number;
    revenue: number;
  }[]> {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);

    const res = await fetchWithAuth(`/api/dashboard/order-types/${hotelId}?${queryParams.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch order type breakdown');
    return res.json();
  },

  async get7DayRevenue(hotelId: string): Promise<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
  }[]> {
    const res = await fetchWithAuth(`/api/dashboard/7day-revenue/${hotelId}`);
    if (!res.ok) throw new Error('Failed to fetch 7-day revenue data');
    return res.json();
  }
};
