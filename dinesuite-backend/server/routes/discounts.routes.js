// routes/discounts.routes.js
const express = require('express');
const router  = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ─── Get Discounts ────────────────────────────────────────────────────────────
router.get('/:hotelId', authenticateToken, async (req, res) => {
  try {
    const discounts = await prisma.discountRule.findMany({
      where:   { hotelId: req.params.hotelId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(discounts);
  } catch (error) {
    res.status(500).json({ error: 'Fetch failed' });
  }
});

// ─── Create Discount ──────────────────────────────────────────────────────────
router.post('/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;
  const { name, code, type, value, applyTo, minOrderValue, maxDiscount } = req.body;

  try {
    const discount = await prisma.discountRule.create({
      data: {
        hotelId,
        name,
        code:          code || null,
        type,
        value:         parseFloat(value),
        applyTo,
        minOrderValue: parseFloat(minOrderValue) || 0,
        maxDiscount:   maxDiscount ? parseFloat(maxDiscount) : null
      }
    });
    res.json(discount);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Create failed' });
  }
});

// ─── Delete Discount ──────────────────────────────────────────────────────────
router.delete('/:hotelId/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.discountRule.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;