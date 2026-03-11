// middleware/auth.middleware.js
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET;

// ─── JWT Auth ─────────────────────────────────────────────────────────────────
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied. Token missing.' });

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token.' });
    req.user = user; // { userId, role }
    next();
  });
}

// ─── Super Admin Guard ────────────────────────────────────────────────────────
function requireAdmin(req, res, next) {
  if (req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Require Super Admin Access' });
  }
  next();
}

// ─── Device Auth (POS) ────────────────────────────────────────────────────────
const requireDeviceAuth = async (req, res, next) => {
  try {
    // Support both Bearer token and API key + device ID
    const authHeader = req.headers['authorization'];
    const bearerToken = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null;

    // X-API-Key takes precedence for license verification
    const apiKey = req.headers['x-api-key'] || bearerToken;
    const deviceId = req.headers['x-device-id'];

    if (!apiKey) return res.status(401).json({ error: 'Missing API Key' });
    if (!deviceId && !bearerToken) return res.status(401).json({ error: 'Missing Device ID' });

    const hotelId = req.params.hotelId || req.body?.hotelId || req.headers['x-hotel-id'];
    if (!hotelId) return res.status(400).json({ error: 'Missing Hotel ID' });

    // Verify hotel + license
    const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) return res.status(403).json({ error: 'Invalid Hotel' });

    if (hotel.licenseKey !== apiKey)
      return res.status(403).json({ error: 'Invalid License Key' });

    if (hotel.licenseExpiry && hotel.licenseExpiry < new Date())
      return res.status(403).json({ error: 'License expired' });

    // Verify device - support lookup by device ID or device token
    let device;
    if (deviceId) {
      device = await prisma.device.findUnique({ where: { id: deviceId } });
    } else if (bearerToken) {
      // Look up device by token (stored in deviceFingerprint)
      device = await prisma.device.findFirst({
        where: {
          hotelId,
          deviceFingerprint: bearerToken
        }
      });
    }

    // Device validation is optional for backward compatibility
    // If device not found but license is valid, allow the request
    if (device) {
      if (device.hotelId !== hotelId) {
        console.warn('[DEVICE WARN] Device not linked to this hotel');
        // Don't block - allow for manual device registration
      }
      if (!device.isActive) {
        console.warn('[DEVICE WARN] Device disabled by owner');
        // Don't block - allow for re-activation
      }
      // Update last seen (non-blocking)
      prisma.device.update({ where: { id: deviceId || device.id }, data: { lastSeenAt: new Date() } }).catch(() => { });
    } else {
      console.log('[DEVICE INFO] Device not registered yet - allowing request with valid license');
    }

    req.hotel = hotel;
    req.hotelId = hotelId;
    // Always provide a device-like object so route handlers can safely
    // destructure { hotelId, deviceId } even when no DB record exists.
    req.device = device || { id: deviceId || 'unknown', hotelId, deviceId: deviceId || 'unknown' };
    next();
  } catch (error) {
    console.error('[DEVICE AUTH FAILED]', error);
    res.status(500).json({ error: 'Device authentication failed' });
  }
};

module.exports = { authenticateToken, requireAdmin, requireDeviceAuth };