// server.js  –  Dine Suite Enterprise API
// ─────────────────────────────────────────────────────────────────────────────
// All route logic lives in /routes/*.routes.js
// All shared middleware lives in /middleware/*.middleware.js
// All helpers live in /helpers/*.helper.js
// ─────────────────────────────────────────────────────────────────────────────
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;

// ─── Core Middleware ──────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ type: ['application/json'] }));

// ─── Static: Serve release artifacts for electron-updater ─────────────────────
app.use('/releases', express.static(path.join(__dirname, 'public/releases')));

// ─── Static: Serve uploaded reports (Day End, etc.) ───────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Dev Request Logger ───────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ─── Route Modules ────────────────────────────────────────────────────────────
const authRoutes = require('./server/routes/auth.routes');
const hotelRoutes = require('./server/routes/hotel.routes');
const adminRoutes = require('./server/routes/admin.routes');
const staffRoutes = require('./server/routes/staff.routes');
const floorRoutes = require('./server/routes/floor.routes');
const menuRoutes = require('./server/routes/menu.routes');
const taxRoutes = require('./server/routes/tax.routes');       // ✅ ADDED – was missing
const billingRoutes = require('./server/routes/billing.routes');
const customersRoutes = require('./server/routes/customers.routes');
const discountRoutes = require('./server/routes/discounts.routes');
const posRoutes = require('./server/routes/pos.routes');
const expensesRoutes = require('./server/routes/expenses.routes');  // NEW: Expense sync
const dashboardRoutes = require('./server/routes/dashboard.routes'); // NEW: Dashboard stats
const syncRoutes = require('./server/routes/sync.routes');      // NEW: Direct sync routes

// NEW: Order sync & incremental sync
const posOrderRoutes = require('./server/routes/pos.orders.routes');
const posIncrementalRoutes = require('./server/routes/pos.sync.incremental.routes');
const updatesRoutes = require('./server/routes/updates.routes');      // Software updates
const dayEndReportRoutes = require('./server/routes/dayEndReport.routes'); // Day End Reports
const deviceRoutes = require('./server/routes/device.routes');

// ─── Mount Routes ─────────────────────────────────────────────────────────────

// Auth
app.use('/api/auth', authRoutes);

// Hotel management (create, mine, settings, license, partners, device)
app.use('/api/hotel', hotelRoutes);

// Admin panel (super admin only)
app.use('/api/admin', adminRoutes);

// Staff / employees
app.use('/api/hotel/staff', staffRoutes);

// Floor plan (areas & tables)
app.use('/api/hotel/floors', floorRoutes);   // GET  /api/hotel/floors/:hotelId


// Routes: /api/menu/categories  /api/menu/items  /api/menu/option-groups  etc.
app.use('/api/menu', menuRoutes);

app.use('/api/hotel', taxRoutes);

// Billing, tax config, subscription plans, Razorpay
app.use('/api/billing', billingRoutes);


// CRM / Customers
app.use('/api/crm', customersRoutes);

// Discounts
app.use('/api/discount', discountRoutes);

// POS device registration + sync
app.use('/api/pos', posRoutes);

// Expenses (dual-way sync)
app.use('/api/expenses', expensesRoutes);

// Dashboard stats
app.use('/api/dashboard', dashboardRoutes);

// Direct sync routes (NEW)
app.use('/api/sync', syncRoutes);

// NEW: Order sync (POS → Cloud)
app.use('/api/pos/orders', posOrderRoutes);

// Device heartbeats
app.use('/api/device', deviceRoutes);

// NEW: Incremental sync (Cloud → POS)
app.use('/api/pos/sync', posIncrementalRoutes);

// Software updates (publish & serve)
app.use('/api/updates', updatesRoutes);

// Day End Reports (POS upload & Portal fetch)
app.use('/api/day-end-reports', dayEndReportRoutes);



// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 Catch-all ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Dine Suite Enterprise Server running on port ${PORT}`);
  console.log(`   ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Routes loaded:`);
  console.log(`     - auth | hotel | admin | staff | floor | menu | tax`);
  console.log(`     - billing | crm | discounts | pos`);
  console.log(`     - expenses (NEW) | dashboard (NEW) | pos/orders (NEW)`);
  console.log(`\n   API Endpoints:`);
  console.log(`     - GET  /api/expenses/:hotelId`);
  console.log(`     - GET  /api/pos/orders/live?hotelId=xxx`);
  console.log(`     - GET  /api/dashboard/summary/:hotelId`);
  console.log(`     - GET  /api/dashboard/orders/:hotelId`);
  console.log(`\n`);
});