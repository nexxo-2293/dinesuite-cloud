// routes/pos.routes.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { requireDeviceAuth } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ─── Device Registration ──────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { licenseKey, hotelId, deviceFingerprint } = req.body;

  if (!licenseKey || !hotelId) {
    return res.status(400).json({ error: 'Missing licenseKey or hotelId' });
  }

  try {
    const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
    if (hotel.licenseKey !== licenseKey) return res.status(403).json({ error: 'Invalid license key' });
    if (hotel.licenseExpiry && hotel.licenseExpiry < new Date()) return res.status(403).json({ error: 'License expired' });

    const base = deviceFingerprint || `${hotelId}-${req.ip}`;
    const deviceHash = crypto.createHash('sha256').update(base).digest('hex').slice(0, 12);
    const deviceCode = `POS-${deviceHash}`;

    // Generate a secure device token for API authentication
    const deviceToken = crypto.randomBytes(32).toString('hex');

    const device = await prisma.device.upsert({
      where: { id: deviceCode },
      update: {
        lastSeenAt: new Date(),
        isActive: true,
        deviceFingerprint: deviceFingerprint || null
      },
      create: {
        id: deviceCode,
        hotelId,
        deviceCode,
        deviceType: 'POS',
        deviceFingerprint: deviceFingerprint || null,
        lastSeenAt: new Date(),
        isActive: true
      }
    });

    // Store device token in device metadata (for API auth)
    // In production, you might want a separate device_tokens table
    await prisma.device.update({
      where: { id: deviceCode },
      data: {
        deviceFingerprint: deviceToken // Store token in fingerprint field temporarily
      }
    });

    console.log(`[POS REGISTERED] Hotel=${hotelId} Device=${deviceCode}`);
    res.json({
      deviceId: device.id,
      deviceToken, // Return token for POS to store
      status: device.isActive ? 'ACTIVE' : 'DISABLED'
    });
  } catch (error) {
    console.error('POS REGISTER ERROR:', error);
    res.status(500).json({ error: 'Device registration failed' });
  }
});


// ─── Master Bootstrap (Full Initial Sync) ─────────────────────────────────────
router.get('/sync/bootstrap/:hotelId', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.params;
  console.log(`[BOOTSTRAP] Starting sync for Hotel: ${hotelId}`);

  try {
    // 1. Hotel
    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
      select: {
        id: true, name: true, address: true, phone: true, email: true,
        gstNumber: true, fssaiNumber: true, printHeader: true, printFooter: true,
        currency: true, hotelIdCode: true, updatedAt: true, dayEndTime: true
      }
    });
    if (!hotel) return res.status(404).json({ error: 'Hotel not found' });

    // 2. Taxes — all active Tax master records for this hotel
    //    These are the named tax definitions ("GST 5%", "GST 18%", "VAT 12%").
    //    They are synced standalone so the POS taxes table is populated first,
    //    then menu items reference them via menu_item_taxes.
    const taxesRaw = await prisma.tax.findMany({
      where: { hotelId, isActive: true },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        taxType: true,
        cgstRate: true,
        sgstRate: true,
        vatRate: true,
        isActive: true
      }
    });

    // Compute totalRate on the server so POS doesn't need to recalculate
    const taxes = taxesRaw.map(t => ({
      ...t,
      totalRate: t.taxType === 'GST'
        ? (t.cgstRate || 0) + (t.sgstRate || 0)
        : t.vatRate || 0
    }));

    // 3. Staff
    const staff = await prisma.employee.findMany({
      where: { hotelId, deletedAt: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, pinCode: true, role: true, permissions: true, updatedAt: true }
    });

    // 4. Floor Layout
    const layout = await prisma.area.findMany({
      where: { hotelId, deletedAt: null },
      orderBy: { name: 'asc' },
      select: {
        id: true, name: true, updatedAt: true,
        tables: {
          where: { deletedAt: null },
          orderBy: { name: 'asc' },
          select: { id: true, name: true, capacity: true, updatedAt: true }
        }
      }
    });

    // 5. Menu — categories → items → taxes (via MenuItemTax) → optionGroups → options → nested
    //    Each item.taxes[] embeds the full Tax object so the POS can upsert the tax row
    //    and write the menu_item_taxes join record in one pass.
    const categoriesRaw = await prisma.menuCategory.findMany({
      where: { hotelId, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          where: { deletedAt: null, isAvailable: true },
          include: {
            taxes: {
              include: { tax: true }   // MenuItemTax → Tax
            },
            optionGroups: {
              where: { deletedAt: null },
              orderBy: { sortOrder: 'asc' },
              include: {
                options: {
                  where: { deletedAt: null, isActive: true },
                  include: {
                    nestedOptionGroups: {
                      include: { options: true }   // NestedOptionGroup → NestedOption
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const categories = categoriesRaw.map(cat => ({
      id: cat.id,
      name: cat.name,
      parentId: cat.parentId,
      sortOrder: cat.sortOrder,
      updatedAt: cat.updatedAt,

      items: cat.items.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        basePrice: item.basePrice,
        foodType: item.foodType,
        shortCode: item.shortCode,
        itemCode: item.itemCode,
        isAvailable: item.isAvailable,
        isTaxInclusive: item.isTaxInclusive,
        updatedAt: item.updatedAt,

        // Full Tax object embedded per item so POS can upsert taxes + write join rows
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

        optionGroups: item.optionGroups.map(group => ({
          id: group.id,
          name: group.name,
          isRequired: group.isRequired,
          sortOrder: group.sortOrder,
          // min/max now on the group (how many options to pick)
          minSelect: group.minSelect ?? 1,
          maxSelect: group.maxSelect ?? 1,

          options: group.options.map(opt => ({
            id: opt.id,
            name: opt.name,
            price: opt.price,
            isDefault: opt.isDefault,
            // no minSelect/maxSelect on option

            nestedOptionGroups: opt.nestedOptionGroups.map(ng => ({
              id: ng.id,
              name: ng.name,
              // min/max on the nested group
              minSelect: ng.minSelect ?? 1,
              maxSelect: ng.maxSelect ?? 1,

              options: ng.options.map(no => ({
                id: no.id,
                name: no.name,
                price: no.price,
                // no minSelect/maxSelect on nested option
              }))
            }))
          }))
        }))
      }))
    }));

    const menu = { categories };

    // 6. Customers
    const customers = await prisma.customer.findMany({
      where: { hotelId, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, name: true, phone: true, email: true, type: true,
        companyName: true, gstin: true, creditLimit: true, currentBalance: true,
        loyaltyPoints: true, dob: true, anniversary: true, address: true,
        isBlocked: true, notes: true, updatedAt: true, createdAt: true, version: true
      }
    });

    // 7. Discounts
    const discounts = await prisma.discountRule.findMany({
      where: { hotelId, isActive: true },
      orderBy: { updatedAt: 'asc' },
      select: { id: true, name: true, type: true, value: true, applyTo: true, minOrderValue: true, maxDiscount: true, updatedAt: true }
    });

    console.log(`[BOOTSTRAP] ✅ Hotel=${hotelId} taxes=${taxes.length} categories=${categories.length} staff=${staff.length} customers=${customers.length}`);

    res.json({
      timestamp: new Date().toISOString(),
      data: {
        hotel,
        taxes,      // ← Tax[] replaces taxConfig (HotelTaxConfig never existed)
        staff,
        layout,
        menu,
        customers,
        discounts
      }
    });

  } catch (error) {
    console.error('[BOOTSTRAP] CRITICAL FAILURE:', error);
    res.status(500).json({ error: 'Bootstrap sync failed' });
  }
});

// ─── POS → Cloud: Menu Incremental Updates ─────────────────────────────────────
// Accepts menu updates from POS devices and applies them to cloud database
// This enables real-time sync of menu changes made at POS to cloud
router.post('/sync/menu', requireDeviceAuth, async (req, res) => {
  const { hotelId } = req.device; // From device auth middleware
  const { updates } = req.body;

  if (!Array.isArray(updates) || updates.length === 0) {
    return res.status(400).json({ error: 'Updates array is required' });
  }

  console.log(`[POS→CLOUD MENU] Received ${updates.length} menu updates from Hotel=${hotelId}`);

  try {
    const results = {
      categories: { created: 0, updated: 0, deleted: 0 },
      items: { created: 0, updated: 0, deleted: 0 },
      optionGroups: { created: 0, updated: 0, deleted: 0 },
      options: { created: 0, updated: 0, deleted: 0 },
      nestedOptionGroups: { created: 0, updated: 0, deleted: 0 },
      nestedOptions: { created: 0, updated: 0, deleted: 0 },
      errors: []
    };

    await prisma.$transaction(async (tx) => {
      for (const update of updates) {
        try {
          const { entity, action, data } = update;

          console.log('[MENU SYNC] Processing update:', { entity, action, dataId: data?.id });

          switch (entity) {
            // ─── Categories ──────────────────────────────────────────────────
            case 'menu_category': {
              if (action === 'CREATE') {
                await tx.menuCategory.create({
                  data: {
                    id: data.id,
                    hotelId,
                    name: data.name,
                    parentId: data.parentId,
                    sortOrder: data.sortOrder || 0,
                    isActive: data.isActive !== false,
                  }
                });
                results.categories.created++;
              } else if (action === 'UPDATE') {
                await tx.menuCategory.update({
                  where: { id: data.id },
                  data: {
                    name: data.name,
                    parentId: data.parentId,
                    sortOrder: data.sortOrder,
                    isActive: data.isActive,
                  }
                });
                results.categories.updated++;
              } else if (action === 'DELETE') {
                await tx.menuCategory.update({
                  where: { id: data.id },
                  data: { deletedAt: new Date() }
                });
                // Also soft-delete all items in this category
                await tx.menuItem.updateMany({
                  where: { categoryId: data.id },
                  data: { deletedAt: new Date(), isAvailable: false }
                });
                results.categories.deleted++;
              }
              break;
            }

            // ─── Menu Items ──────────────────────────────────────────────────
            case 'menu_item': {
              if (action === 'CREATE') {
                if (!data.id || !data.categoryId) {
                  throw new Error('Missing required fields: id or categoryId');
                }
                await tx.menuItem.create({
                  data: {
                    id: data.id,
                    hotelId,
                    categoryId: data.categoryId,
                    name: data.name,
                    description: data.description,
                    basePrice: data.basePrice,
                    foodType: data.foodType,
                    shortCode: data.shortCode,
                    itemCode: data.itemCode,
                    isAvailable: data.isAvailable !== false,
                    isTaxInclusive: data.isTaxInclusive || false,
                    taxes: data.taxIds?.length ? {
                      create: data.taxIds.map(taxId => ({
                        tax: { connect: { id: taxId } }
                      }))
                    } : undefined
                  }
                });
                results.items.created++;
              } else if (action === 'UPDATE') {
                // Ensure we have the item ID
                if (!data.id) {
                  throw new Error('Missing item id in update data');
                }

                console.log('[MENU SYNC] Update item data:', JSON.stringify(data, null, 2));

                const { taxIds, ...itemData } = data;

                // Update item fields - only include defined values
                const updateData = {};
                if (itemData.name !== undefined) updateData.name = itemData.name;
                if (itemData.description !== undefined) updateData.description = itemData.description;
                if (itemData.basePrice !== undefined) updateData.basePrice = itemData.basePrice;
                if (itemData.foodType !== undefined) updateData.foodType = itemData.foodType;
                if (itemData.shortCode !== undefined) updateData.shortCode = itemData.shortCode;
                if (itemData.itemCode !== undefined) updateData.itemCode = itemData.itemCode;
                if (itemData.isAvailable !== undefined) updateData.isAvailable = itemData.isAvailable;
                if (itemData.isTaxInclusive !== undefined) updateData.isTaxInclusive = itemData.isTaxInclusive;
                if (itemData.categoryId !== undefined) updateData.categoryId = itemData.categoryId;

                await tx.menuItem.update({
                  where: { id: data.id },
                  data: updateData
                });

                // Update taxes if provided
                if (taxIds !== undefined) {
                  // Delete existing tax links
                  await tx.menuItemTax.deleteMany({
                    where: { itemId: data.id }
                  });

                  // Create new tax links
                  if (taxIds && taxIds.length > 0) {
                    await tx.menuItemTax.createMany({
                      data: taxIds.map(taxId => ({
                        itemId: data.id,
                        taxId
                      }))
                    });
                  }
                }

                results.items.updated++;
              } else if (action === 'DELETE') {
                if (!data.id) {
                  throw new Error('Missing item id in delete data');
                }
                await tx.menuItem.update({
                  where: { id: data.id },
                  data: { deletedAt: new Date(), isAvailable: false }
                });
                results.items.deleted++;
              }
              break;
            }
            case 'option_group': {
              if (action === 'CREATE') {
                await tx.optionGroup.create({
                  data: {
                    id: data.id,
                    itemId: data.itemId,
                    name: data.name,
                    isRequired: data.isRequired,
                    minSelect: data.minSelect ?? 1,
                    maxSelect: data.maxSelect ?? 1,
                    sortOrder: data.sortOrder || 0,
                  }
                });
                results.optionGroups.created++;
              } else if (action === 'UPDATE') {
                await tx.optionGroup.update({
                  where: { id: data.id },
                  data: {
                    name: data.name,
                    isRequired: data.isRequired,
                    minSelect: data.minSelect,
                    maxSelect: data.maxSelect,
                    sortOrder: data.sortOrder,
                  }
                });
                results.optionGroups.updated++;
              } else if (action === 'DELETE') {
                await tx.optionGroup.update({
                  where: { id: data.id },
                  data: { deletedAt: new Date() }
                });
                // Also soft-delete all options in this group
                await tx.option.updateMany({
                  where: { optionGroupId: data.id },
                  data: { deletedAt: new Date() }
                });
                results.optionGroups.deleted++;
              }
              break;
            }

            // ─── Options ─────────────────────────────────────────────────────
            case 'option': {
              if (action === 'CREATE') {
                await tx.option.create({
                  data: {
                    id: data.id,
                    optionGroupId: data.optionGroupId,
                    name: data.name,
                    price: data.price || 0,
                    isDefault: data.isDefault || false,
                    isActive: data.isActive !== false,
                  }
                });
                results.options.created++;
              } else if (action === 'UPDATE') {
                await tx.option.update({
                  where: { id: data.id },
                  data: {
                    name: data.name,
                    price: data.price,
                    isDefault: data.isDefault,
                    isActive: data.isActive,
                  }
                });
                results.options.updated++;
              } else if (action === 'DELETE') {
                await tx.option.update({
                  where: { id: data.id },
                  data: { deletedAt: new Date() }
                });
                results.options.deleted++;
              }
              break;
            }

            // ─── Nested Option Groups ────────────────────────────────────────
            case 'nested_option_group': {
              if (action === 'CREATE') {
                await tx.nestedOptionGroup.create({
                  data: {
                    id: data.id,
                    parentOptionId: data.parentOptionId,
                    name: data.name,
                    minSelect: data.minSelect ?? 1,
                    maxSelect: data.maxSelect ?? 1,
                  }
                });
                results.nestedOptionGroups.created++;
              } else if (action === 'UPDATE') {
                await tx.nestedOptionGroup.update({
                  where: { id: data.id },
                  data: {
                    name: data.name,
                    minSelect: data.minSelect,
                    maxSelect: data.maxSelect,
                  }
                });
                results.nestedOptionGroups.updated++;
              } else if (action === 'DELETE') {
                // Delete nested options first
                await tx.nestedOption.deleteMany({
                  where: { nestedOptionGroupId: data.id }
                });
                await tx.nestedOptionGroup.delete({
                  where: { id: data.id }
                });
                results.nestedOptionGroups.deleted++;
              }
              break;
            }

            // ─── Nested Options ──────────────────────────────────────────────
            case 'nested_option': {
              if (action === 'CREATE') {
                await tx.nestedOption.create({
                  data: {
                    id: data.id,
                    nestedOptionGroupId: data.nestedOptionGroupId,
                    name: data.name,
                    price: data.price || 0,
                  }
                });
                results.nestedOptions.created++;
              } else if (action === 'UPDATE') {
                await tx.nestedOption.update({
                  where: { id: data.id },
                  data: {
                    name: data.name,
                    price: data.price,
                  }
                });
                results.nestedOptions.updated++;
              } else if (action === 'DELETE') {
                await tx.nestedOption.delete({
                  where: { id: data.id }
                });
                results.nestedOptions.deleted++;
              }
              break;
            }

            default:
              results.errors.push(`Unknown entity type: ${entity}`);
          }
        } catch (err) {
          console.error('[POS→CLOUD MENU] Error processing update:', err);
          results.errors.push({
            entity: update.entity,
            id: update.data?.id,
            error: err.message
          });
        }
      }
    });

    console.log(`[POS→CLOUD MENU] ✅ Processed: ${JSON.stringify(results)}`);
    res.json({ success: true, results });

  } catch (error) {
    console.error('[POS→CLOUD MENU] CRITICAL ERROR:', error);
    res.status(500).json({ error: 'Menu sync failed', details: error.message });
  }
});

module.exports = router;