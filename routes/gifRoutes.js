const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const gifController = require('../controllers/gifController');

router.post('/create', upload.array('images', 50), gifController.createGif);
router.post('/compress', upload.single('gif'), gifController.compressGif);
router.post('/add-text', upload.single('gif'), gifController.addTextToGif);

module.exports = router;
