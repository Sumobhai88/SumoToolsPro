const sharp = require('sharp');
const { removeBackground } = require('@imgly/background-removal-node');
const fs = require('fs').promises;
const path = require('path');

class AIController {
    // AI Auto Crop with Face Detection
    async autoCropFace(req, res) {
        try {
            const smartcrop = require('smartcrop-sharp');
            const image = sharp(req.file.path);
            const metadata = await image.metadata();

            // Standard passport size ratio (35:45)
            const width = 35;
            const height = 45;

            // Analyze image to find best crop
            const result = await smartcrop.crop(req.file.path, { width, height });
            const crop = result.topCrop;

            // Resolution for passport photo (300 DPI)
            const targetWidth = Math.round((35 / 25.4) * 300);
            const targetHeight = Math.round((45 / 25.4) * 300);

            const buffer = await image
                .extract({
                    width: crop.width,
                    height: crop.height,
                    left: crop.x,
                    top: crop.y
                })
                .resize(targetWidth, targetHeight)
                .withMetadata({ density: 300 })
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            // Fallback to center crop if smart crop fails
            try {
                const image = sharp(req.file.path);
                const targetWidth = Math.round((35 / 25.4) * 300);
                const targetHeight = Math.round((45 / 25.4) * 300);

                const buffer = await image
                    .resize(targetWidth, targetHeight, {
                        fit: 'cover',
                        position: 'centre'
                    })
                    .withMetadata({ density: 300 })
                    .toBuffer();

                await fs.unlink(req.file.path);
                res.set('Content-Type', 'image/jpeg');
                res.send(buffer);
            } catch (fallbackError) {
                res.status(500).json({ error: 'Failed to auto crop face' });
            }
        }
    }

    // AI Background Change
    async changeBackground(req, res) {
        try {
            const { bgColor = '#FFFFFF', backgroundType = 'color' } = req.body;

            // Step 1: Remove existing background
            const blob = await removeBackground(req.file.path);
            const arrayBuffer = await blob.arrayBuffer();
            const transparentBuffer = Buffer.from(arrayBuffer);

            // Step 2: Create new background
            const image = sharp(transparentBuffer);
            const metadata = await image.metadata();

            let background;

            if (backgroundType === 'color') {
                // Parse hex color to RGB
                const hex = bgColor.replace('#', '');
                const r = parseInt(hex.substr(0, 2), 16);
                const g = parseInt(hex.substr(2, 2), 16);
                const b = parseInt(hex.substr(4, 2), 16);

                background = sharp({
                    create: {
                        width: metadata.width,
                        height: metadata.height,
                        channels: 4,
                        background: { r, g, b, alpha: 1 }
                    }
                });
            }

            // Step 3: Composite foreground over new background
            const buffer = await background
                .composite([{ input: transparentBuffer }])
                .jpeg() // Use JPEG for the final result (solid background)
                .toBuffer();

            // Clean up
            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error('Background change error:', error);
            res.status(500).json({ error: 'Failed to change background. Please ensure image has a clear subject.' });
        }
    }

    // AI Photo Fix (One-Click Enhancement)
    async oneClickFix(req, res) {
        try {
            const image = sharp(req.file.path);

            const buffer = await image
                .normalize() // Auto levels
                .sharpen() // Sharpen slightly
                .modulate({
                    brightness: 1.1, // Slightly brighter
                    saturation: 1.1  // Slightly more vibrant
                })
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to fix photo' });
        }
    }

    // AI Headshot Generator
    async generateHeadshot(req, res) {
        try {
            const image = sharp(req.file.path);
            const metadata = await image.metadata();

            // Professional LinkedIn headshot: 400x400, centered, enhanced
            const buffer = await image
                .resize(400, 400, {
                    fit: 'cover',
                    position: 'centre'
                })
                .normalize()
                .sharpen()
                .modulate({
                    brightness: 1.05,
                    saturation: 1.05
                })
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate headshot' });
        }
    }

    // AI Unblur Image (Basic Sharpening)
    async unblurImage(req, res) {
        try {
            const { intensity = 2 } = req.body;
            const image = sharp(req.file.path);

            const buffer = await image
                .sharpen({
                    sigma: parseFloat(intensity),
                    m1: 0.5,
                    m2: 0.5
                })
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to unblur image' });
        }
    }

    // AI Brighten Dark Photos
    async brightenPhoto(req, res) {
        try {
            const { amount = 1.3 } = req.body;
            const image = sharp(req.file.path);

            const buffer = await image
                .modulate({
                    brightness: parseFloat(amount)
                })
                .normalize()
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to brighten photo' });
        }
    }

    // Photo Restoration (Basic)
    async restorePhoto(req, res) {
        try {
            const image = sharp(req.file.path);

            const buffer = await image
                .normalize()
                .sharpen()
                .modulate({
                    brightness: 1.1,
                    saturation: 1.1
                })
                .median(3) // Noise reduction
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to restore photo' });
        }
    }
}

module.exports = new AIController();
