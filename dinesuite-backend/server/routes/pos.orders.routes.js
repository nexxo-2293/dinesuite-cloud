// routes/pos.orders.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { requireDeviceAuth, authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ==========================================
// POS → CLOUD: Order/Settlement Sync
// ==========================================

/**
 * POST /pos/orders/sync
 * Upload settled orders from POS to cloud
 * This syncs the settlements table data to cloud Order model
 *
 * Body: { orders: Array<SettlementOrder> }
 * Returns: { success: true, syncedIds: [...] }
 */
router.post('/sync', requireDeviceAuth, async (req, res) => {
  const { orders } = req.body;
  const { hotelId } = req.device;

  if (!orders || !Array.isArray(orders)) {
    return res.status(400).json({ error: 'Orders array required' });
  }

  console.log(`[ORDER SYNC] Receiving ${orders.length} orders from Hotel ${hotelId}`);
  console.log('[ORDER SYNC] First order sample:', JSON.stringify(orders[0], null, 2));

  try {
    const syncedIds = [];
    const errors = [];

    for (const order of orders) {
      try {
        // Check if order already exists by id only
        const existing = await prisma.order.findUnique({
          where: { id: order.id }
        });

        if (existing) {
          // If POS is reporting a cancellation, update the cloud record
          if (order.status === 'CANCELLED' && existing.status !== 'CANCELLED') {
            await prisma.order.update({
              where: { id: existing.id },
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

        // Generate a globally unique orderNumber for this hotel
        // (POS bill_no resets daily, so we can't use it as the cloud orderNumber)
        const maxOrder = await prisma.order.aggregate({
          where: { hotelId },
          _max: { orderNumber: true }
        });
        const nextOrderNumber = (maxOrder._max.orderNumber || 0) + 1;

        // Parse order items - use items array from POS (populated from KOT items or session_cart)
        const orderItems = (order.items || []).map(item => ({
          id: item.id || `item_${Date.now()}_${Math.random()}`,
          menuItemId: item.product_id,
          quantity: parseInt(item.qty) || 1,
          unitPrice: parseFloat(item.price),
          taxAmount: parseFloat(item.tax_amount) || 0,
          totalPrice: parseFloat(item.total) || 0,
          notes: item.note || null
        }));

        console.log(`[ORDER SYNC] Order ${order.id} has ${orderItems.length} items`);

        // Parse payments from order
        const payments = (order.payments || []).map(payment => ({
          id: payment.id || `pay_${Date.now()}_${Math.random()}`,
          hotelId,
          amount: payment.amount,
          method: payment.method || payment.payment_mode,
          transactionRef: payment.transaction_ref || null
        }));

        // Parse KOTs from order - properly format nested items with { create: [...] }
        const kots = (order.kots || []).map(kot => ({
          id: kot.id || `kot_${Date.now()}_${Math.random()}`,
          sequenceNo: kot.sequence_no,
          startedAt: kot.started_at ? new Date(kot.started_at) : null,
          foodReadyAt: kot.food_ready_at ? new Date(kot.food_ready_at) : null,
          kitchenNote: kot.kitchen_note || null,
          items: {
            create: (kot.items || []).map(item => ({
              id: item.id || `kotitem_${Date.now()}_${Math.random()}`,
              productId: item.product_id,
              name: item.name,
              qty: item.qty,
              price: item.price,
              total: item.total,
              addons: item.addons ? (typeof item.addons === 'string' ? item.addons : JSON.stringify(item.addons)) : null,
              note: item.note || null
            }))
          }
        }));

        console.log(`[ORDER SYNC] Order ${order.id} has ${kots.length} KOTs`);

        // Validate tableId exists in cloud before setting FK
        let validTableId = null;
        if (order.table_id) {
          const tableExists = await prisma.table.findUnique({ where: { id: order.table_id } });
          if (tableExists) validTableId = order.table_id;
        }

        // Validate customerId exists in cloud before setting FK
        let validCustomerId = null;
        if (order.customer_id) {
          const customerExists = await prisma.customer.findUnique({ where: { id: order.customer_id } });
          if (customerExists) validCustomerId = order.customer_id;
        }

        // Create order with all relations
        await prisma.order.create({
          data: {
            id: order.id,
            hotelId,
            employeeId: order.employee_id || order.settled_by,
            tableId: validTableId,
            customerId: validCustomerId,
            orderNumber: nextOrderNumber,
            status: order.status === 'CANCELLED' ? 'CANCELLED' : 'COMPLETED',
            type: order.order_type || 'DINE_IN',

            // Financial data
            subTotal: order.bill_amount || order.sub_total || 0,
            taxTotal: order.tax_total || 0,
            discountTotal: order.discount_total || 0,
            grandTotal: order.bill_amount || 0,

            // Settlement fields
            billNo: order.bill_no,
            billDate: order.bill_date ? new Date(order.bill_date) : null,
            businessDate: order.business_date ? new Date(order.business_date) : (order.bill_date ? new Date(order.bill_date) : null),
            billType: order.bill_type || 'NORMAL',
            paymentMode: order.payment_mode,
            paidAmount: order.paid_amount,
            waivedOff: order.waived_off || 0,
            cancellationReason: order.cancellation_reason,

            // Timer tracking
            firstKotAt: order.first_kot_at ? new Date(order.first_kot_at) : null,
            completedAt: order.settled_at ? new Date(order.settled_at) : null,
            preparationTime: order.preparation_time,

            // Split bill info
            parentSessionId: order.parent_session_id,
            splitIndex: order.split_index,
            splitCount: order.split_count,

            deviceUuid: order.device_uuid || req.device.deviceId,

            // Relations
            items: { create: orderItems },
            payments: { create: payments },
            kots: { create: kots }
          }
        });

        syncedIds.push(order.id);
        console.log(`✅ [ORDER SYNC] Order ${order.id} synced successfully`);
      } catch (err) {
        console.error(`[ORDER SYNC ERROR] ID=${order.id}`, err);
        errors.push({
          id: order.id,
          error: err.message,
          stack: err.stack
        });
      }
    }

    console.log(`✅ [ORDER SYNC] Successfully synced ${syncedIds.length}/${orders.length} orders`);
    res.json({ success: true, syncedIds, errors });

  } catch (error) {
    console.error('[ORDER SYNC ERROR]', error);
    res.status(500).json({ error: 'Order sync failed', details: error.message });
  }
});

/**
 * GET /pos/orders/pending
 * Get pending orders for a device (for retry logic)
 */
router.get('/pending', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.device;

  try {
    res.json({ success: true, pending: [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/pos/orders/live
 * Get live orders for dashboard (similar to live page)
 * Authentication: Token (for portal)
 */
router.get('/live', authenticateToken, async (req, res) => {
  const { hotelId } = req.query;
  const { limit = 100, status, startDate, endDate } = req.query;

  if (!hotelId) {
    return res.status(400).json({ error: 'hotelId query parameter required' });
  }

  console.log('[ORDER LIVE GET] Request:', {
    hotelId,
    userId: req.user.userId,
    query: { limit, status, startDate, endDate }
  });

  try {
    // Validate hotel access
    const access = await prisma.hotelAccess.findUnique({
      where: {
        userId_hotelId: { userId: req.user.userId, hotelId }
      }
    });

    if (!access) {
      console.log('[ORDER LIVE GET] Access denied for user:', req.user.userId);
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const where = { hotelId };

    if (status) {
      where.status = status;
    }

    if (startDate && endDate) {
      where.businessDate = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    console.log('[ORDER LIVE GET] Query where:', where);

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        payments: true,
        kots: {
          include: {
            items: true
          }
        },
        table: true,
        customer: true,
        employee: {
          select: {
            id: true,
            name: true,
            role: true
          }
        }
      },
      orderBy: [{ businessDate: 'desc' }, { createdAt: 'desc' }],
      take: parseInt(limit)
    });

    console.log('[ORDER LIVE GET] Found:', orders.length, 'orders');

    res.json(orders);
  } catch (error) {
    console.error('[ORDER LIVE FETCH ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
