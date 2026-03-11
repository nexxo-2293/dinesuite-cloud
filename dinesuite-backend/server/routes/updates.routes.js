// server/routes/updates.routes.js
// ─────────────────────────────────────────────────────────────────────────────
// Handles publishing and serving POS software updates.
//
// POST  /api/updates/publish   → upload release artifacts (admin only)
// GET   /api/updates/latest    → return metadata about current release
// GET   /api/updates/releases/* → static file serving for electron-updater
// DELETE /api/updates/:filename → remove a specific artifact (admin only)
// ─────────────────────────────────────────────────────────────────────────────
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { authenticateToken, requireAdmin } = require('../middleware/auth.middleware');

// ─── Release directory ────────────────────────────────────────────────────────
const RELEASES_DIR = path.join(__dirname, '../../public/releases');

// Ensure directory exists
if (!fs.existsSync(RELEASES_DIR)) {
    fs.mkdirSync(RELEASES_DIR, { recursive: true });
}

// ─── Multer config (preserve original filenames) ──────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, RELEASES_DIR),
    filename: (req, file, cb) => cb(null, file.originalname)
});

const upload = multer({
    storage,
    limits: { fileSize: 500 * 1024 * 1024 } // 500 MB max per file
});

// ─── POST /publish — Upload release artifacts ─────────────────────────────────
// Accepts multiple files: the .yml manifest + the actual installer binaries
router.post(
    '/publish',
    authenticateToken,
    requireAdmin,
    upload.array('files', 10),
    (req, res) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'No files uploaded' });
            }

            const uploaded = req.files.map(f => ({
                name: f.originalname,
                size: f.size,
                path: `/releases/${f.originalname}`
            }));

            console.log(`[UPDATES] Published ${uploaded.length} release artifact(s):`,
                uploaded.map(f => f.name).join(', ')
            );

            return res.json({ success: true, files: uploaded });
        } catch (error) {
            console.error('[UPDATES] Publish error:', error);
            return res.status(500).json({ error: 'Failed to publish update' });
        }
    }
);

// ─── GET /latest — Return info about the current release ──────────────────────
router.get('/latest', (req, res) => {
    try {
        const files = fs.readdirSync(RELEASES_DIR);

        // Try to find a yml manifest
        const ymlFile = files.find(f => f.endsWith('.yml') || f.endsWith('.yaml'));

        if (!ymlFile) {
            return res.json({ hasUpdate: false, files: [] });
        }

        const ymlContent = fs.readFileSync(path.join(RELEASES_DIR, ymlFile), 'utf-8');

        // Parse version from yml content (simple regex)
        const versionMatch = ymlContent.match(/version:\s*(.+)/);
        const version = versionMatch ? versionMatch[1].trim() : 'unknown';

        const fileList = files.map(f => {
            const stat = fs.statSync(path.join(RELEASES_DIR, f));
            return {
                name: f,
                size: stat.size,
                lastModified: stat.mtime,
                url: `/releases/${f}`
            };
        });

        return res.json({
            hasUpdate: true,
            version,
            manifest: ymlFile,
            files: fileList
        });
    } catch (error) {
        console.error('[UPDATES] Latest check error:', error);
        return res.status(500).json({ error: 'Failed to check for updates' });
    }
});

// ─── DELETE /:filename — Remove a specific artifact ───────────────────────────
router.delete(
    '/:filename',
    authenticateToken,
    requireAdmin,
    (req, res) => {
        try {
            const filePath = path.join(RELEASES_DIR, req.params.filename);

            // Security: prevent path traversal
            if (!filePath.startsWith(RELEASES_DIR)) {
                return res.status(400).json({ error: 'Invalid filename' });
            }

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ error: 'File not found' });
            }

            fs.unlinkSync(filePath);
            console.log(`[UPDATES] Deleted release artifact: ${req.params.filename}`);
            return res.json({ success: true });
        } catch (error) {
            console.error('[UPDATES] Delete error:', error);
            return res.status(500).json({ error: 'Failed to delete file' });
        }
    }
);

module.exports = router;
