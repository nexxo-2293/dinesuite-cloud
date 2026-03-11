// routes/expenses.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, requireDeviceAuth } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();


/* =========================================================
   ACCESS VALIDATION
========================================================= */

async function validateHotelAccess(userId, hotelId) {
  const access = await prisma.hotelAccess.findUnique({
    where: {
      userId_hotelId: { userId, hotelId }
    }
  });
  return !!access;
}

/* =========================================================
   CLOUD API (for Portal/Owner access)
========================================================= */

// GET /api/expenses/:hotelId - Get all expenses for a hotel
router.get('/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { startDate, endDate, limit } = req.query;

    console.log('[EXPENSE GET] Request:', {
      hotelId,
      userId: req.user.userId,
      query: { startDate, endDate, limit }
    });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) {
      console.log('[EXPENSE GET] Access denied for user:', req.user.userId);
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const where = {
      hotelId,
      deletedAt: null
    };

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    console.log('[EXPENSE GET] Query where:', where);

    const expenses = await prisma.expense.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit ? parseInt(limit) : 100
    });

    console.log('[EXPENSE GET] Found:', expenses.length, 'expenses');

    res.json(expenses);
  } catch (err) {
    console.error('[EXPENSE GET ERROR]', err);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// POST /api/expenses - Create expense from cloud/portal
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { hotelId, title, amount, category, description, paymentMode, billNumber, notes, paidBy, date } = req.body;

    if (!hotelId || !title || !amount || !category) {
      return res.status(400).json({ error: 'hotelId, title, amount, and category required' });
    }

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const expense = await prisma.expense.create({
      data: {
        hotelId,
        title,
        amount: parseFloat(amount),
        category,
        description: description || null,
        paymentMode: paymentMode || null,
        billNumber: billNumber || null,
        notes: notes || null,
        paidBy: paidBy || null,
        createdBy: req.user.userId,
        date: date ? new Date(date) : new Date()
      }
    });

    console.log(`[EXPENSE CREATED] Hotel=${hotelId} ID=${expense.id}`);

    res.json(expense);
  } catch (err) {
    console.error('[EXPENSE CREATE ERROR]', err);
    res.status(500).json({ error: 'Failed to create expense' });
  }
});

// PUT /api/expenses/:id - Update expense from cloud/portal
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, category, description, paymentMode, billNumber, notes, paidBy, date } = req.body;

    const expense = await prisma.expense.findUnique({
      where: { id }
    });

    if (!expense || expense.deletedAt) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const hasAccess = await validateHotelAccess(req.user.userId, expense.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.expense.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(amount !== undefined && { amount: parseFloat(amount) }),
        ...(category !== undefined && { category }),
        ...(description !== undefined && { description }),
        ...(paymentMode !== undefined && { paymentMode }),
        ...(billNumber !== undefined && { billNumber }),
        ...(notes !== undefined && { notes }),
        ...(paidBy !== undefined && { paidBy }),
        ...(date !== undefined && { date: new Date(date) }),
        lastModifiedBy: 'CLOUD',
        version: { increment: 1 }
      }
    });

    console.log(`[EXPENSE UPDATED] Hotel=${expense.hotelId} ID=${id}`);

    res.json(updated);
  } catch (err) {
    console.error('[EXPENSE UPDATE ERROR]', err);
    res.status(500).json({ error: 'Failed to update expense' });
  }
});

// DELETE /api/expenses/:id - Soft delete expense from cloud/portal
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await prisma.expense.findUnique({
      where: { id }
    });

    if (!expense || expense.deletedAt) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const hasAccess = await validateHotelAccess(req.user.userId, expense.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.expense.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        lastModifiedBy: 'CLOUD',
        version: { increment: 1 }
      }
    });

    console.log(`[EXPENSE DELETED CLOUD→POS] Hotel=${expense.hotelId} ID=${id}`);

    res.json({ success: true });
  } catch (err) {
    console.error('[EXPENSE DELETE ERROR]', err);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

/* =========================================================
   POS SYNC API (Device-authenticated)
========================================================= */

// POST /pos/expenses/sync - Upload expenses from POS to cloud
router.post('/pos/sync', requireDeviceAuth, async (req, res) => {
  const { expenses } = req.body;
  const { hotelId } = req.device;

  if (!expenses || !Array.isArray(expenses)) {
    return res.status(400).json({ error: 'Expenses array required' });
  }

  console.log(`[EXPENSE SYNC POS→CLOUD] Receiving ${expenses.length} expenses from Hotel ${hotelId}`);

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
          // Already synced, skip
          console.log(`⚠️  [EXPENSE SYNC] Expense ${expense.id} already exists, skipping`);
          syncedIds.push(expense.id);
          continue;
        }

        // Create new expense from POS
        await prisma.expense.create({
          data: {
            id: expense.id,
            hotelId,
            title: expense.category || expense.title,
            amount: expense.amount,
            category: expense.category,
            description: expense.description || null,
            paymentMode: expense.payment_mode || expense.paymentMode || null,
            billNumber: expense.bill_number || expense.billNumber || null,
            notes: expense.notes || null,
            createdBy: expense.created_by || expense.createdBy || null,
            date: expense.date ? new Date(expense.date) : new Date(expense.created_at || Date.now()),
            lastModifiedBy: 'POS',
            version: 1
          }
        });

        syncedIds.push(expense.id);
        console.log(`✅ [EXPENSE SYNC] Expense ${expense.id} synced`);
      } catch (err) {
        console.error(`[EXPENSE SYNC ERROR] ID=${expense.id}`, err);
        errors.push({
          id: expense.id,
          error: err.message
        });
      }
    }

    console.log(`✅ [EXPENSE SYNC] Successfully synced ${syncedIds.length} expenses`);
    res.json({ success: true, syncedIds, errors });
  } catch (error) {
    console.error('[EXPENSE SYNC CRITICAL ERROR]', error);
    res.status(500).json({ error: 'Expense sync failed', details: error.message });
  }
});

// GET /pos/expenses/changes/:hotelId - Get expense changes since last sync (CLOUD→POS)
router.get('/pos/changes/:hotelId', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.params;
  const { lastSyncAt } = req.query;

  console.log(`[EXPENSE SYNC CLOUD→POS] Hotel ${hotelId}, since: ${lastSyncAt || 'beginning'}`);

  try {
    const lastSync = lastSyncAt ? new Date(lastSyncAt) : new Date(0);

    // Get expenses created/updated since last sync
    const updatedExpenses = await prisma.expense.findMany({
      where: {
        hotelId,
        deletedAt: null,
        updatedAt: { gt: lastSync },
        lastModifiedBy: 'CLOUD' // Only send cloud-originated changes to POS
      },
      select: {
        id: true,
        title: true,
        amount: true,
        category: true,
        description: true,
        paymentMode: true,
        billNumber: true,
        notes: true,
        createdBy: true,
        date: true,
        createdAt: true,
        version: true
      }
    });

    // Get deleted expenses since last sync
    const deletedExpenses = await prisma.expense.findMany({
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

    const result = {
      expenses: updatedExpenses.map(e => ({
        ...e,
        category: e.category,
        payment_mode: e.paymentMode,
        bill_number: e.billNumber,
        created_by: e.createdBy,
        created_at: e.createdAt
      })),
      deleted: deletedExpenses.map(e => e.id),
      syncTime: new Date().toISOString()
    };

    console.log(`[EXPENSE SYNC CLOUD→POS] Updated: ${updatedExpenses.length}, Deleted: ${deletedExpenses.length}`);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[EXPENSE SYNC CLOUD→POS ERROR]', error);
    res.status(500).json({ error: 'Expense sync failed', details: error.message });
  }
});

// POST /pos/expenses/update - Update expense from POS to cloud
router.post('/pos/update', requireDeviceAuth, async (req, res) => {
  const { expense } = req.body;
  const { hotelId } = req.device;

  if (!expense || !expense.id) {
    return res.status(400).json({ error: 'Expense data required' });
  }

  console.log(`[EXPENSE UPDATE POS→CLOUD] Hotel ${hotelId}, ID: ${expense.id}`);

  try {
    const existing = await prisma.expense.findUnique({
      where: { id: expense.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (existing.hotelId !== hotelId) {
      return res.status(403).json({ error: 'Unauthorized - expense belongs to different hotel' });
    }

    const updated = await prisma.expense.update({
      where: { id: expense.id },
      data: {
        ...(expense.title !== undefined && { title: expense.title }),
        ...(expense.amount !== undefined && { amount: parseFloat(expense.amount) }),
        ...(expense.category !== undefined && { category: expense.category }),
        ...(expense.description !== undefined && { description: expense.description }),
        ...(expense.paymentMode !== undefined && { paymentMode: expense.paymentMode }),
        ...(expense.billNumber !== undefined && { billNumber: expense.billNumber }),
        ...(expense.notes !== undefined && { notes: expense.notes }),
        ...(expense.date !== undefined && { date: new Date(expense.date) }),
        lastModifiedBy: 'POS',
        version: { increment: 1 }
      }
    });

    console.log(`[EXPENSE UPDATED POS→CLOUD] ID=${expense.id}`);
    res.json({ success: true, expense: updated });
  } catch (error) {
    console.error('[EXPENSE UPDATE POS→CLOUD ERROR]', error);
    res.status(500).json({ error: 'Expense update failed', details: error.message });
  }
});

// DELETE /pos/expenses/delete - Soft delete expense from POS
router.delete('/pos/delete/:id', requireDeviceAuth, async (req, res) => {
  const { id } = req.params;
  const { hotelId } = req.device;

  console.log(`[EXPENSE DELETE POS→CLOUD] Hotel ${hotelId}, ID: ${id}`);

  try {
    const existing = await prisma.expense.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    if (existing.hotelId !== hotelId) {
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

    console.log(`[EXPENSE DELETED POS→CLOUD] ID=${id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('[EXPENSE DELETE POS→CLOUD ERROR]', error);
    res.status(500).json({ error: 'Expense delete failed', details: error.message });
  }
});

module.exports = router;
