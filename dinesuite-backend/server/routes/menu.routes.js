const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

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
   MENU CATEGORIES
========================================================= */

// POST /api/menu/categories
router.post('/categories', authenticateToken, async (req, res) => {
  try {
    const { hotelId, name, parentId } = req.body;
    if (!hotelId || !name)
      return res.status(400).json({ error: 'hotelId and name required' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const category = await prisma.menuCategory.create({
      data: { hotelId, name, parentId: parentId || null }
    });

    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// PUT /api/menu/categories/:id
router.put('/categories/:id', authenticateToken, async (req, res) => {
  try {
    const { name, sortOrder } = req.body;

    const category = await prisma.menuCategory.findUnique({
      where: { id: req.params.id }
    });

    if (!category) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, category.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.menuCategory.update({
      where: { id: category.id },
      data: {
        ...(name !== undefined && { name }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) })
      }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Update failed' });
  }
});

// GET /api/menu/categories/:hotelId
router.get('/categories/:hotelId', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const categories = await prisma.menuCategory.findMany({
      where: { hotelId, deletedAt: null },
      orderBy: { sortOrder: 'asc' }
    });

    res.json(categories);
  } catch {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// DELETE /api/menu/categories/:id
router.delete('/categories/:id', authenticateToken, async (req, res) => {
  try {
    const category = await prisma.menuCategory.findUnique({
      where: { id: req.params.id }
    });

    if (!category) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, category.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const now = new Date();

    await prisma.$transaction([
      prisma.menuItem.updateMany({
        where: { categoryId: category.id, deletedAt: null },
        data: { deletedAt: now, isAvailable: false }
      }),
      prisma.menuCategory.update({
        where: { id: category.id },
        data: { deletedAt: now }
      })
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

/* =========================================================
   MENU ITEMS
========================================================= */

// POST /api/menu/items
router.post('/items', authenticateToken, async (req, res) => {
  try {
    const {
      hotelId,
      categoryId,
      name,
      description,
      basePrice,
      foodType,
      shortCode,
      itemCode,
      isTaxInclusive,
      taxIds = []
    } = req.body;

    if (!hotelId || !categoryId || !name || !foodType)
      return res.status(400).json({ error: 'hotelId, categoryId, name, and foodType are required' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const item = await prisma.menuItem.create({
      data: {
        hotelId,
        categoryId,
        name,
        description: description || null,
        basePrice: Number(basePrice) || 0,
        foodType,
        shortCode: shortCode || null,
        itemCode: itemCode || null,
        isTaxInclusive: !!isTaxInclusive,
        taxes: {
          create: taxIds.map(taxId => ({
            tax: { connect: { id: taxId } }
          }))
        }
      },
      include: {
        taxes: { include: { tax: true } }
      }
    });

    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// GET /api/menu/items/:categoryId  — all items in a category
router.get('/items/:categoryId', authenticateToken, async (req, res) => {
  try {
    const category = await prisma.menuCategory.findUnique({
      where: { id: req.params.categoryId }
    });

    if (!category) return res.status(404).json({ error: 'Category not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, category.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const items = await prisma.menuItem.findMany({
      where: { categoryId: category.id, deletedAt: null },
      include: {
        taxes: { include: { tax: true } },
        optionGroups: {
          where: { deletedAt: null },
          include: {
            options: {
              where: { deletedAt: null },
              include: {
                nestedOptionGroups: {
                  include: { options: true }
                }
              }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

// GET /api/menu/item/:id  — single item
router.get('/item/:id', authenticateToken, async (req, res) => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id },
      include: {
        taxes: { include: { tax: true } },
        optionGroups: {
          where: { deletedAt: null },
          include: {
            options: {
              where: { deletedAt: null },
              include: {
                nestedOptionGroups: { include: { options: true } }
              }
            }
          }
        }
      }
    });

    if (!item || item.deletedAt) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch item' });
  }
});

// PUT /api/menu/items/:id
// ✅ FIXED: was using $transaction([array]) (batch/parallel) which races with the nested relational
//    write. Now uses interactive $transaction(async tx => {}) which is sequential.
//    Also fixed: raw req.body spread into Prisma update caused "Unknown field" errors —
//    now only allowed fields are explicitly picked.
router.put('/items/:id', authenticateToken, async (req, res) => {
  try {
    const {
      taxIds = [],
      name,
      description,
      basePrice,
      foodType,
      shortCode,
      itemCode,
      isTaxInclusive,
      categoryId,
      isAvailable
    } = req.body;

    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id }
    });

    if (!item || item.deletedAt) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    // ✅ Interactive transaction guarantees sequential execution
    const updated = await prisma.$transaction(async (tx) => {
      // 1. Clear existing tax links
      await tx.menuItemTax.deleteMany({ where: { itemId: item.id } });

      // 2. Update item with only valid Prisma fields + recreate tax links
      return tx.menuItem.update({
        where: { id: item.id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description: description || null }),
          ...(basePrice !== undefined && { basePrice: Number(basePrice) }),
          ...(foodType !== undefined && { foodType }),
          ...(shortCode !== undefined && { shortCode: shortCode || null }),
          ...(itemCode !== undefined && { itemCode: itemCode || null }),
          ...(isTaxInclusive !== undefined && { isTaxInclusive: !!isTaxInclusive }),
          ...(categoryId !== undefined && { categoryId }),
          ...(isAvailable !== undefined && { isAvailable: !!isAvailable }),
          taxes: {
            create: taxIds.map(taxId => ({
              tax: { connect: { id: taxId } }
            }))
          }
        },
        include: {
          taxes: { include: { tax: true } }
        }
      });
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Update failed' });
  }
});

// DELETE /api/menu/items/:id  — soft delete
router.delete('/items/:id', authenticateToken, async (req, res) => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id }
    });

    if (!item || item.deletedAt) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.menuItem.update({
      where: { id: item.id },
      data: { deletedAt: new Date(), isAvailable: false }
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

// PATCH /api/menu/items/:id/availability  — quick toggle
router.patch('/items/:id/availability', authenticateToken, async (req, res) => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id }
    });

    if (!item || item.deletedAt) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.menuItem.update({
      where: { id: item.id },
      data: { isAvailable: !item.isAvailable }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Toggle failed' });
  }
});

/* =========================================================
   OPTION GROUPS
========================================================= */

// POST /api/menu/items/:itemId/option-groups
router.post('/items/:itemId/option-groups', authenticateToken, async (req, res) => {
  try {
    const { name, minSelect, maxSelect, sortOrder } = req.body;

    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.itemId }
    });

    if (!item) return res.status(404).json({ error: 'Item not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const group = await prisma.optionGroup.create({
      data: {
        itemId: item.id,
        name,
        isRequired: (minSelect || 0) > 0, // Derived from minSelect
        minSelect: Number(minSelect) || 0,
        maxSelect: Number(maxSelect) || 0,
        sortOrder: Number(sortOrder) || 0
      }
    });

    res.json(group);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create option group' });
  }
});


router.put('/option-groups/:id', authenticateToken, async (req, res) => {
  try {
    const { name, minSelect, maxSelect, sortOrder } = req.body;

    const group = await prisma.optionGroup.findUnique({
      where: { id: req.params.id },
      include: { item: true }
    });

    if (!group) return res.status(404).json({ error: 'Option group not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, group.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.optionGroup.update({
      where: { id: group.id },
      data: {
        ...(name !== undefined && { name }),
        ...(minSelect !== undefined && {
          minSelect: Number(minSelect),
          isRequired: Number(minSelect) > 0 // Derived from minSelect
        }),
        ...(maxSelect !== undefined && { maxSelect: Number(maxSelect) }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) })
      }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update option group' });
  }
});


// DELETE /api/menu/option-groups/:id  — soft delete
router.delete('/option-groups/:id', authenticateToken, async (req, res) => {
  try {
    const group = await prisma.optionGroup.findUnique({
      where: { id: req.params.id },
      include: { item: true }
    });

    if (!group) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, group.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const now = new Date();

    await prisma.$transaction([
      prisma.option.updateMany({
        where: { optionGroupId: group.id },
        data: { deletedAt: now }
      }),
      prisma.optionGroup.update({
        where: { id: group.id },
        data: { deletedAt: now }
      })
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

/* =========================================================
   OPTIONS
========================================================= */

// POST /api/menu/option-groups/:groupId/options
router.post('/option-groups/:groupId/options', authenticateToken, async (req, res) => {
  try {
    const { name, price, isDefault, minSelect, maxSelect } = req.body;


    const group = await prisma.optionGroup.findUnique({
      where: { id: req.params.groupId },
      include: { item: true }
    });

    if (!group) return res.status(404).json({ error: 'Option group not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, group.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const option = await prisma.option.create({
      data: {
        optionGroupId: group.id,
        name,
        price: Number(price) || 0,
        isDefault: !!isDefault,
        minSelect: Number(minSelect) || 0,
        maxSelect: Number(maxSelect) || 0
      }
    });

    res.json(option);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create option' });
  }
});

// PUT /api/menu/options/:id
router.put('/options/:id', authenticateToken, async (req, res) => {
  try {
    const { name, price, isDefault, isActive, minSelect, maxSelect } = req.body;

    const option = await prisma.option.findUnique({
      where: { id: req.params.id },
      include: { optionGroup: { include: { item: true } } }
    });

    if (!option) return res.status(404).json({ error: 'Option not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, option.optionGroup.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.option.update({
      where: { id: option.id },
      data: {
        ...(name !== undefined && { name }),
        ...(price !== undefined && { price: Number(price) }),
        ...(isDefault !== undefined && { isDefault: !!isDefault }),
        ...(isActive !== undefined && { isActive: !!isActive }),
        ...(minSelect !== undefined && { minSelect: Number(minSelect) }),
        ...(maxSelect !== undefined && { maxSelect: Number(maxSelect) })
      }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update option' });
  }
});

// DELETE /api/menu/options/:id  — soft delete
router.delete('/options/:id', authenticateToken, async (req, res) => {
  try {
    const option = await prisma.option.findUnique({
      where: { id: req.params.id },
      include: { optionGroup: { include: { item: true } } }
    });

    if (!option) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, option.optionGroup.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.option.update({
      where: { id: option.id },
      data: { deletedAt: new Date() }
    });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

/* =========================================================
   NESTED OPTION GROUPS
========================================================= */

// POST /api/menu/options/:optionId/nested-groups
router.post('/options/:optionId/nested-groups', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;

    const option = await prisma.option.findUnique({
      where: { id: req.params.optionId },
      include: { optionGroup: { include: { item: true } } }
    });

    if (!option) return res.status(404).json({ error: 'Option not found' });

    const hasAccess = await validateHotelAccess(req.user.userId, option.optionGroup.item.hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const group = await prisma.nestedOptionGroup.create({
      data: {
        parentOptionId: option.id,
        name
      }
    });

    res.json(group);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create nested group' });
  }
});

// PUT /api/menu/nested-groups/:id
router.put('/nested-groups/:id', authenticateToken, async (req, res) => {
  try {
    const { name, minSelect, maxSelect } = req.body;

    const group = await prisma.nestedOptionGroup.findUnique({
      where: { id: req.params.id },
      include: {
        parentOption: { include: { optionGroup: { include: { item: true } } } }
      }
    });

    if (!group) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(
      req.user.userId,
      group.parentOption.optionGroup.item.hotelId
    );
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.nestedOptionGroup.update({
      where: { id: group.id },
      data: {
        ...(name !== undefined && { name }),
        ...(minSelect !== undefined && { minSelect: Number(minSelect) }),
        ...(maxSelect !== undefined && { maxSelect: Number(maxSelect) })
      }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update nested group' });
  }
});

// DELETE /api/menu/nested-groups/:id
router.delete('/nested-groups/:id', authenticateToken, async (req, res) => {
  try {
    const group = await prisma.nestedOptionGroup.findUnique({
      where: { id: req.params.id },
      include: {
        parentOption: { include: { optionGroup: { include: { item: true } } } }
      }
    });

    if (!group) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(
      req.user.userId,
      group.parentOption.optionGroup.item.hotelId
    );
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.$transaction([
      prisma.nestedOption.deleteMany({ where: { nestedOptionGroupId: group.id } }),
      prisma.nestedOptionGroup.delete({ where: { id: group.id } })
    ]);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete nested group' });
  }
});

/* =========================================================
   NESTED OPTIONS
========================================================= */

// POST /api/menu/nested-groups/:groupId/nested-options
router.post('/nested-groups/:groupId/nested-options', authenticateToken, async (req, res) => {
  try {
    const { name, price } = req.body;

    const group = await prisma.nestedOptionGroup.findUnique({
      where: { id: req.params.groupId },
      include: {
        parentOption: { include: { optionGroup: { include: { item: true } } } }
      }
    });

    if (!group) return res.status(404).json({ error: 'Nested group not found' });

    const hasAccess = await validateHotelAccess(
      req.user.userId,
      group.parentOption.optionGroup.item.hotelId
    );
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const option = await prisma.nestedOption.create({
      data: {
        nestedOptionGroupId: group.id,
        name,
        price: Number(price) || 0
        // Note: minSelect/maxSelect are on nested_option_groups, not on nested_options
      }
    });

    res.json(option);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create nested option' });
  }
});

// PUT /api/menu/nested-options/:id
router.put('/nested-options/:id', authenticateToken, async (req, res) => {
  try {
    const { name, price } = req.body;

    const option = await prisma.nestedOption.findUnique({
      where: { id: req.params.id },
      include: {
        nestedGroup: {
          include: {
            parentOption: { include: { optionGroup: { include: { item: true } } } }
          }
        }
      }
    });

    if (!option) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(
      req.user.userId,
      option.nestedGroup.parentOption.optionGroup.item.hotelId
    );
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.nestedOption.update({
      where: { id: option.id },
      data: {
        ...(name !== undefined && { name }),
        ...(price !== undefined && { price: Number(price) })
        // Note: minSelect/maxSelect are on nested_option_groups, not on nested_options
      }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update nested option' });
  }
});

// DELETE /api/menu/nested-options/:id
router.delete('/nested-options/:id', authenticateToken, async (req, res) => {
  try {
    const option = await prisma.nestedOption.findUnique({
      where: { id: req.params.id },
      include: {
        nestedGroup: {
          include: {
            parentOption: { include: { optionGroup: { include: { item: true } } } }
          }
        }
      }
    });

    if (!option) return res.status(404).json({ error: 'Not found' });

    const hasAccess = await validateHotelAccess(
      req.user.userId,
      option.nestedGroup.parentOption.optionGroup.item.hotelId
    );
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.nestedOption.delete({ where: { id: option.id } });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete nested option' });
  }
});

/* =========================================================
   BULK TAX CONFIGURATION
========================================================= */

// PUT /api/menu/bulk-tax-inclusive
router.put('/bulk-tax-inclusive', authenticateToken, async (req, res) => {
  try {
    const { hotelId, isTaxInclusive } = req.body;
    if (!hotelId || isTaxInclusive === undefined) {
      return res.status(400).json({ error: 'hotelId and isTaxInclusive required' });
    }

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.menuItem.updateMany({
      where: { hotelId, deletedAt: null },
      data: { isTaxInclusive: !!isTaxInclusive }
    });

    res.json({ success: true, message: `Updated all items to tax ${isTaxInclusive ? 'inclusive' : 'exclusive'}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update global tax config' });
  }
});

/* =========================================================
   BULK IMPORT (CSV)
========================================================= */

// POST /api/menu/bulk-import
router.post('/bulk-import', authenticateToken, async (req, res) => {
  try {
    const { hotelId, items } = req.body;
    if (!hotelId || !Array.isArray(items)) {
      return res.status(400).json({ error: 'hotelId and items array are required' });
    }

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    // Iterate through items
    for (const itemData of items) {
      if (!itemData.categoryName || !itemData.name) continue;

      // 1. Get or create category
      let category = await prisma.menuCategory.findFirst({
        where: { hotelId, name: itemData.categoryName, deletedAt: null }
      });
      if (!category) {
        category = await prisma.menuCategory.create({
          data: { hotelId, name: itemData.categoryName, parentId: null }
        });
      }

      // 2. Get or create item
      let item = await prisma.menuItem.findFirst({
        where: { hotelId, categoryId: category.id, name: itemData.name, deletedAt: null }
      });

      if (!item) {
        item = await prisma.menuItem.create({
          data: {
            hotelId,
            categoryId: category.id,
            name: itemData.name,
            basePrice: Number(itemData.basePrice) || 0,
            foodType: itemData.foodType || 'VEG',
            shortCode: itemData.shortCode || null,
          }
        });
      }

      // 3. Process Option Groups
      if (itemData.optionGroups && Array.isArray(itemData.optionGroups)) {
        for (const ogData of itemData.optionGroups) {
          if (!ogData.name) continue;

          let og = await prisma.optionGroup.findFirst({
            where: { itemId: item.id, name: ogData.name, deletedAt: null }
          });

          if (!og) {
            og = await prisma.optionGroup.create({
              data: {
                itemId: item.id,
                name: ogData.name,
                isRequired: !!ogData.isRequired,
                minSelect: ogData.isRequired ? 1 : 0,
                maxSelect: ogData.isRequired ? 1 : 0,
              }
            });
          }

          // 4. Process Options
          if (ogData.options && Array.isArray(ogData.options)) {
            for (const optData of ogData.options) {
              if (!optData.name) continue;

              let opt = await prisma.option.findFirst({
                where: { optionGroupId: og.id, name: optData.name, deletedAt: null }
              });

              if (!opt) {
                opt = await prisma.option.create({
                  data: {
                    optionGroupId: og.id,
                    name: optData.name,
                    price: Number(optData.price) || 0,
                  }
                });
              }

              // 5. Process Nested Option Groups
              if (optData.nestedGroups && Array.isArray(optData.nestedGroups)) {
                for (const ngData of optData.nestedGroups) {
                  if (!ngData.name) continue;

                  let ng = await prisma.nestedOptionGroup.findFirst({
                    where: { parentOptionId: opt.id, name: ngData.name }
                  });

                  if (!ng) {
                    ng = await prisma.nestedOptionGroup.create({
                      data: {
                        parentOptionId: opt.id,
                        name: ngData.name,
                        // Keeps it blank or default (0) if not provided, per request
                        minSelect: ngData.minSelect !== undefined ? Number(ngData.minSelect) : 0,
                        maxSelect: ngData.maxSelect !== undefined ? Number(ngData.maxSelect) : 0,
                      }
                    });
                  }

                  // 6. Process Nested Options
                  if (ngData.options && Array.isArray(ngData.options)) {
                    for (const noData of ngData.options) {
                      if (!noData.name) continue;

                      let nestedOpt = await prisma.nestedOption.findFirst({
                        where: { nestedOptionGroupId: ng.id, name: noData.name }
                      });

                      if (!nestedOpt) {
                        await prisma.nestedOption.create({
                          data: {
                            nestedOptionGroupId: ng.id,
                            name: noData.name,
                            price: Number(noData.price) || 0,
                          }
                        });
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    res.json({ success: true, message: 'Import successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to import menu' });
  }
});

module.exports = router;