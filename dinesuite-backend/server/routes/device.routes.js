const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireDeviceAuth } = require('../middleware/auth.middleware');

// ─── POST /api/device/heartbeat ───────────────────────────────────────────────
// Updates the `lastSeenAt` timestamp for the given device.
// Requires valid device authentication (deviceId and hotelId via headers).
router.post('/heartbeat', requireDeviceAuth, async (req, res) => {
    try {
        const { id: deviceId } = req.device;

        if (!deviceId || deviceId === 'unknown') {
            return res.status(400).json({ error: 'Device ID is required for heartbeat' });
        }

        // Update the lastSeenAt timestamp for the device
        await prisma.device.update({
            where: { id: deviceId },
            data: { lastSeenAt: new Date() }
        });

        res.json({ success: true, message: 'Heartbeat received' });
    } catch (error) {
        if (error.code === 'P2025') {
            // Record not found - Device might be deleted but POS still trying to connect
            return res.status(404).json({ error: 'Device not found' });
        }
        console.error('[HEARTBEAT ERROR]', error);
        res.status(500).json({ error: 'Failed to process heartbeat' });
    }
});

module.exports = router;
