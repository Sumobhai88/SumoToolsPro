const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

class ImageController {
    // Resize by pixel
    async resizeByPixel(req, res) {
        try {
            const { width, height, maintainAspect } = req.body;
            const image = sharp(req.file.path);
            
            const options = {
                width: width ? parseInt(width) : null,
                height: height ? parseInt(height) : null,
                fit: maintainAspect === 'true' ? 'inside' : 'fill'
            };

            const buffer = await image.resize(options).toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize image' });
        }
    }

    // Resize by cm
    async resizeByCm(req, res) {
        try {
            const { widthCm, heightCm, dpi = 300 } = req.body;
            const image = sharp(req.file.path);
            
            // Convert cm to pixels (1 inch = 2.54 cm)
            const width = widthCm ? Math.round((parseFloat(widthCm) / 2.54) * parseInt(dpi)) : null;
            const height = heightCm ? Math.round((parseFloat(heightCm) / 2.54) * parseInt(dpi)) : null;

            const buffer = await image
                .resize({ width, height, fit: 'fill' })
                .withMetadata({ density: parseInt(dpi) })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize image' });
        }
    }

    // Resize by mm
    async resizeByMm(req, res) {
        try {
            const { widthMm, heightMm, dpi = 300 } = req.body;
            const image = sharp(req.file.path);
            
            // Convert mm to pixels (1 inch = 25.4 mm)
            const width = widthMm ? Math.round((parseFloat(widthMm) / 25.4) * parseInt(dpi)) : null;
            const height = heightMm ? Math.round((parseFloat(heightMm) / 25.4) * parseInt(dpi)) : null;

            const buffer = await image
                .resize({ width, height, fit: 'fill' })
                .withMetadata({ density: parseInt(dpi) })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize image' });
        }
    }

    // Resize by inch
    async resizeByInch(req, res) {
        try {
            const { widthInch, heightInch, dpi = 300 } = req.body;
            const image = sharp(req.file.path);
            
            const width = widthInch ? Math.round(parseFloat(widthInch) * parseInt(dpi)) : null;
            const height = heightInch ? Math.round(parseFloat(heightInch) * parseInt(dpi)) : null;

            const buffer = await image
                .resize({ width, height, fit: 'fill' })
                .withMetadata({ density: parseInt(dpi) })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize image' });
        }
    }

    // Compress image
    async compressImage(req, res) {
        try {
            const { quality = 80 } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = await image
                .jpeg({ quality: parseInt(quality), mozjpeg: true })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to compress image' });
        }
    }

    // Compress to target size
    async compressToTargetSize(req, res) {
        try {
            const { targetSize } = req.body;
            const targetBytes = parseInt(targetSize) * 1024;
            const image = sharp(req.file.path);
            
            let quality = 90;
            let buffer;
            
            // Iteratively reduce quality until target size is met
            while (quality > 10) {
                buffer = await image.jpeg({ quality, mozjpeg: true }).toBuffer();
                
                if (buffer.length <= targetBytes) {
                    break;
                }
                
                quality -= 5;
            }
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to compress image' });
        }
    }

    // Convert format
    async convertFormat(req, res) {
        try {
            const { format = 'jpeg' } = req.body;
            const image = sharp(req.file.path);
            
            let buffer;
            let contentType;
            
            switch(format.toLowerCase()) {
                case 'png':
                    buffer = await image.png().toBuffer();
                    contentType = 'image/png';
                    break;
                case 'webp':
                    buffer = await image.webp().toBuffer();
                    contentType = 'image/webp';
                    break;
                default:
                    buffer = await image.jpeg().toBuffer();
                    contentType = 'image/jpeg';
            }
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', contentType);
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert image' });
        }
    }

    // Remove background (simplified - use AI service for production)
    async removeBackground(req, res) {
        try {
            const image = sharp(req.file.path);
            
            // This is a placeholder - use proper background removal service
            const buffer = await image.png().toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/png');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to remove background' });
        }
    }

    // Blur image
    async blurImage(req, res) {
        try {
            const { blurAmount = 10 } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = await image
                .blur(parseFloat(blurAmount) / 2)
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to blur image' });
        }
    }

    // Grayscale
    async grayscaleImage(req, res) {
        try {
            const image = sharp(req.file.path);
            
            const buffer = await image
                .grayscale()
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert to grayscale' });
        }
    }

    // Pixelate
    async pixelateImage(req, res) {
        try {
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            const pixelSize = 20;
            const smallWidth = Math.ceil(metadata.width / pixelSize);
            const smallHeight = Math.ceil(metadata.height / pixelSize);
            
            const buffer = await image
                .resize(smallWidth, smallHeight, { kernel: 'nearest' })
                .resize(metadata.width, metadata.height, { kernel: 'nearest' })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to pixelate image' });
        }
    }

    // Rotate
    async rotateImage(req, res) {
        try {
            const { angle = 90 } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = await image
                .rotate(parseInt(angle))
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to rotate image' });
        }
    }

    // Flip
    async flipImage(req, res) {
        try {
            const { direction = 'horizontal' } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = direction === 'horizontal' 
                ? await image.flop().toBuffer()
                : await image.flip().toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to flip image' });
        }
    }

    // Crop
    async cropImage(req, res) {
        try {
            const { left, top, width, height } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = await image
                .extract({
                    left: parseInt(left) || 0,
                    top: parseInt(top) || 0,
                    width: parseInt(width),
                    height: parseInt(height)
                })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to crop image' });
        }
    }

    // Crop circle
    async cropCircle(req, res) {
        try {
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            const size = Math.min(metadata.width, metadata.height);
            const circleSvg = `
                <svg width="${size}" height="${size}">
                    <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="white"/>
                </svg>
            `;
            
            const buffer = await image
                .resize(size, size, { fit: 'cover' })
                .composite([{
                    input: Buffer.from(circleSvg),
                    blend: 'dest-in'
                }])
                .png()
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/png');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to crop circle' });
        }
    }

    // Add watermark
    async addWatermark(req, res) {
        try {
            const { text = 'Watermark' } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            const svgText = `
                <svg width="${metadata.width}" height="${metadata.height}">
                    <text x="50%" y="50%" text-anchor="middle" 
                          font-size="48" fill="rgba(255,255,255,0.5)" 
                          font-family="Arial">${text}</text>
                </svg>
            `;
            
            const buffer = await image
                .composite([{
                    input: Buffer.from(svgText),
                    gravity: 'center'
                }])
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to add watermark' });
        }
    }

    // Add text
    async addText(req, res) {
        try {
            const { text = 'Text', fontSize = 32, textColor = '#ffffff' } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            const svgText = `
                <svg width="${metadata.width}" height="${metadata.height}">
                    <text x="20" y="${fontSize}" 
                          font-size="${fontSize}" fill="${textColor}" 
                          font-family="Arial">${text}</text>
                </svg>
            `;
            
            const buffer = await image
                .composite([{
                    input: Buffer.from(svgText),
                    top: 0,
                    left: 0
                }])
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to add text' });
        }
    }

    // Convert DPI
    async convertDPI(req, res) {
        try {
            const { dpi = 300 } = req.body;
            const image = sharp(req.file.path);
            
            const buffer = await image
                .withMetadata({ density: parseInt(dpi) })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert DPI' });
        }
    }

    // Check DPI
    async checkDPI(req, res) {
        try {
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            await fs.unlink(req.file.path);
            
            res.json({
                density: metadata.density || 72,
                width: metadata.width,
                height: metadata.height,
                format: metadata.format
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to check DPI' });
        }
    }

    // Passport photo
    async passportPhoto(req, res) {
        try {
            const image = sharp(req.file.path);
            
            // Standard passport size: 35mm x 45mm at 300 DPI
            const width = Math.round((35 / 25.4) * 300);
            const height = Math.round((45 / 25.4) * 300);
            
            const buffer = await image
                .resize(width, height, { fit: 'cover' })
                .withMetadata({ density: 300 })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create passport photo' });
        }
    }

    // Resize signature
    async resizeSignature(req, res) {
        try {
            const image = sharp(req.file.path);
            
            // Standard signature size: 6cm x 2cm at 300 DPI
            const width = Math.round((60 / 25.4) * 300);
            const height = Math.round((20 / 25.4) * 300);
            
            const buffer = await image
                .resize(width, height, { fit: 'contain', background: { r: 255, g: 255, b: 255 } })
                .withMetadata({ density: 300 })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize signature' });
        }
    }

    // Merge photos
    async mergePhotos(req, res) {
        try {
            if (!req.files || req.files.length < 2) {
                return res.status(400).json({ error: 'Please upload at least 2 images' });
            }

            const { direction = 'horizontal' } = req.body;
            const images = [];
            
            for (const file of req.files) {
                const metadata = await sharp(file.path).metadata();
                images.push({ path: file.path, ...metadata });
            }

            let composite;
            if (direction === 'horizontal') {
                const totalWidth = images.reduce((sum, img) => sum + img.width, 0);
                const maxHeight = Math.max(...images.map(img => img.height));
                
                composite = sharp({
                    create: {
                        width: totalWidth,
                        height: maxHeight,
                        channels: 4,
                        background: { r: 255, g: 255, b: 255, alpha: 1 }
                    }
                });

                let left = 0;
                const compositeImages = [];
                
                for (const img of images) {
                    compositeImages.push({
                        input: img.path,
                        left: left,
                        top: 0
                    });
                    left += img.width;
                }
                
                composite = composite.composite(compositeImages);
            }

            const buffer = await composite.jpeg().toBuffer();
            
            // Clean up
            for (const file of req.files) {
                await fs.unlink(file.path);
            }
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to merge photos' });
        }
    }
}

module.exports = new ImageController();
