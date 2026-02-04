const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const pdfController = require('../controllers/pdfController');

router.post('/image-to-pdf', upload.array('images', 20), pdfController.imageToPdf);
router.post('/pdf-to-jpg', upload.single('pdf'), pdfController.pdfToJpg);
router.post('/compress-pdf', upload.single('pdf'), pdfController.compressPdf);

module.exports = router;
