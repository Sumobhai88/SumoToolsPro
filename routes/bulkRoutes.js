const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const bulkController = require('../controllers/bulkController');

// Bulk Processing
router.post('/compress', upload.array('images', 50), bulkController.bulkCompress);
router.post('/resize', upload.array('images', 50), bulkController.bulkResize);
router.post('/rename', upload.array('images', 50), bulkController.bulkRename);
router.post('/convert', upload.array('images', 50), bulkController.bulkConvert);

module.exports = router;
