// routes/staff.routes.js
const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');

const prisma = new PrismaClient();

// ─── Get Staff ────────────────────────────────────────────────────────────────
router.get('/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;

  const access = await prisma.hotelAccess.findUnique({
    where: { userId_hotelId: { userId: req.user.userId, hotelId } }
  });
  if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

  const isOwner = access.role === 'OWNER';

  try {
    const staff = await prisma.employee.findMany({
      where:   { hotelId, deletedAt: null },
      select:  {
        id: true, name: true, role: true, permissions: true,
        createdAt: true, updatedAt: true,
        ...(isOwner ? { pinCode: true } : {})
      },
      orderBy: { name: 'asc' }
    });
    res.json(staff);
  } catch (error) {
    console.error('GET STAFF ERROR:', error);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// ─── Create Staff ─────────────────────────────────────────────────────────────
router.post('/', authenticateToken, async (req, res) => {
  const { hotelId, name, role, pinCode, permissions } = req.body;

  if (!hotelId || !name || !pinCode) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const allowedRoles = ['MANAGER', 'CASHIER', 'WAITER', 'CHEF'];
  const safeRole     = allowedRoles.includes(role) ? role : 'WAITER';

  const access = await prisma.hotelAccess.findUnique({
    where: { userId_hotelId: { userId: req.user.userId, hotelId } }
  });
  if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

  try {
    const existing = await prisma.employee.findFirst({ where: { hotelId, name, deletedAt: null } });
    if (existing) return res.status(409).json({ error: 'Staff member already exists.' });

    const pinHash = await bcrypt.hash(pinCode, 10);

    const newEmployee = await prisma.employee.create({
      data: { hotelId, name, role: safeRole, permissions: permissions || [], pinCode, pinHash, deletedAt: null }
    });

    res.json(newEmployee);
  } catch (error) {
    console.error('CREATE STAFF ERROR:', error);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// ─── Update Staff ─────────────────────────────────────────────────────────────
router.put('/:employeeId', authenticateToken, async (req, res) => {
  const { employeeId } = req.params;
  const { name, role, pinCode, permissions } = req.body;

  try {
    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee || employee.deletedAt) return res.status(404).json({ error: 'Employee not found' });

    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId: employee.hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    const allowedRoles = ['MANAGER', 'CASHIER', 'WAITER', 'CHEF'];
    const safeRole     = allowedRoles.includes(role) ? role : employee.role;

    const data = { name, role: safeRole, permissions: permissions || employee.permissions };
    if (pinCode && pinCode.trim() !== '') {
      data.pinCode = pinCode;
      data.pinHash = await bcrypt.hash(pinCode, 10);
    }

    const updatedEmployee = await prisma.employee.update({ where: { id: employeeId }, data });
    res.json(updatedEmployee);
  } catch (error) {
    console.error('UPDATE STAFF ERROR:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// ─── Delete Staff (Soft) ──────────────────────────────────────────────────────
router.delete('/:employeeId', authenticateToken, async (req, res) => {
  const { employeeId } = req.params;

  try {
    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee || employee.deletedAt) return res.status(404).json({ error: 'Employee not found' });

    const access = await prisma.hotelAccess.findUnique({
      where: { userId_hotelId: { userId: req.user.userId, hotelId: employee.hotelId } }
    });
    if (!access) return res.status(403).json({ error: 'You do not have access to this hotel.' });

    await prisma.employee.update({ where: { id: employeeId }, data: { deletedAt: new Date() } });
    res.json({ message: 'Staff deleted successfully' });
  } catch (error) {
    console.error('DELETE STAFF ERROR:', error);
    res.status(500).json({ error: 'Failed to delete staff' });
  }
});

module.exports = router;