// routes/customers.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireDeviceAuth } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();


// ─── Search & List Customers ──────────────────────────────────────────────────
router.get('/:hotelId/customers', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;
  const { search, type } = req.query;
  const where = { hotelId };

  if (type && type !== 'ALL') where.type = type;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { companyName: { contains: search, mode: 'insensitive' } },
      { gstin: { contains: search, mode: 'insensitive' } }
    ];
  }

  try {
    const customers = await prisma.customer.findMany({ where, orderBy: { updatedAt: 'desc' }, take: 100 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// ─── Create Customer ──────────────────────────────────────────────────────────
router.post('/customer', authenticateToken, async (req, res) => {
  const { hotelId, name, phone, email, type = 'INDIVIDUAL', companyName, gstin, address, creditLimit = 0, dob, anniversary, notes } = req.body;

  try {
    if (!hotelId || !name?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: 'Hotel ID, name, and phone are required' });
    }

    const existing = await prisma.customer.findFirst({ where: { hotelId, phone, deletedAt: null } });
    if (existing) return res.status(409).json({ error: 'Customer with this phone already exists' });

    const newCustomer = await prisma.customer.create({
      data: {
        hotelId,
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim() || null,
        type,
        companyName: type === 'CORPORATE' ? companyName?.trim() : null,
        gstin: type === 'CORPORATE' ? gstin?.trim() : null,
        address: address?.trim() || null,
        creditLimit: parseFloat(creditLimit) || 0,
        currentBalance: 0,
        loyaltyPoints: 0,
        dob: dob ? new Date(dob) : null,
        anniversary: anniversary ? new Date(anniversary) : null,
        notes: notes?.trim() || null,
        isBlocked: false,
        deletedAt: null,
        lastModifiedBy: 'CLOUD',
        version: 1
      }
    });

    console.log(`[CRM] ✅ Customer created: ${newCustomer.id} - ${newCustomer.name}`);

    res.status(201).json(newCustomer);
  } catch (error) {
    console.error('[CRM] Create error:', error);
    res.status(500).json({ error: 'Failed to create customer', details: error.message });
  }
});

// ─── Get Customer Details ─────────────────────────────────────────────────────
router.get('/customer/:id', authenticateToken, async (req, res) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id },
      include: {
        orders: {
          take: 50,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            billNo: true,
            grandTotal: true,
            paidAmount: true,
            status: true,
            createdAt: true,
            type: true,
            paymentMode: true
          }
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Calculate past due amount
    const totalOrders = customer.orders.length;
    const totalSpent = customer.orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const totalPaid = customer.orders.reduce((sum, o) => sum + (o.paidAmount || 0), 0);
    const pastDue = totalSpent - totalPaid;

    res.json({
      ...customer,
      pastDue: pastDue > 0 ? pastDue : 0,
      totalOrders,
      totalSpent
    });
  } catch (error) {
    console.error('[CRM] Fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch details' });
  }
});

// ─── Accept Due Payment (Partial/Full) ────────────────────────────────────────
router.post('/customer/:id/pay', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, paymentMode, notes } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid payment amount is required' });
    }

    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    // Validate that amount doesn't exceed current balance (with tiny float tolerance)
    if (amount > customer.currentBalance + 0.01) {
      return res.status(400).json({ error: 'Payment amount exceeds current due balance' });
    }

    const newBalance = Math.max(0, customer.currentBalance - amount);

    const updatedCustomer = await prisma.customer.update({
      where: { id },
      data: {
        currentBalance: newBalance,
        lastModifiedBy: 'CLOUD',
        version: { increment: 1 }
      }
    });

    console.log(`[CRM] 💰 Payment accepted for ${customer.name}: ₹${amount}. New balance: ₹${newBalance}`);

    // Optionally log this as an AuditLog
    await prisma.auditLog.create({
      data: {
        hotelId: customer.hotelId,
        userId: req.user.id,
        action: 'CUSTOMER_PAYMENT',
        details: `Received ₹${amount} via ${paymentMode || 'UNKNOWN'}. Balance reduced from ₹${customer.currentBalance} to ₹${newBalance}. ${notes ? 'Notes: ' + notes : ''}`
      }
    });

    res.json(updatedCustomer);
  } catch (error) {
    console.error('[CRM] Payment error:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
});

// ─── Get Customer Order History ───────────────────────────────────────────────
router.get('/customer/:id/orders', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50 } = req.query;

    const orders = await prisma.order.findMany({
      where: { customerId: id },
      include: {
        items: {
          select: {
            id: true,
            quantity: true,
            unitPrice: true,
            totalPrice: true,
            menuItem: {
              select: { id: true, name: true }
            }
          }
        },
        payments: true,
        table: {
          select: { id: true, name: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit)
    });

    const totalSpent = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const totalPaid = orders.reduce((sum, o) => sum + (o.paidAmount || 0), 0);

    res.json({
      orders,
      summary: {
        totalOrders: orders.length,
        totalSpent,
        pastDue: totalSpent - totalPaid
      }
    });
  } catch (error) {
    console.error('[CRM] Order history error:', error);
    res.status(500).json({ error: 'Failed to fetch order history' });
  }
});

// ─── Sync Customer Credit Data from POS ───────────────────────────────────────
router.post('/sync', requireDeviceAuth, async (req, res) => {
  try {
    const { hotelId, customers } = req.body;

    if (!hotelId || !customers || !Array.isArray(customers)) {
      return res.status(400).json({ error: 'hotelId and customers array required' });
    }

    const updated = [];

    for (const customer of customers) {
      try {
        // Check if customer already exists by ID
        const existing = await prisma.customer.findUnique({ where: { id: customer.id } });

        if (existing) {
          // Customer found by ID — just update credit data
          await prisma.customer.update({
            where: { id: customer.id },
            data: {
              currentBalance: parseFloat(customer.currentBalance) || 0,
              creditLimit: parseFloat(customer.creditLimit) || 0,
              lastModifiedBy: 'POS'
            }
          });
        } else {
          // Customer not found by ID — check if phone already exists (created via portal)
          const byPhone = customer.phone ? await prisma.customer.findFirst({
            where: { hotelId, phone: customer.phone }
          }) : null;

          if (byPhone) {
            // Same person, different UUID — update the portal record's credit data
            await prisma.customer.update({
              where: { id: byPhone.id },
              data: {
                currentBalance: parseFloat(customer.currentBalance) || 0,
                creditLimit: parseFloat(customer.creditLimit) || 0,
                lastModifiedBy: 'POS'
              }
            });
          } else {
            // Genuinely new customer — create them
            await prisma.customer.create({
              data: {
                id: customer.id,
                hotelId,
                name: customer.name || 'Unknown',
                phone: customer.phone || '',
                type: 'INDIVIDUAL',
                creditLimit: parseFloat(customer.creditLimit) || 0,
                currentBalance: parseFloat(customer.currentBalance) || 0,
                loyaltyPoints: 0,
                isBlocked: false,
                lastModifiedBy: 'POS',
                version: 1
              }
            });
          }
        }
        updated.push(customer.id);
      } catch (err) {
        console.error('[CRM SYNC] Error syncing customer:', customer.id, err);
      }
    }

    console.log(`[CRM SYNC] ✅ Synced ${updated.length} customers from POS`);
    res.json({ success: true, updated });
  } catch (error) {
    console.error('[CRM SYNC ERROR]', error);
    res.status(500).json({ error: 'Failed to sync customers' });
  }
});

// ─── Create Customer from POS (Device Auth) ──────────────────────────────────
router.post('/pos/customer', requireDeviceAuth, async (req, res) => {
  const { name, phone, email, type = 'INDIVIDUAL', companyName, gstin, address, creditLimit = 0 } = req.body;
  const hotelId = req.device.hotelId;

  try {
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }

    const existing = await prisma.customer.findFirst({ where: { hotelId, phone, deletedAt: null } });
    if (existing) return res.status(409).json({ error: 'Customer with this phone already exists' });

    const newCustomer = await prisma.customer.create({
      data: {
        hotelId,
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim() || null,
        type,
        companyName: type === 'CORPORATE' ? companyName?.trim() : null,
        gstin: type === 'CORPORATE' ? gstin?.trim() : null,
        address: address?.trim() || null,
        creditLimit: parseFloat(creditLimit) || 0,
        currentBalance: 0,
        loyaltyPoints: 0,
        isBlocked: false,
        deletedAt: null,
        lastModifiedBy: 'POS',
        version: 1
      }
    });

    console.log(`[CRM] ✅ Customer created from POS: ${newCustomer.id} - ${newCustomer.name}`);
    res.status(201).json(newCustomer);
  } catch (error) {
    console.error('[CRM] POS Create error:', error);
    res.status(500).json({ error: 'Failed to create customer', details: error.message });
  }
});

// ─── Get Customer Changes for POS (Cloud → POS polling) ──────────────────────
router.get('/pos/changes/:hotelId', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.params;
  const { lastSyncAt } = req.query;

  console.log(`[CRM SYNC CLOUD→POS] Hotel ${hotelId}, since: ${lastSyncAt || 'beginning'}`);

  try {
    const lastSync = lastSyncAt ? new Date(lastSyncAt) : new Date(0);

    // Get customers created/updated since last sync (Cloud-originated only)
    const updatedCustomers = await prisma.customer.findMany({
      where: {
        hotelId,
        deletedAt: null,
        updatedAt: { gt: lastSync },
        lastModifiedBy: 'CLOUD'
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        type: true,
        companyName: true,
        gstin: true,
        address: true,
        creditLimit: true,
        currentBalance: true,
        loyaltyPoints: true,
        isBlocked: true,
        dob: true,
        anniversary: true,
        notes: true,
        version: true,
        updatedAt: true
      }
    });

    // Get deleted customers since last sync
    const deletedCustomers = await prisma.customer.findMany({
      where: {
        hotelId,
        deletedAt: { gt: lastSync },
        lastModifiedBy: 'CLOUD'
      },
      select: {
        id: true,
        deletedAt: true
      }
    });

    console.log(`[CRM SYNC CLOUD→POS] Updated: ${updatedCustomers.length}, Deleted: ${deletedCustomers.length}`);
    res.json({
      success: true,
      data: {
        customers: updatedCustomers,
        deleted: deletedCustomers.map(c => c.id),
        syncTime: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('[CRM SYNC CLOUD→POS ERROR]', error);
    res.status(500).json({ error: 'Customer sync failed', details: error.message });
  }
});

// ─── Delete Customer (Soft) ───────────────────────────────────────────────────
router.delete('/customer/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    if (customer.deletedAt) return res.status(410).json({ error: 'Customer already deleted' });

    const deleted = await prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date(), lastModifiedBy: 'CLOUD' }
    });

    console.log(`[CRM] ✅ Customer soft-deleted: ${deleted.id}`);
    res.json({ message: 'Customer deleted successfully', id: deleted.id });
  } catch (error) {
    console.error('[CRM] Delete error:', error);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

module.exports = router;