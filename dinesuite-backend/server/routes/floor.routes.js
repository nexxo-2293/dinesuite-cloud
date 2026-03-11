// routes/floor.routes.js
const express = require('express');
const router  = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ─── Get All Areas & Tables ───────────────────────────────────────────────────
router.get('/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;
  try {
    const floors = await prisma.area.findMany({
      where:   { hotelId, deletedAt: null },
      include: { tables: { where: { deletedAt: null }, orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' }
    });
    res.json(floors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch floors' });
  }
});

// ─── Get Single Area ──────────────────────────────────────────────────────────
router.get('/floors/area/:areaId', authenticateToken, async (req, res) => {
  try {
    const { areaId } = req.params;
    const userId     = req.user.userId;

    const user = await prisma.user.findUnique({
      where:   { id: userId },
      include: { hotelAccess: { include: { hotel: true } } }
    });
    if (!user?.hotelAccess?.[0]?.hotel?.id) {
      return res.status(400).json({ error: 'User not associated with hotel' });
    }

    const hotelId = user.hotelAccess[0].hotel.id;

    const area = await prisma.area.findUnique({
      where:   { id: areaId },
      include: { tables: { orderBy: { name: 'asc' } } }
    });

    if (!area)                     return res.status(404).json({ error: 'Area not found' });
    if (area.hotelId !== hotelId)  return res.status(403).json({ error: 'Unauthorized' });

    res.json(area);
  } catch (error) {
    console.error('GET AREA ERROR:', error);
    res.status(500).json({ error: 'Failed to fetch area' });
  }
});

// ─── Create Area ──────────────────────────────────────────────────────────────
router.post('/area', authenticateToken, async (req, res) => {
  const { hotelId, name } = req.body;
  try {
    const area = await prisma.area.create({ data: { hotelId, name } });

    // Create default area menu config
    await prisma.areaMenuConfig.create({
      data: {
        hotelId,
        areaId:                area.id,
        taxType:               'GST',
        gstRate:               18,
        gstIncluded:           true,
        serviceCharge:         0,
        serviceChargeIncluded: false,
        allowedPaymentMethods: ['CASH', 'CARD', 'UPI'],
        kotPrinters:           [],
        billPrinters:          []
      }
    });

    res.json(area);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create area' });
  }
});

// ─── Delete Area (Soft + Cascade Tables) ─────────────────────────────────────
router.delete('/area/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const area = await prisma.area.findUnique({ where: { id } });
    if (!area || area.deletedAt) return res.status(404).json({ error: 'Area not found' });

    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId: area.hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    await prisma.table.updateMany({ where: { areaId: id, deletedAt: null }, data: { deletedAt: new Date() } });
    await prisma.area.update({ where: { id }, data: { deletedAt: new Date() } });

    res.json({ message: 'Area and tables deleted successfully' });
  } catch (error) {
    console.error('DELETE AREA ERROR:', error);
    res.status(500).json({ error: 'Failed to delete area' });
  }
});

// ─── Create Table ─────────────────────────────────────────────────────────────
router.post('/table', authenticateToken, async (req, res) => {
  const { areaId, name, capacity } = req.body;
  try {
    const table = await prisma.table.create({ data: { areaId, name, capacity: parseInt(capacity) } });
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create table' });
  }
});

// ─── Delete Table (Soft) ──────────────────────────────────────────────────────
router.delete('/table/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const table = await prisma.table.findUnique({ where: { id }, include: { area: true } });
    if (!table || table.deletedAt) return res.status(404).json({ error: 'Table not found' });

    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId: table.area.hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    await prisma.table.update({ where: { id }, data: { deletedAt: new Date() } });
    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    console.error('DELETE TABLE ERROR:', error);
    res.status(500).json({ error: 'Failed to delete table' });
  }
});

module.exports = router;