const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const ocrController = require('../controllers/ocrController');

router.post('/extract-text', upload.single('image'), ocrController.extractText);

module.exports = router;
