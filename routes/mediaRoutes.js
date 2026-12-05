const express = require('express');
const { v2: cloudinary } = require('cloudinary');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { isDriveEnabled, getAccessToken, makeFilePublic, getDriveFileStream } = require('../utilities/driveClient');

const isCloudinaryEnabled = () => Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

router.get('/cloudinary-signature', authMiddleware, (req, res) => {
    try {
        if (!isCloudinaryEnabled()) {
            return res.status(200).json({ enabled: false });
        }
        const timestamp = Math.round(Date.now() / 1000);
        const folder = String(req.query.folder || 'portfolio');
        const signature = cloudinary.utils.api_sign_request(
            { timestamp, folder },
            process.env.CLOUDINARY_API_SECRET
        );
        res.status(200).json({
            enabled: true,
            cloudName: process.env.CLOUDINARY_CLOUD_NAME,
            apiKey: process.env.CLOUDINARY_API_KEY,
            timestamp,
            signature,
            folder
        });
    } catch (error) {
        console.error('Cloudinary signature error:', error.message);
        res.status(500).json({ msg: 'fail', error: 'Failed to generate Cloudinary signature' });
    }
});

router.get('/drive-token', authMiddleware, async (req, res) => {
    try {
        if (!isDriveEnabled()) {
            return res.status(200).json({ enabled: false });
        }
        const accessToken = await getAccessToken();
        res.status(200).json({
            enabled: true,
            accessToken,
            folderId: (process.env.GOOGLE_DRIVE_FOLDER_ID || '').trim()
        });
    } catch (error) {
        console.error('Drive token error:', error.message);
        res.status(500).json({ msg: 'fail', error: 'Failed to obtain Drive upload token' });
    }
});

router.post('/drive-public/:fileId', authMiddleware, async (req, res) => {
    try {
        await makeFilePublic(req.params.fileId);
        res.status(200).json({ msg: 'success' });
    } catch (error) {
        res.status(500).json({ msg: 'fail', error: 'Failed to set file permissions' });
    }
});

router.get('/drive/:fileId', async (req, res) => {
    try {
        const { fileId } = req.params;
        const { meta, stream } = await getDriveFileStream(fileId);

        if (meta.mimeType) {
            res.setHeader('Content-Type', meta.mimeType);
        }
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        stream.on('error', () => {
            if (!res.headersSent) res.status(404).end();
        });
        stream.pipe(res);
    } catch (error) {
        console.error('Drive stream error:', error.message);
        res.status(404).json({ msg: 'fail', error: 'Media not found' });
    }
});

module.exports = router;
