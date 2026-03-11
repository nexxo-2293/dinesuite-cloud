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
   CREATE TAX SLAB
   POST /api/hotel/:hotelId/taxes
========================================================= */

router.post('/:hotelId/taxes', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { name, taxType, cgstRate, sgstRate, vatRate } = req.body;

    if (!name || !taxType)
      return res.status(400).json({ error: 'name and taxType are required' });

    if (!['GST', 'VAT', 'NONE'].includes(taxType))
      return res.status(400).json({ error: 'taxType must be GST, VAT, or NONE' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    let data = { hotelId, name, taxType };

    if (taxType === 'GST') {
      if (cgstRate === undefined || sgstRate === undefined)
        return res.status(400).json({ error: 'cgstRate and sgstRate are required for GST' });

      data.cgstRate = parseFloat(cgstRate);
      data.sgstRate = parseFloat(sgstRate);
    }

    if (taxType === 'VAT') {
      if (vatRate === undefined)
        return res.status(400).json({ error: 'vatRate is required for VAT' });

      data.vatRate = parseFloat(vatRate);
    }

    const tax = await prisma.tax.create({ data });

    res.json({
      ...tax,
      totalRate:
        tax.taxType === 'GST'
          ? (tax.cgstRate || 0) + (tax.sgstRate || 0)
          : tax.vatRate || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create tax' });
  }
});

/* =========================================================
   GET ALL TAXES FOR HOTEL
   GET /api/hotel/:hotelId/taxes
========================================================= */

router.get('/:hotelId/taxes', authenticateToken, async (req, res) => {
  try {
    const { hotelId } = req.params;

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const taxes = await prisma.tax.findMany({
      where: { hotelId, isActive: true },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = taxes.map(t => ({
      ...t,
      totalRate:
        t.taxType === 'GST'
          ? (t.cgstRate || 0) + (t.sgstRate || 0)
          : t.vatRate || 0
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch taxes' });
  }
});

/* =========================================================
   UPDATE TAX
   PUT /api/hotel/:hotelId/taxes/:taxId
========================================================= */

router.put('/:hotelId/taxes/:taxId', authenticateToken, async (req, res) => {
  try {
    const { hotelId, taxId } = req.params;
    const { name, cgstRate, sgstRate, vatRate } = req.body;

    const tax = await prisma.tax.findUnique({ where: { id: taxId } });
    if (!tax) return res.status(404).json({ error: 'Tax not found' });

    if (tax.hotelId !== hotelId)
      return res.status(403).json({ error: 'Tax does not belong to this hotel' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    // ✅ Only update provided fields — avoids overwriting with undefined
    let data = {};
    if (name !== undefined)     data.name     = name;
    if (tax.taxType === 'GST')  {
      if (cgstRate !== undefined) data.cgstRate = parseFloat(cgstRate);
      if (sgstRate !== undefined) data.sgstRate = parseFloat(sgstRate);
    }
    if (tax.taxType === 'VAT') {
      if (vatRate !== undefined)  data.vatRate  = parseFloat(vatRate);
    }

    const updated = await prisma.tax.update({
      where: { id: taxId },
      data
    });

    res.json({
      ...updated,
      totalRate:
        updated.taxType === 'GST'
          ? (updated.cgstRate || 0) + (updated.sgstRate || 0)
          : updated.vatRate || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Update failed' });
  }
});

/* =========================================================
   TOGGLE TAX ACTIVE
   PUT /api/hotel/:hotelId/taxes/:taxId/toggle
========================================================= */

router.put('/:hotelId/taxes/:taxId/toggle', authenticateToken, async (req, res) => {
  try {
    const { hotelId, taxId } = req.params;

    const tax = await prisma.tax.findUnique({ where: { id: taxId } });
    if (!tax) return res.status(404).json({ error: 'Tax not found' });

    if (tax.hotelId !== hotelId)
      return res.status(403).json({ error: 'Tax does not belong to this hotel' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    const updated = await prisma.tax.update({
      where: { id: taxId },
      data: { isActive: !tax.isActive }
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Toggle failed' });
  }
});

/* =========================================================
   DELETE TAX (SAFE DELETE)
   DELETE /api/hotel/:hotelId/taxes/:taxId
========================================================= */

router.delete('/:hotelId/taxes/:taxId', authenticateToken, async (req, res) => {
  try {
    const { hotelId, taxId } = req.params;

    const tax = await prisma.tax.findUnique({ where: { id: taxId } });
    if (!tax) return res.status(404).json({ error: 'Tax not found' });

    if (tax.hotelId !== hotelId)
      return res.status(403).json({ error: 'Tax does not belong to this hotel' });

    const hasAccess = await validateHotelAccess(req.user.userId, hotelId);
    if (!hasAccess) return res.status(403).json({ error: 'Unauthorized' });

    // Prevent delete if linked to active menu items
    const usage = await prisma.menuItemTax.count({ where: { taxId } });
    if (usage > 0)
      return res.status(400).json({
        error: `Cannot delete — tax is linked to ${usage} menu item(s). Remove from items first.`
      });

    await prisma.tax.delete({ where: { id: taxId } });

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;