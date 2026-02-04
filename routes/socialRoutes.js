const express = require('express');
const router = express.Router();
const upload = require('../config/multerConfig');
const socialMediaController = require('../controllers/socialMediaController');

// Social Media Tools
router.post('/meme-generator', upload.single('image'), socialMediaController.generateMeme);
router.post('/youtube-thumbnail', upload.single('image'), socialMediaController.youtubeThumbnail);
router.post('/instagram-carousel', upload.array('images', 10), socialMediaController.instagramCarousel);
router.post('/reels-cover', upload.single('image'), socialMediaController.reelsCover);
router.post('/og-image', socialMediaController.ogImageGenerator);

module.exports = router;
