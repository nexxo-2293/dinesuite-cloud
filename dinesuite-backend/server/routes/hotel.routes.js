// routes/hotel.routes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth.middleware');
const { generateLicenseFile } = require('../helpers/license.helper');

const prisma = new PrismaClient();

// ─── Create Hotel ─────────────────────────────────────────────────────────────
router.post('/create', authenticateToken, async (req, res) => {
  const { name, address, phone, masterPin, partnershipPercentage } = req.body;

  const ownerShare = parseFloat(partnershipPercentage);

  if (!name || !masterPin || isNaN(ownerShare)) {
    return res.status(400).json({ error: 'Hotel Name, Master PIN, and a valid Partnership Percentage are required.' });
  }

  if (ownerShare < 0 || ownerShare > 100) {
    return res.status(400).json({ error: 'Partnership Percentage must be between 0 and 100.' });
  }

  try {
    const hashedPin = await bcrypt.hash(masterPin, 10);
    const hotelCode = `H-${Date.now().toString(36).toUpperCase()}`;
    const licenseKey = crypto.randomUUID();
    const unallocatedPercentage = 100.0 - ownerShare;

    const result = await prisma.$transaction(async (tx) => {
      const newHotel = await tx.hotel.create({
        data: {
          name,
          address: address || 'Unknown',
          phone: phone || null,
          email: null,
          masterPin: hashedPin,
          hotelIdCode: hotelCode,
          licenseKey,
          isLicenseActive: false,
          unallocatedPercentage: unallocatedPercentage
        }
      });

      await tx.hotelAccess.create({
        data: {
          userId: req.user.userId,
          hotelId: newHotel.id,
          ownershipShare: ownerShare,
          role: 'OWNER'
        }
      });

      return newHotel;
    });

    res.json(result);
  } catch (error) {
    console.error('Create Hotel Error:', error);
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Hotel code already exists. Retry.' });
    }
    res.status(500).json({ error: 'Could not create hotel. Try again.' });
  }
});

// ─── Get My Hotels ────────────────────────────────────────────────────────────
router.get('/mine', authenticateToken, async (req, res) => {
  try {
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);

    const mappings = await prisma.hotelAccess.findMany({
      where: { userId: req.user.userId, hotel: { deletedAt: null } },
      include: {
        hotel: {
          include: {
            _count: { select: { employees: true, orders: true } },
            devices: {
              where: {
                lastSeenAt: {
                  gte: thirtyMinsAgo
                }
              },
              select: { id: true }
            }
          }
        }
      }
    });

    const hotels = mappings.map(m => ({
      ...m.hotel,
      ownershipShare: m.ownershipShare,
      role: m.role,
      activeDevices: m.hotel.devices.length
    }));
    res.json(hotels);
  } catch (error) {
    console.error('Fetch Mine Error:', error);
    res.status(500).json({ error: 'Fetch failed' });
  }
});

// ─── Update Hotel Settings ────────────────────────────────────────────────────
router.put('/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;
  const { name, address, phone, email, website, gstNumber, fssaiNumber, printHeader, printFooter, currency, dayEndTime } = req.body;

  console.log(`\n--- UPDATE SETTINGS ATTEMPT ---`);
  console.log(`User: ${req.user.userId} | Target Hotel: ${hotelId}`);

  try {
    if (req.user.role === 'SUPER_ADMIN') {
      console.log('Allowed: Super Admin');
    } else {
      const allMyHotels = await prisma.hotelAccess.findMany({ where: { userId: req.user.userId } });
      const access = allMyHotels.find(h => h.hotelId === hotelId);

      if (!access) {
        return res.status(403).json({ error: 'You are not linked to this hotel.' });
      }

      const role = (access.role || '').toUpperCase();
      const allowedRoles = ['OWNER', 'HOTEL_OWNER', 'PARTNER'];

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({ error: 'Only Owners and Partners can edit settings.' });
      }
    }

    const updatedHotel = await prisma.hotel.update({
      where: { id: hotelId },
      data: { name, address, phone, email, website, gstNumber, fssaiNumber, printHeader, printFooter, currency: currency || 'INR', dayEndTime: dayEndTime || '23:59' }
    });

    res.json(updatedHotel);
  } catch (error) {
    console.error('UPDATE ERROR:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});




// ─── Partner Management ───────────────────────────────────────────────────────
router.get('/partners/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;
  try {
    const partners = await prisma.hotelAccess.findMany({
      where: { hotelId },
      include: { user: { select: { email: true, fullName: true } } }
    });
    res.json(partners);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch partners' });
  }
});

router.post('/partner/add', authenticateToken, async (req, res) => {
  const { hotelId, newPartnerEmail, sharePercent } = req.body;
  const shareToAdd = parseFloat(sharePercent);

  try {
    if (shareToAdd <= 0) {
      return res.status(400).json({ error: 'Share percentage must be a positive number.' });
    }

    const newPartnerUser = await prisma.user.findUnique({ where: { email: newPartnerEmail } });
    if (!newPartnerUser) {
      return res.status(404).json({ error: 'User with this email not found.' });
    }

    const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found.' });
    }

    if (hotel.unallocatedPercentage < shareToAdd) {
      return res.status(400).json({ error: `Cannot add partner. Only ${hotel.unallocatedPercentage}% is available.` });
    }

    await prisma.$transaction(async (tx) => {
      await tx.hotel.update({
        where: { id: hotelId },
        data: { unallocatedPercentage: { decrement: shareToAdd } }
      });

      const existingAccess = await tx.hotelAccess.findUnique({
        where: { userId_hotelId: { userId: newPartnerUser.id, hotelId } }
      });

      if (existingAccess) {
        await tx.hotelAccess.update({
          where: { id: existingAccess.id },
          data: { ownershipShare: { increment: shareToAdd } }
        });
      } else {
        await tx.hotelAccess.create({
          data: {
            userId: newPartnerUser.id,
            hotelId: hotelId,
            ownershipShare: shareToAdd,
            role: 'PARTNER'
          }
        });
      }

      await tx.auditLog.create({
        data: {
          hotelId,
          userId: req.user.userId,
          action: 'PARTNER_ADDED',
          details: `Added ${newPartnerEmail} as a partner with ${shareToAdd}% share.`
        }
      });
    });

    res.json({ message: 'Partner added successfully.' });
  } catch (error) {
    console.error('ADD PARTNER ERROR:', error);
    res.status(500).json({ error: error.message || 'Failed to add partner.' });
  }
});

router.post('/partner/remove', authenticateToken, async (req, res) => {
  const { hotelId, partnerIdToRemove, partnerIdToReceive } = req.body; // partnerIdToReceive is now optional

  try {
    await prisma.$transaction(async (tx) => {
      const partnerToRemove = await tx.hotelAccess.findUnique({
        where: { id: partnerIdToRemove },
        include: { user: { select: { email: true } } }
      });

      if (!partnerToRemove || partnerToRemove.hotelId !== hotelId) {
        throw new Error('Partner to remove not found in this hotel.');
      }

      const shareToReturn = partnerToRemove.ownershipShare;

      await tx.hotelAccess.delete({ where: { id: partnerIdToRemove } });

      let details;

      if (partnerIdToReceive) {
        await tx.hotelAccess.update({
          where: { id: partnerIdToReceive },
          data: { ownershipShare: { increment: shareToReturn } }
        });
        const receivingPartner = await tx.hotelAccess.findUnique({
          where: { id: partnerIdToReceive },
          include: { user: { select: { email: true } } }
        });
        details = `Removed partner ${partnerToRemove.user.email} (${shareToReturn}%) and transferred shares to ${receivingPartner.user.email}.`;
      } else {
        await tx.hotel.update({
          where: { id: hotelId },
          data: { unallocatedPercentage: { increment: shareToReturn } }
        });
        details = `Removed partner ${partnerToRemove.user.email} and returned ${shareToReturn}% to the hotel's unallocated pool.`;
      }

      await tx.auditLog.create({
        data: {
          hotelId,
          userId: req.user.userId,
          action: 'PARTNER_REMOVED',
          details
        }
      });
    });

    res.json({ message: 'Partner removed successfully.' });
  } catch (error) {
    console.error('REMOVE PARTNER ERROR:', error);
    res.status(500).json({ error: error.message || 'Failed to remove partner.' });
  }
});

// ─── Audit Logs ───────────────────────────────────────────────────────────────
router.get('/logs/:hotelId', authenticateToken, async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { hotelId: req.params.hotelId },
      include: { user: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Fetch failed' });
  }
});

// ─── Device Management ────────────────────────────────────────────────────────
router.post('/device/toggle', authenticateToken, async (req, res) => {
  const { deviceId, isActive } = req.body;

  const device = await prisma.device.findUnique({ where: { id: deviceId }, include: { hotel: true } });
  if (!device) return res.status(404).json({ error: 'Device not found' });

  const access = await prisma.hotelAccess.findUnique({
    where: { userId_hotelId: { userId: req.user.userId, hotelId: device.hotelId } }
  });
  if (!access || access.role !== 'OWNER') return res.status(403).json({ error: 'Only owner can manage devices' });

  await prisma.device.update({ where: { id: deviceId }, data: { isActive } });
  res.json({ success: true });
});

// ─── Delete Hotel ─────────────────────────────────────────────────────────────
router.delete('/:hotelId', authenticateToken, async (req, res) => {
  const { hotelId } = req.params;

  try {
    if (req.user.role !== 'SUPER_ADMIN') {
      const access = await prisma.hotelAccess.findUnique({
        where: { userId_hotelId: { userId: req.user.userId, hotelId } }
      });

      if (!access || (access.role !== 'OWNER' && access.role !== 'HOTEL_OWNER')) {
        return res.status(403).json({ error: 'Only the Owner can delete this hotel.' });
      }
    }

    await prisma.hotel.update({
      where: { id: hotelId },
      data: { deletedAt: new Date() }
    });

    res.json({ message: 'Hotel deleted successfully.' });
  } catch (error) {
    console.error('DELETE HOTEL ERROR:', error);
    res.status(500).json({ error: 'Failed to delete hotel.' });
  }
});

module.exports = router;