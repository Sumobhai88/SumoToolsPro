const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const seoController = require('../controllers/seoController');

// SEO Tools
router.post('/optimize', upload.single('image'), seoController.seoOptimize);
router.post('/analyze', upload.single('image'), seoController.analyzeWebImage);
router.post('/generate-alt-text', upload.single('image'), seoController.generateAltText);

module.exports = router;
