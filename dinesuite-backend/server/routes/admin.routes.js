// routes/admin.routes.js
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { isAdmin } = require('../middleware/admin.middleware.js');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// All routes in this file are protected by the isAdmin middleware
router.use(isAdmin);

// ==========================================
// ==========================================
// DASHBOARD STATS
// ==========================================
router.get('/stats', async (req, res) => {
    try {
        const [totalHotels, totalUsers, activeLicenses, activeDevices] = await Promise.all([
            prisma.hotel.count({ where: { deletedAt: null } }),
            prisma.user.count(),
            prisma.hotel.count({ where: { isLicenseActive: true, deletedAt: null } }),
            prisma.device.count({ where: { isActive: true } })
        ]);

        res.json({
            totalHotels,
            totalUsers,
            activeLicenses,
            activeDevices
        });
    } catch (error) {
        console.error('ADMIN_STATS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch stats.' });
    }
});

// ==========================================
// ==========================================
// USER MANAGEMENT
// ==========================================
router.get('/users', async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                hotelAccess: true,
                _count: {
                    select: { hotelAccess: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(users);
    } catch (error) {
        console.error('ADMIN_GET_USERS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch users.' });
    }
});

// Create a new user (Hotel Owner)
router.post('/users', async (req, res) => {
    const { email, password, fullName, phoneNumber } = req.body;

    if (!email || !password || !fullName) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                email,
                passwordHash: hashedPassword,
                fullName,
                phoneNumber: phoneNumber || null,
                role: 'HOTEL_OWNER',
                isApproved: true, // Auto-approve since admin creates it
                isActive: true,
                requiresPasswordChange: true // Force password change on first login
            }
        });
        
        res.status(201).json(newUser);
    } catch (error) {
        console.error('ADMIN_CREATE_USER_ERROR:', error);
        res.status(500).json({ error: 'Failed to create user. Email might exist.' });
    }
});

// Toggle user approval status
router.post('/users/:userId/toggle-approval', async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { isApproved: !user.isApproved }
        });

        res.json(updatedUser);
    } catch (error) {
        console.error('ADMIN_TOGGLE_APPROVAL_ERROR:', error);
        res.status(500).json({ error: 'Failed to toggle approval.' });
    }
});

// Toggle user active status
router.post('/users/:userId/toggle-active', async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { isActive: !user.isActive }
        });

        res.json(updatedUser);
    } catch (error) {
        console.error('ADMIN_TOGGLE_ACTIVE_ERROR:', error);
        res.status(500).json({ error: 'Failed to toggle active status.' });
    }
});

// ==========================================
// ==========================================
// DEMO HOTEL MANAGEMENT
// ==========================================
router.get('/demo-hotels', async (req, res) => {
    try {
        const demoHotels = await prisma.hotel.findMany({
            where: { isDemo: true, deletedAt: null },
            orderBy: { createdAt: 'desc' }
        });
        res.json(demoHotels);
    } catch (error) {
        console.error('ADMIN_GET_DEMO_HOTELS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch demo hotels.' });
    }
});

// Create a new demo hotel
router.post('/demo-hotel', async (req, res) => {
    const { name, address, email, phone, demoExpiresAt } = req.body;

    if (!name || !demoExpiresAt) {
        return res.status(400).json({ error: 'Hotel name and expiry date are required.' });
    }

    try {
        const crypto = require('crypto');
        const hotelCode = `D-${Date.now().toString(36).toUpperCase()}`;
        const masterPin = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit PIN
        const hashedPin = await bcrypt.hash(masterPin, 10);

        const newDemoHotel = await prisma.hotel.create({
            data: {
                name,
                address: address || 'Demo Address',
                phone: phone || null,
                email: email || null,
                hotelIdCode: hotelCode,
                masterPin: hashedPin,
                licenseKey: crypto.randomUUID(),
                isDemo: true,
                demoExpiresAt: new Date(demoExpiresAt),
                isLicenseActive: true,
                unallocatedPercentage: 100
            }
        });

        // Automatically provision Default Biller staff profile
        const defaultPin = '1234';
        const defaultPinHash = await bcrypt.hash(defaultPin, 10);
        await prisma.employee.create({
            data: {
                hotelId: newDemoHotel.id,
                name: 'Default Biller',
                role: 'CASHIER',
                pinCode: defaultPin,
                pinHash: defaultPinHash,
                permissions: [
                    'discount_apply',
                    'payment_due',
                    'payment_waive',
                    'kot_modify',
                    'kot_cancel',
                    'order_cancel',
                    'customer_create',
                    'settings_view',
                    'settings_sync',
                    'day_end_view'
                ]
            }
        });

        res.status(201).json({ ...newDemoHotel, masterPin });
    } catch (error) {
        console.error('ADMIN_CREATE_DEMO_HOTEL_ERROR:', error);
        res.status(500).json({ error: 'Failed to create demo hotel.' });
    }
});

// Convert demo hotel to live hotel
router.post('/demo-hotels/:hotelId/convert', async (req, res) => {
    const { hotelId } = req.params;
    const { userId } = req.body;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required.' });
    }

    try {
        const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
        if (!hotel) {
            return res.status(404).json({ error: 'Hotel not found.' });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        if (!user.isApproved) {
            return res.status(400).json({ error: 'User must be approved before assigning a hotel.' });
        }

        const existingAccess = await prisma.hotelAccess.findUnique({
            where: { userId_hotelId: { userId, hotelId } }
        });

        if (existingAccess) {
            return res.status(400).json({ error: 'User already has access to this hotel.' });
        }

        await prisma.$transaction(async (tx) => {
            // Update hotel to no longer be a demo
            await tx.hotel.update({
                where: { id: hotelId },
                data: { isDemo: false, demoExpiresAt: null }
            });

            // Grant ownership to the user
            await tx.hotelAccess.create({
                data: {
                    userId,
                    hotelId,
                    ownershipShare: 100,
                    role: 'OWNER'
                }
            });
        });

        res.json({ message: 'Hotel converted successfully.' });
    } catch (error) {
        console.error('ADMIN_CONVERT_DEMO_HOTEL_ERROR:', error);
        res.status(500).json({ error: 'Failed to convert demo hotel.' });
    }
});

// Cleanup expired demo hotels
router.delete('/demo-hotels/cleanup', async (req, res) => {
    try {
        const expiredHotels = await prisma.hotel.findMany({
            where: {
                isDemo: true,
                demoExpiresAt: { lt: new Date() },
                deletedAt: null
            }
        });

        let deletedCount = 0;
        for (const hotel of expiredHotels) {
            await prisma.hotel.delete({ where: { id: hotel.id } });
            deletedCount++;
        }

        res.json({ message: `Cleanup complete. Deleted ${deletedCount} expired demo hotels.` });
    } catch (error) {
        console.error('ADMIN_CLEANUP_DEMO_HOTELS_ERROR:', error);
        res.status(500).json({ error: 'Failed to cleanup demo hotels.' });
    }
});

// ==========================================
// ==========================================
// SUBSCRIPTION & PLAN MANAGEMENT
// ==========================================
router.get('/subscriptions', async (req, res) => {
    try {
        const subscriptions = await prisma.subscriptionPayment.findMany({
            include: {
                hotel: {
                    select: { name: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(subscriptions);
    } catch (error) {
        console.error('ADMIN_GET_SUBSCRIPTIONS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch subscriptions.' });
    }
});

// Generate invoice for a subscription
router.get('/subscriptions/:subscriptionId/invoice', async (req, res) => {
    const { subscriptionId } = req.params;
    try {
        const subscription = await prisma.subscriptionPayment.findUnique({
            where: { id: subscriptionId },
            include: { hotel: true }
        });

        if (!subscription) {
            return res.status(404).json({ error: 'Subscription not found.' });
        }

        // For now, return a simple text response
        // In production, you'd generate a PDF using a library like pdfkit
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Disposition', `attachment; filename="invoice_${subscriptionId}.txt"`);

        const invoiceText = `
INVOICE
=======
Hotel: ${subscription.hotel.name}
Amount: ₹${subscription.amount.toFixed(2)}
GST: ₹${subscription.gstAmount?.toFixed(2) || '0.00'}
Total: ₹${subscription.finalAmount?.toFixed(2) || subscription.amount.toFixed(2)}
Date: ${new Date(subscription.createdAt).toLocaleDateString()}
Status: ${subscription.status}
        `.trim();

        res.send(invoiceText);
    } catch (error) {
        console.error('ADMIN_GET_INVOICE_ERROR:', error);
        res.status(500).json({ error: 'Failed to generate invoice.' });
    }
});

// ==========================================
// ==========================================
// PLAN MANAGEMENT
// ==========================================
router.get('/plans', async (req, res) => {
    try {
        const plans = await prisma.plan.findMany({
            where: { isActive: true },
            orderBy: { price: 'asc' }
        });
        res.json(plans);
    } catch (error) {
        console.error('ADMIN_GET_PLANS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch plans.' });
    }
});

// Create a new plan
router.post('/plan', async (req, res) => {
    const { name, price, duration, description } = req.body;

    if (!name || !price || !duration) {
        return res.status(400).json({ error: 'Name, price, and duration are required.' });
    }

    try {
        const newPlan = await prisma.plan.create({
            data: {
                name,
                price: parseFloat(price),
                duration: parseInt(duration),
                description: description || null
            }
        });
        res.status(201).json(newPlan);
    } catch (error) {
        console.error('ADMIN_CREATE_PLAN_ERROR:', error);
        res.status(500).json({ error: 'Failed to create plan.' });
    }
});

// Delete a plan
router.delete('/plan/:planId', async (req, res) => {
    const { planId } = req.params;
    try {
        await prisma.plan.update({
            where: { id: planId },
            data: { isActive: false }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_PLAN_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete plan.' });
    }
});

// ==========================================
// ==========================================
// HOTEL MANAGEMENT (existing routes)
// ==========================================
// GET all hotels
router.get('/hotels', async (req, res) => {
    try {
        const hotels = await prisma.hotel.findMany({
            include: {
                owners: {
                    include: {
                        user: true
                    }
                }
            },
            where: { deletedAt: null }
        });
        res.json(hotels);
    } catch (error) {
        console.error('ADMIN_GET_HOTELS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch hotels.' });
    }
});

// GET a single hotel by id
router.get('/hotels/:hotelId', async (req, res) => {
    const { hotelId } = req.params;
    try {
        const hotel = await prisma.hotel.findUnique({
            where: { id: hotelId },
            include: {
                owners: {
                    include: {
                        user: true
                    }
                }
            }
        });

        if (!hotel) {
            return res.status(404).json({ error: 'Hotel not found.' });
        }

        res.json(hotel);
    } catch (error) {
        console.error('ADMIN_GET_HOTEL_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch hotel.' });
    }
});

// ==========================================
// ==========================================
// STAFF MANAGEMENT (for hotel setup)
// ==========================================
// GET all staff for a hotel
router.get('/hotels/:hotelId/staff', async (req, res) => {
    const { hotelId } = req.params;
    try {
        const staff = await prisma.employee.findMany({
            where: { hotelId, deletedAt: null }
        });
        res.json(staff);
    } catch (error) {
        console.error('ADMIN_GET_STAFF_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch staff.' });
    }
});

// CREATE staff for a hotel
router.post('/hotels/:hotelId/staff', async (req, res) => {
    const { hotelId } = req.params;
    const { name, pinCode, role, permissions } = req.body;

    if (!name || !pinCode || !role) {
        return res.status(400).json({ error: 'Name, PIN code, and role are required.' });
    }

    try {
        const pinHash = await bcrypt.hash(pinCode, 10);
        const newStaff = await prisma.employee.create({
            data: {
                name,
                pinCode,
                pinHash,
                role,
                permissions: permissions || [],
                hotel: {
                    connect: { id: hotelId }
                }
            }
        });
        res.status(201).json(newStaff);
    } catch (error) {
        console.error('ADMIN_CREATE_STAFF_ERROR:', error);
        res.status(500).json({ error: 'Failed to create staff.' });
    }
});

// DELETE staff from a hotel
router.delete('/hotels/:hotelId/staff/:staffId', async (req, res) => {
    const { hotelId, staffId } = req.params;
    try {
        await prisma.employee.update({
            where: { id: staffId },
            data: { deletedAt: new Date() }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_STAFF_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete staff.' });
    }
});

// UPDATE staff for a hotel
router.put('/hotels/:hotelId/staff/:staffId', async (req, res) => {
    const { hotelId, staffId } = req.params;
    const { name, pinCode, role, permissions } = req.body;

    try {
        const updateData = { name, role, permissions: permissions || [] };

        if (pinCode) {
            const pinHash = await bcrypt.hash(pinCode, 10);
            updateData.pinHash = pinHash;
            updateData.pinCode = pinCode;
        }

        const updatedStaff = await prisma.employee.update({
            where: { id: staffId },
            data: updateData
        });
        res.status(200).json(updatedStaff);
    } catch (error) {
        console.error('ADMIN_UPDATE_STAFF_ERROR:', error);
        res.status(500).json({ error: 'Failed to update staff.' });
    }
});

// ==========================================
// ==========================================
// MENU MANAGEMENT (for hotel setup)
// ==========================================
// GET all menu categories for a hotel
router.get('/hotels/:hotelId/menu/categories', async (req, res) => {
    const { hotelId } = req.params;
    try {
        const categories = await prisma.menuCategory.findMany({
            where: { hotelId, deletedAt: null },
            include: {
                _count: {
                    select: { items: true }
                }
            },
            orderBy: { sortOrder: 'asc' }
        });
        res.json(categories);
    } catch (error) {
        console.error('ADMIN_GET_CATEGORIES_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch menu categories.' });
    }
});

// CREATE a menu category for a hotel
router.post('/hotels/:hotelId/menu/categories', async (req, res) => {
    const { hotelId } = req.params;
    const { name, parentId, sortOrder } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Category name is required.' });
    }

    try {
        const newCategory = await prisma.menuCategory.create({
            data: {
                name,
                parentId: parentId || null,
                sortOrder: sortOrder || 0,
                hotel: {
                    connect: { id: hotelId }
                }
            }
        });
        res.status(201).json(newCategory);
    } catch (error) {
        console.error('ADMIN_CREATE_CATEGORY_ERROR:', error);
        res.status(500).json({ error: 'Failed to create menu category.' });
    }
});

// DELETE a menu category
router.delete('/hotels/:hotelId/menu/categories/:categoryId', async (req, res) => {
    const { hotelId, categoryId } = req.params;
    try {
        await prisma.menuCategory.update({
            where: { id: categoryId },
            data: { deletedAt: new Date() }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_CATEGORY_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete menu category.' });
    }
});

// GET all menu items for a category
router.get('/hotels/:hotelId/menu/categories/:categoryId/items', async (req, res) => {
    const { categoryId } = req.params;
    try {
        const items = await prisma.menuItem.findMany({
            where: { categoryId, deletedAt: null },
            include: {
                taxes: {
                    include: { tax: true }
                },
                optionGroups: {
                    where: { deletedAt: null },
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        options: {
                            where: { deletedAt: null },
                            include: {
                                nestedOptionGroups: {
                                    include: {
                                        options: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
        res.json(items);
    } catch (error) {
        console.error('ADMIN_GET_ITEMS_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch menu items.' });
    }
});

// CREATE a menu item for a category
router.post('/hotels/:hotelId/menu/categories/:categoryId/items', async (req, res) => {
    const { hotelId, categoryId } = req.params;
    const { name, description, basePrice, foodType, imageUrl, shortCode, itemCode } = req.body;

    if (!name || !basePrice || !foodType) {
        return res.status(400).json({ error: 'Name, base price, and food type are required.' });
    }

    try {
        const newItem = await prisma.menuItem.create({
            data: {
                name,
                description: description || null,
                basePrice: parseFloat(basePrice),
                foodType,
                imageUrl: imageUrl || null,
                shortCode: shortCode || null,
                itemCode: itemCode || null,
                category: {
                    connect: { id: categoryId }
                },
                hotel: {
                    connect: { id: hotelId }
                }
            }
        });
        res.status(201).json(newItem);
    } catch (error) {
        console.error('ADMIN_CREATE_ITEM_ERROR:', error);
        res.status(500).json({ error: 'Failed to create menu item.' });
    }
});

// DELETE a menu item
router.delete('/hotels/:hotelId/menu/items/:itemId', async (req, res) => {
    const { itemId } = req.params;
    try {
        await prisma.menuItem.update({
            where: { id: itemId },
            data: { deletedAt: new Date() }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_ITEM_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete menu item.' });
    }
});

// UPDATE a menu item
router.put('/hotels/:hotelId/menu/items/:itemId', async (req, res) => {
    const { hotelId, itemId } = req.params;
    const { name, description, basePrice, foodType, imageUrl, shortCode, itemCode, isTaxInclusive, taxIds } = req.body;

    try {
        const updateData = {
            name,
            description: description || null,
            basePrice: parseFloat(basePrice),
            foodType,
            imageUrl: imageUrl || null,
            shortCode: shortCode || null,
            itemCode: itemCode || null,
            isTaxInclusive: isTaxInclusive || false
        };

        // Update taxes if provided
        if (taxIds && Array.isArray(taxIds)) {
            // First, delete existing tax associations
            await prisma.menuItemTax.deleteMany({
                where: { itemId }
            });

            // Then create new tax associations
            if (taxIds.length > 0) {
                await prisma.menuItemTax.createMany({
                    data: taxIds.map(taxId => ({ itemId, taxId }))
                });
            }
        }

        const updatedItem = await prisma.menuItem.update({
            where: { id: itemId },
            data: updateData
        });
        res.status(200).json(updatedItem);
    } catch (error) {
        console.error('ADMIN_UPDATE_ITEM_ERROR:', error);
        res.status(500).json({ error: 'Failed to update menu item.' });
    }
});

// GET a single menu item with option groups
router.get('/hotels/:hotelId/menu/items/:itemId', async (req, res) => {
    const { hotelId, itemId } = req.params;
    try {
        const item = await prisma.menuItem.findUnique({
            where: { id: itemId },
            include: {
                taxes: {
                    include: { tax: true }
                },
                optionGroups: {
                    where: { deletedAt: null },
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        options: {
                            where: { deletedAt: null },
                            include: {
                                nestedOptionGroups: {
                                    include: {
                                        options: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!item || item.deletedAt) {
            return res.status(404).json({ error: 'Item not found.' });
        }

        res.json(item);
    } catch (error) {
        console.error('ADMIN_GET_ITEM_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch menu item.' });
    }
});

// GET all taxes for a hotel
router.get('/hotels/:hotelId/taxes', async (req, res) => {
    const { hotelId } = req.params;
    try {
        const taxes = await prisma.tax.findMany({
            where: { hotelId, isActive: true },
            orderBy: { name: 'asc' }
        });

        // Calculate total rate for each tax
        const taxesWithRates = taxes.map(tax => {
            let totalRate = 0;
            if (tax.taxType === 'GST') {
                totalRate = (tax.cgstRate || 0) + (tax.sgstRate || 0);
            } else if (tax.taxType === 'VAT') {
                totalRate = tax.vatRate || 0;
            }
            return { ...tax, totalRate };
        });

        res.json(taxesWithRates);
    } catch (error) {
        console.error('ADMIN_GET_TAXES_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch taxes.' });
    }
});

// ==========================================
// ==========================================
// OPTION GROUPS MANAGEMENT
// ==========================================
// Create option group for a menu item
router.post('/hotels/:hotelId/menu/items/:itemId/option-groups', async (req, res) => {
    const { hotelId, itemId } = req.params;
    const { name, minSelect, maxSelect, sortOrder } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Option group name is required.' });
    }

    try {
        const optionGroup = await prisma.optionGroup.create({
            data: {
                itemId,
                name,
                isRequired: (minSelect || 0) > 0, // Derived from minSelect for backwards compatibility
                minSelect: minSelect || 0,
                maxSelect: maxSelect || 0,
                sortOrder: sortOrder || 0
            }
        });
        res.status(201).json(optionGroup);
    } catch (error) {
        console.error('ADMIN_CREATE_OPTION_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to create option group.' });
    }
});

// Update option group
router.put('/hotels/:hotelId/menu/option-groups/:optionGroupId', async (req, res) => {
    const { optionGroupId } = req.params;
    const { name, minSelect, maxSelect, sortOrder } = req.body;

    try {
        const updatedGroup = await prisma.optionGroup.update({
            where: { id: optionGroupId },
            data: {
                ...(name !== undefined && { name }),
                ...(minSelect !== undefined && {
                    minSelect,
                    isRequired: minSelect > 0 // Derived from minSelect for backwards compatibility
                }),
                ...(maxSelect !== undefined && { maxSelect }),
                ...(sortOrder !== undefined && { sortOrder })
            }
        });
        res.json(updatedGroup);
    } catch (error) {
        console.error('ADMIN_UPDATE_OPTION_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to update option group.' });
    }
});

// Delete option group
router.delete('/hotels/:hotelId/menu/option-groups/:optionGroupId', async (req, res) => {
    const { optionGroupId } = req.params;
    try {
        await prisma.optionGroup.update({
            where: { id: optionGroupId },
            data: { deletedAt: new Date() }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_OPTION_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete option group.' });
    }
});

// ==========================================
// ==========================================
// OPTIONS MANAGEMENT
// ==========================================
// Create option for an option group
router.post('/hotels/:hotelId/menu/option-groups/:optionGroupId/options', async (req, res) => {
    const { optionGroupId } = req.params;
    const { name, price, isDefault, isActive } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Option name is required.' });
    }

    try {
        const option = await prisma.option.create({
            data: {
                optionGroupId,
                name,
                price: parseFloat(price) || 0,
                isDefault: isDefault || false,
                isActive: isActive !== undefined ? isActive : true
            }
        });
        res.status(201).json(option);
    } catch (error) {
        console.error('ADMIN_CREATE_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to create option.' });
    }
});

// Update option
router.put('/hotels/:hotelId/menu/options/:optionId', async (req, res) => {
    const { optionId } = req.params;
    const { name, price, isDefault, isActive } = req.body;

    try {
        const updatedOption = await prisma.option.update({
            where: { id: optionId },
            data: {
                ...(name !== undefined && { name }),
                ...(price !== undefined && { price: parseFloat(price) }),
                ...(isDefault !== undefined && { isDefault }),
                ...(isActive !== undefined && { isActive })
            }
        });
        res.json(updatedOption);
    } catch (error) {
        console.error('ADMIN_UPDATE_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to update option.' });
    }
});

// Delete option
router.delete('/hotels/:hotelId/menu/options/:optionId', async (req, res) => {
    const { optionId } = req.params;
    try {
        await prisma.option.update({
            where: { id: optionId },
            data: { deletedAt: new Date() }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete option.' });
    }
});

// ==========================================
// ==========================================
// NESTED OPTION GROUPS MANAGEMENT
// ==========================================
// Create nested option group for an option
router.post('/hotels/:hotelId/menu/options/:optionId/nested-groups', async (req, res) => {
    const { optionId } = req.params;
    const { name, minSelect, maxSelect } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Nested option group name is required.' });
    }

    try {
        const nestedGroup = await prisma.nestedOptionGroup.create({
            data: {
                parentOptionId: optionId,
                name,
                minSelect: minSelect || 0,
                maxSelect: maxSelect || 0
            }
        });
        res.status(201).json(nestedGroup);
    } catch (error) {
        console.error('ADMIN_CREATE_NESTED_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to create nested option group.' });
    }
});

// Update nested option group
router.put('/hotels/:hotelId/menu/nested-groups/:nestedGroupId', async (req, res) => {
    const { nestedGroupId } = req.params;
    const { name, minSelect, maxSelect } = req.body;

    try {
        const updatedGroup = await prisma.nestedOptionGroup.update({
            where: { id: nestedGroupId },
            data: {
                ...(name !== undefined && { name }),
                ...(minSelect !== undefined && { minSelect }),
                ...(maxSelect !== undefined && { maxSelect })
            }
        });
        res.json(updatedGroup);
    } catch (error) {
        console.error('ADMIN_UPDATE_NESTED_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to update nested option group.' });
    }
});

// Delete nested option group
router.delete('/hotels/:hotelId/menu/nested-groups/:nestedGroupId', async (req, res) => {
    const { nestedGroupId } = req.params;
    try {
        await prisma.nestedOptionGroup.delete({
            where: { id: nestedGroupId }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_NESTED_GROUP_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete nested option group.' });
    }
});

// ==========================================
// ==========================================
// NESTED OPTIONS MANAGEMENT
// ==========================================
// Create nested option for a nested option group
router.post('/hotels/:hotelId/menu/nested-groups/:nestedGroupId/nested-options', async (req, res) => {
    const { nestedGroupId } = req.params;
    const { name, price, minSelect, maxSelect } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Nested option name is required.' });
    }

    try {
        const nestedOption = await prisma.nestedOption.create({
            data: {
                nestedOptionGroupId: nestedGroupId,
                name,
                price: parseFloat(price) || 0,
                minSelect: minSelect || 0,
                maxSelect: maxSelect || 0
            }
        });
        res.status(201).json(nestedOption);
    } catch (error) {
        console.error('ADMIN_CREATE_NESTED_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to create nested option.' });
    }
});

// Update nested option
router.put('/hotels/:hotelId/menu/nested-options/:nestedOptionId', async (req, res) => {
    const { nestedOptionId } = req.params;
    const { name, price, minSelect, maxSelect } = req.body;

    try {
        const updatedOption = await prisma.nestedOption.update({
            where: { id: nestedOptionId },
            data: {
                ...(name !== undefined && { name }),
                ...(price !== undefined && { price: parseFloat(price) }),
                ...(minSelect !== undefined && { minSelect }),
                ...(maxSelect !== undefined && { maxSelect })
            }
        });
        res.json(updatedOption);
    } catch (error) {
        console.error('ADMIN_UPDATE_NESTED_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to update nested option.' });
    }
});

// Delete nested option
router.delete('/hotels/:hotelId/menu/nested-options/:nestedOptionId', async (req, res) => {
    const { nestedOptionId } = req.params;
    try {
        await prisma.nestedOption.delete({
            where: { id: nestedOptionId }
        });
        res.status(204).send();
    } catch (error) {
        console.error('ADMIN_DELETE_NESTED_OPTION_ERROR:', error);
        res.status(500).json({ error: 'Failed to delete nested option.' });
    }
});

// ==========================================
// APP MANAGEMENT (Devices)
// ==========================================
// GET all active devices
router.get('/devices', async (req, res) => {
    try {
        const devices = await prisma.device.findMany({
            include: {
                hotel: {
                    select: {
                        name: true,
                        hotelIdCode: true
                    }
                }
            },
            orderBy: { lastSeenAt: 'desc' }
        });
        res.json(devices);
    } catch (error) {
        console.error('ADMIN_GET_DEVICES_ERROR:', error);
        res.status(500).json({ error: 'Failed to fetch devices.' });
    }
});

module.exports = router;
