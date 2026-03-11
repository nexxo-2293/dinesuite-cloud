const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth.middleware');
const { requireDeviceAuth } = require('../middleware/auth.middleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer Storage for Day End Reports
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '../../uploads/reports');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        // Expected format: dayend_hotelId_yyyy-mm-dd.pdf/xlsx
        const date = new Date().toISOString().split('T')[0];
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `dayend_${req.hotelId}_${date}_${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit per file
});

// POS UPLOAD Route
router.post('/upload', requireDeviceAuth, upload.fields([
    { name: 'pdfFile', maxCount: 1 },
    { name: 'excelFile', maxCount: 1 }
]), async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const { businessDate } = req.body;

        if (!businessDate) {
            return res.status(400).json({ error: 'businessDate is required' });
        }

        const files = req.files;
        let pdfUrl = null;
        let excelUrl = null;

        if (files && files['pdfFile'] && files['pdfFile'][0]) {
            // Store relative path (e.g., /uploads/reports/filename.pdf)
            pdfUrl = `/uploads/reports/${files['pdfFile'][0].filename}`;
        }

        if (files && files['excelFile'] && files['excelFile'][0]) {
            // Store relative path
            excelUrl = `/uploads/reports/${files['excelFile'][0].filename}`;
        }

        // Parse businessDate properly (e.g., from '2026-03-08' to a JS Date object)
        const reportDate = new Date(`${businessDate}T00:00:00.000Z`);

        // Upsert the Day End Report to avoid duplicates for the same hotel and date
        // (In case the POS retries an upload or the day end is somehow re-run)
        const report = await prisma.dayEndReport.upsert({
            where: {
                hotelId_date: {
                    hotelId: hotelId,
                    date: reportDate,
                }
            },
            update: {
                pdfUrl: pdfUrl || undefined, // only update if provided
                excelUrl: excelUrl || undefined
            },
            create: {
                hotelId: hotelId,
                date: reportDate,
                pdfUrl: pdfUrl,
                excelUrl: excelUrl
            }
        });

        res.json({ success: true, report });
    } catch (error) {
        console.error('Error uploading Day End Report:', error);
        res.status(500).json({ error: 'Failed to upload reports' });
    }
});

// PORTAL FETCH Route
// Uses authenticateToken to verify Portal admin/owner users
router.get('/', authenticateToken, async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const { startDate, endDate, limit = 50, offset = 0 } = req.query;

        let dateFilter = {};
        if (startDate && endDate) {
            dateFilter = {
                gte: new Date(`${startDate}T00:00:00.000Z`),
                lte: new Date(`${endDate}T23:59:59.999Z`),
            };
        }

        const whereClause = { hotelId };
        if (Object.keys(dateFilter).length > 0) {
            whereClause.date = dateFilter;
        }

        const [reports, total] = await Promise.all([
            prisma.dayEndReport.findMany({
                where: whereClause,
                orderBy: { date: 'desc' },
                take: parseInt(limit, 10),
                skip: parseInt(offset, 10)
            }),
            prisma.dayEndReport.count({ where: whereClause })
        ]);

        res.json({ reports, total });
    } catch (error) {
        console.error('Error fetching Day End Reports:', error);
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});

module.exports = router;
