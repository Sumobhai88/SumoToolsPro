const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const documentController = require('../controllers/documentController');

// Document Tools
router.post('/validate-exam-photo', upload.single('image'), documentController.validateExamPhoto);
router.post('/gov-form-fix', upload.single('image'), documentController.govFormFix);
router.post('/document-toolkit', upload.array('files', 2), documentController.documentToolkit);
router.post('/stamp-size-photo', upload.single('image'), documentController.stampSizePhoto);

module.exports = router;
