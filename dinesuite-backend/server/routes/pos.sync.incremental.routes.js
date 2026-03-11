// routes/pos.sync.incremental.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { requireDeviceAuth } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ==========================================
// CLOUD → POS: Incremental Sync
// ==========================================

/**
 * GET /pos/sync/incremental/:hotelId
 * Get only changed data since last sync
 * 
 * Query: lastSyncAt (ISO timestamp)
 * Returns: { menu, staff, customers, discounts, priceOverrides }
 */
router.get('/incremental/:hotelId', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.params;
  const { lastSyncAt } = req.query;

  console.log(`[INCREMENTAL SYNC] Hotel ${hotelId}, since: ${lastSyncAt || 'beginning'}`);

  try {
    const lastSync = lastSyncAt ? new Date(lastSyncAt) : new Date(0);

    const result = {
      menu: [],
      staff: [],
      customers: [],
      discounts: [],
      priceOverrides: [],
      expenses: [],
      deletedExpenses: [],
      syncTime: new Date().toISOString()
    };

    // 1. Menu changes (items with updated prices or availability)
    const menuChanges = await prisma.menuItem.findMany({
      where: {
        hotelId,
        deletedAt: null,
        updatedAt: { gt: lastSync }
      },
      include: {
        taxes: { include: { tax: true } },
        optionGroups: {
          include: {
            options: {
              include: {
                nestedOptionGroups: { include: { options: true } }
              }
            }
          }
        }
      }
    });

    if (menuChanges.length > 0) {
      // Group by category
      const categoriesMap = new Map();
      
      for (const item of menuChanges) {
        const category = await prisma.menuCategory.findUnique({
          where: { id: item.categoryId }
        });

        if (!categoriesMap.has(category.id)) {
          categoriesMap.set(category.id, {
            id: category.id,
            name: category.name,
            parentId: category.parentId,
            sortOrder: category.sortOrder,
            items: []
          });
        }

        categoriesMap.get(category.id).items.push({
          id: item.id,
          name: item.name,
          description: item.description,
          basePrice: item.basePrice,
          foodType: item.foodType,
          shortCode: item.shortCode,
          itemCode: item.itemCode,
          isAvailable: item.isAvailable,
          isTaxInclusive: item.isTaxInclusive,
          taxes: item.taxes.map(t => ({
            id: t.tax.id,
            name: t.tax.name,
            taxType: t.tax.taxType,
            cgstRate: t.tax.cgstRate,
            sgstRate: t.tax.sgstRate,
            vatRate: t.tax.vatRate,
            totalRate: t.tax.taxType === 'GST' 
              ? (t.tax.cgstRate || 0) + (t.tax.sgstRate || 0)
              : t.tax.vatRate || 0
          })),
          optionGroups: item.optionGroups.map(og => ({
            id: og.id,
            name: og.name,
            isRequired: og.isRequired,
            sortOrder: og.sortOrder,
            minSelect: og.minSelect || 1,
            maxSelect: og.maxSelect || 1,
            options: og.options.map(opt => ({
              id: opt.id,
              name: opt.name,
              price: opt.price,
              isDefault: opt.isDefault,
              nestedOptionGroups: opt.nestedOptionGroups.map(ng => ({
                id: ng.id,
                name: ng.name,
                minSelect: ng.minSelect || 1,
                maxSelect: ng.maxSelect || 1,
                options: ng.options.map(no => ({
                  id: no.id,
                  name: no.name,
                  price: no.price
                }))
              }))
            }))
          }))
        });
      }

      result.menu = Array.from(categoriesMap.values());
    }

    // 2. Staff changes
    result.staff = await prisma.employee.findMany({
      where: {
        hotelId,
        deletedAt: null,
        updatedAt: { gt: lastSync }
      },
      select: {
        id: true,
        name: true,
        pinCode: true,
        role: true,
        permissions: true,
        updatedAt: true
      }
    });

    // 3. Customer changes
    result.customers = await prisma.customer.findMany({
      where: {
        hotelId,
        deletedAt: null,
        updatedAt: { gt: lastSync }
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        type: true,
        companyName: true,
        gstin: true,
        creditLimit: true,
        currentBalance: true,
        loyaltyPoints: true,
        isBlocked: true,
        updatedAt: true
      }
    });

    // 4. Discount changes
    result.discounts = await prisma.discountRule.findMany({
      where: {
        hotelId,
        isActive: true,
        updatedAt: { gt: lastSync }
      },
      select: {
        id: true,
        name: true,
        type: true,
        value: true,
        applyTo: true,
        minOrderValue: true,
        maxDiscount: true,
        isActive: true,
        updatedAt: true
      }
    });

    // 5. ✅ EXPENSES FROM CLOUD → POS
    // Get expenses created/updated in cloud (only cloud-originated changes)
    result.expenses = await prisma.expense.findMany({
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
        paidBy: true,
        createdBy: true,
        date: true,
        createdAt: true,
        version: true
      }
    });

    // Get expenses deleted in cloud (only cloud-originated deletions)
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
    result.deletedExpenses = deletedExpenses.map(e => e.id);

    // 6. Price overrides (if you have this table)
    // This is for temporary price changes
    result.priceOverrides = await prisma.priceOverride.findMany({
      where: {
        hotelId,
        isActive: true,
        validFrom: { lte: new Date() },
        OR: [
          { validUntil: null },
          { validUntil: { gt: new Date() } }
        ]
      },
      select: {
        id: true,
        menuItemId: true,
        overridePrice: true,
        reason: true,
        validFrom: true,
        validUntil: true
      }
    }).catch(() => []); // Table might not exist

    const changeCount = {
      menu: result.menu.reduce((sum, c) => sum + c.items.length, 0),
      staff: result.staff.length,
      customers: result.customers.length,
      discounts: result.discounts.length,
      priceOverrides: result.priceOverrides.length,
      expenses: result.expenses.length,
      deletedExpenses: result.deletedExpenses.length
    };

    console.log('[INCREMENTAL SYNC] Changes:', changeCount);
    res.json({ success: true, data: result });

  } catch (error) {
    console.error('[INCREMENTAL SYNC ERROR]', error);
    res.status(500).json({ error: 'Incremental sync failed', details: error.message });
  }
});

module.exports = router;
