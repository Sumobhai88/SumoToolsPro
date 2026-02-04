const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const aiController = require('../controllers/aiController');

// AI Features
router.post('/auto-crop-face', upload.single('image'), aiController.autoCropFace);
router.post('/change-background', upload.single('image'), aiController.changeBackground);
router.post('/one-click-fix', upload.single('image'), aiController.oneClickFix);
router.post('/generate-headshot', upload.single('image'), aiController.generateHeadshot);
router.post('/unblur', upload.single('image'), aiController.unblurImage);
router.post('/brighten', upload.single('image'), aiController.brightenPhoto);
router.post('/restore', upload.single('image'), aiController.restorePhoto);

module.exports = router;
