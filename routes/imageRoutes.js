const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const imageController = require('../controllers/imageController');

// Resize endpoints
router.post('/resize-pixel', upload.single('image'), imageController.resizeByPixel);
router.post('/resize-cm', upload.single('image'), imageController.resizeByCm);
router.post('/resize-mm', upload.single('image'), imageController.resizeByMm);
router.post('/resize-inch', upload.single('image'), imageController.resizeByInch);

// Compression endpoints
router.post('/compress', upload.single('image'), imageController.compressImage);
router.post('/compress-to-size', upload.single('image'), imageController.compressToTargetSize);

// Format conversion
router.post('/convert-format', upload.single('image'), imageController.convertFormat);

// Background removal
router.post('/remove-background', upload.single('image'), imageController.removeBackground);

// Blur/Effects
router.post('/blur', upload.single('image'), imageController.blurImage);
router.post('/grayscale', upload.single('image'), imageController.grayscaleImage);
router.post('/pixelate', upload.single('image'), imageController.pixelateImage);

// Rotate/Flip
router.post('/rotate', upload.single('image'), imageController.rotateImage);
router.post('/flip', upload.single('image'), imageController.flipImage);

// Crop
router.post('/crop', upload.single('image'), imageController.cropImage);
router.post('/crop-circle', upload.single('image'), imageController.cropCircle);

// Watermark
router.post('/watermark', upload.single('image'), imageController.addWatermark);

// Text overlay
router.post('/add-text', upload.single('image'), imageController.addText);

// DPI
router.post('/convert-dpi', upload.single('image'), imageController.convertDPI);
router.post('/check-dpi', upload.single('image'), imageController.checkDPI);

// Special
router.post('/passport-photo', upload.single('image'), imageController.passportPhoto);
router.post('/signature-resize', upload.single('image'), imageController.resizeSignature);
router.post('/merge-photos', upload.array('images', 10), imageController.mergePhotos);

module.exports = router;
