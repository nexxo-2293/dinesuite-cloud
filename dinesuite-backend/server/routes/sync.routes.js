// server/routes/sync.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { requireDeviceAuth, authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ==========================================
// ORDERS: POS → Cloud Sync
// ==========================================

/**
 * POST /api/sync/orders/push
 * Push unsynced orders from POS to cloud
 */
router.post('/orders/push', requireDeviceAuth, async (req, res) => {
  const { orders } = req.body;
  const { hotelId } = req.device;

  console.log(`[SYNC ROUTE] Receiving ${orders?.length || 0} orders for hotel ${hotelId}`);

  if (!orders || !Array.isArray(orders) || orders.length === 0) {
    return res.status(400).json({ error: 'Orders array required' });
  }

  try {
    const syncedIds = [];
    const errors = [];

    for (const order of orders) {
      try {
        // Check if order already exists
        const existing = await prisma.order.findUnique({
          where: { id: order.id }
        });

        if (existing) {
          // If POS is reporting a cancellation, update the cloud record
          if (order.status === 'CANCELLED' && existing.status !== 'CANCELLED') {
            await prisma.order.update({
              where: { id: order.id },
              data: {
                status: 'CANCELLED',
                cancellationReason: order.cancellation_reason || null,
              }
            });
            console.log(`🔄 [ORDER SYNC] Order ${order.id} updated to CANCELLED`);
          } else {
            console.log(`⚠️  [ORDER SYNC] Order ${order.id} already exists, skipping`);
          }
          syncedIds.push(order.id);
          continue;
        }

        console.log(`📥 [SYNC] Creating order ${order.id} with ${order.items?.length || 0} items`);

        // Create order with items and payments
        await prisma.order.create({
          data: {
            id: order.id,
            hotelId,
            employeeId: order.employee_id || order.settled_by,
            tableId: order.table_id,
            customerId: order.customer_id,
            orderNumber: order.order_number || 0,
            status: order.status === 'CANCELLED' ? 'CANCELLED' : 'COMPLETED',
            type: order.order_type || 'DINE_IN',
            subTotal: parseFloat(order.sub_total) || 0,
            taxTotal: parseFloat(order.tax_total) || 0,
            discountTotal: parseFloat(order.discount_total) || 0,
            grandTotal: parseFloat(order.bill_amount) || 0,
            billNo: order.bill_no,
            billDate: order.bill_date ? new Date(order.bill_date) : null,
            businessDate: order.business_date ? new Date(order.business_date) : null,
            billType: order.bill_type || 'NORMAL',
            paymentMode: order.payment_mode,
            paidAmount: parseFloat(order.paid_amount) || 0,
            waivedOff: parseFloat(order.waived_off) || 0,
            cancellationReason: order.cancellation_reason,
            firstKotAt: order.first_kot_at ? new Date(order.first_kot_at) : null,
            completedAt: order.settled_at ? new Date(order.settled_at) : null,
            preparationTime: order.preparation_time ? parseInt(order.preparation_time) : null,
            parentSessionId: order.parent_session_id,
            splitIndex: order.split_index ? parseInt(order.split_index) : null,
            splitCount: order.split_count ? parseInt(order.split_count) : null,
            deviceUuid: req.device.deviceId,
            items: {
              create: (order.items || []).map(item => ({
                id: item.id || `item_${Date.now()}_${Math.random()}`,
                menuItemId: item.product_id,
                quantity: parseInt(item.qty) || 1,
                unitPrice: parseFloat(item.price),
                taxAmount: parseFloat(item.tax_amount) || 0,
                totalPrice: parseFloat(item.total) || 0,
                notes: item.note || null
              }))
            },
            payments: {
              create: (order.payments || []).map(payment => ({
                id: payment.id || `pay_${Date.now()}_${Math.random()}`,
                hotelId,
                amount: parseFloat(payment.amount),
                method: payment.method || payment.payment_mode,
                transactionRef: payment.transaction_ref || null
              }))
            },
            kots: {
              create: (order.kots || []).map(kot => ({
                id: kot.id || `kot_${Date.now()}_${Math.random()}`,
                sequenceNo: parseInt(kot.sequence_no),
                startedAt: kot.started_at ? new Date(kot.started_at) : null,
                foodReadyAt: kot.food_ready_at ? new Date(kot.food_ready_at) : null,
                kitchenNote: kot.kitchen_note || null,
                items: {
                  create: (kot.items || []).map(item => ({
                    id: item.id || `kotitem_${Date.now()}_${Math.random()}`,
                    productId: item.product_id,
                    name: item.name,
                    qty: parseInt(item.qty),
                    price: parseFloat(item.price),
                    total: parseFloat(item.total),
                    addons: item.addons,
                    note: item.note
                  }))
                }
              }))
            }
          }
        });

        syncedIds.push(order.id);
        console.log(`✅ [SYNC] Order ${order.id} synced successfully`);
      } catch (err) {
        console.error(`❌ [SYNC] Error syncing order ${order.id}:`, err);
        errors.push({ id: order.id, error: err.message });
      }
    }

    console.log(`✅ [SYNC] Successfully synced ${syncedIds.length} orders`);
    res.json({ success: true, syncedIds, errors });
  } catch (error) {
    console.error('[SYNC ROUTE ERROR]', error);
    res.status(500).json({ error: 'Sync failed', details: error.message });
  }
});

// ==========================================
// EXPENSES: POS → Cloud Sync
// ==========================================

/**
 * POST /api/sync/expenses/push
 * Push expenses from POS to cloud
 */
router.post('/expenses/push', requireDeviceAuth, async (req, res) => {
  const { expenses } = req.body;
  const { hotelId } = req.device;

  console.log(`[SYNC ROUTE] Receiving ${expenses?.length || 0} expenses for hotel ${hotelId}`);

  if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
    return res.status(400).json({ error: 'Expenses array required' });
  }

  try {
    const syncedIds = [];
    const errors = [];

    for (const expense of expenses) {
      try {
        // Check if expense already exists
        const existing = await prisma.expense.findUnique({
          where: { id: expense.id }
        });

        if (existing) {
          console.log(`⚠️ [SYNC] Expense ${expense.id} already exists, skipping`);
          syncedIds.push(expense.id);
          continue;
        }

        console.log(`📥 [SYNC] Creating expense ${expense.id}: ${expense.category} - ₹${expense.amount}`);

        // Create expense
        await prisma.expense.create({
          data: {
            id: expense.id,
            hotelId,
            title: expense.category || expense.title,
            amount: parseFloat(expense.amount),
            category: expense.category,
            description: expense.description || null,
            paymentMode: expense.payment_mode || expense.paymentMode || null,
            billNumber: expense.bill_number || expense.billNumber || null,
            notes: expense.notes || null,
            paidBy: expense.paid_by || expense.paidBy || null,
            createdBy: expense.created_by || expense.createdBy || null,
            date: expense.date ? new Date(expense.date) : new Date(expense.created_at || Date.now()),
            lastModifiedBy: 'POS',
            version: 1
          }
        });

        syncedIds.push(expense.id);
        console.log(`✅ [SYNC] Expense ${expense.id} synced successfully`);
      } catch (err) {
        console.error(`❌ [SYNC] Error syncing expense ${expense.id}:`, err);
        errors.push({ id: expense.id, error: err.message });
      }
    }

    console.log(`✅ [SYNC] Successfully synced ${syncedIds.length} expenses`);
    res.json({ success: true, syncedIds, errors });
  } catch (error) {
    console.error('[SYNC ROUTE ERROR]', error);
    res.status(500).json({ error: 'Sync failed', details: error.message });
  }
});

/**
 * DELETE /api/sync/expenses/delete/:id
 * Delete expense (synced from POS)
 */
router.delete('/expenses/delete/:id', requireDeviceAuth, async (req, res) => {
  const { id } = req.params;
  const { hotelId } = req.device;

  console.log(`[SYNC ROUTE] Deleting expense ${id} for hotel ${hotelId}`);

  try {
    const expense = await prisma.expense.findUnique({
      where: { id }
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (expense.hotelId !== hotelId) {
      return res.status(403).json({ error: 'Unauthorized - expense belongs to different hotel' });
    }

    await prisma.expense.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        lastModifiedBy: 'POS',
        version: { increment: 1 }
      }
    });

    console.log(`✅ [SYNC] Expense ${id} deleted successfully`);
    res.json({ success: true });
  } catch (error) {
    console.error('[SYNC ROUTE ERROR]', error);
    res.status(500).json({ error: 'Delete failed', details: error.message });
  }
});

module.exports = router;
