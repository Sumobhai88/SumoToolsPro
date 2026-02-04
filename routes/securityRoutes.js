const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const securityController = require('../controllers/securityController');

// Security & Privacy Tools
router.post('/blur-sensitive', upload.single('image'), securityController.blurSensitiveInfo);
router.post('/remove-gps', upload.single('image'), securityController.removeGPSData);
router.post('/password-protect', upload.single('image'), securityController.createProtectedDownload);
router.post('/create-expiring', upload.single('image'), securityController.createExpiringImage);
router.post('/copyright-watermark', upload.single('image'), securityController.addCopyrightWatermark);

module.exports = router;
