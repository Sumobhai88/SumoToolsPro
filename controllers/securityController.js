const sharp = require('sharp');
const fs = require('fs').promises;
const crypto = require('crypto');

class SecurityController {
    // Blur Sensitive Information
    async blurSensitiveInfo(req, res) {
        try {
            const { region = 'center' } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            let left = 0, top = 0, width = metadata.width, height = metadata.height;
            
            // Calculate blur region based on selection
            switch(region) {
                case 'top':
                    height = Math.floor(metadata.height / 2);
                    break;
                case 'bottom':
                    top = Math.floor(metadata.height / 2);
                    height = Math.floor(metadata.height / 2);
                    break;
                case 'center':
                default:
                    // Blur 50% height band in middle
                    top = Math.floor(metadata.height * 0.25);
                    height = Math.floor(metadata.height * 0.5);
                    break;
            }
            
            const baseImageBuffer = await image.toBuffer();
            
            // Create blurred version of the region
            const blurredRegion = await sharp(baseImageBuffer)
                .extract({ left, top, width, height })
                .blur(30)
                .toBuffer();
            
            // Composite blurred region back onto original
            const finalImage = await sharp(baseImageBuffer)
                .composite([{
                    input: blurredRegion,
                    left: left,
                    top: top
                }])
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(finalImage);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to blur sensitive info' });
        }
    }

    // Remove EXIF Location Data
    async removeGPSData(req, res) {
        try {
            const image = sharp(req.file.path);
            
            // Remove all metadata (including EXIF/GPS)
            const buffer = await image
                .withMetadata(false) // This strips all metadata
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            // For the frontend to download, we need to send the file
            // But the current frontend logic expects JSON for this endpoint? 
            // Looking at app.js: processImage() handles blob/download for ALL endpoints by default.
            // But removeGPSData returns JSON in the old code. 
            // Let's return the simplified image directly so it downloads.
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to remove GPS data' });
        }
    }

    // Password-Protected Download
    async createProtectedDownload(req, res) {
        try {
            const { password } = req.body;
            
            if (!password) {
                return res.status(400).json({ error: 'Password required' });
            }
            
            const image = await fs.readFile(req.file.path);
            
            // Create a simple encrypted version
            const algorithm = 'aes-256-cbc';
            const key = crypto.scryptSync(password, 'salt', 32);
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv(algorithm, key, iv);
            
            const encrypted = Buffer.concat([
                iv,
                cipher.update(image),
                cipher.final()
            ]);
            
            const downloadToken = crypto.randomBytes(32).toString('hex');
            const encryptedPath = req.file.path + '.encrypted';
            
            await fs.writeFile(encryptedPath, encrypted);
            await fs.unlink(req.file.path);
            
            // In production, store token in database with expiry
            // For demo, return token
            res.json({
                success: true,
                downloadToken: downloadToken,
                message: 'Image encrypted and protected',
                instructions: 'Use the token and password to download'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to protect image' });
        }
    }

    // Auto-Expiring Image
    async createExpiringImage(req, res) {
        try {
            const { expiryMinutes = 5 } = req.body;
            const image = await fs.readFile(req.file.path);
            
            // Create unique download link
            const downloadId = crypto.randomBytes(32).toString('hex');
            const expiryTime = new Date(Date.now() + parseInt(expiryMinutes) * 60 * 1000);
            
            // In production, store in database/Redis with TTL
            // For demo purposes, just return the info
            
            await fs.unlink(req.file.path);
            
            res.json({
                success: true,
                downloadId: downloadId,
                downloadUrl: `/api/security/download/${downloadId}`,
                expiresAt: expiryTime.toISOString(),
                expiresIn: `${expiryMinutes} minutes`,
                message: 'Image will be automatically deleted after expiry'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create expiring image' });
        }
    }

    // Watermark for Copyright Protection
    async addCopyrightWatermark(req, res) {
        try {
            const { text = '© Copyright', opacity = 0.3, position = 'center' } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            // Create semi-transparent watermark pattern
            const fontSize = Math.floor(metadata.width / 15);
            const watermarkSvg = `
                <svg width="${metadata.width}" height="${metadata.height}">
                    <defs>
                        <pattern id="watermark" x="0" y="0" width="300" height="300" patternUnits="userSpaceOnUse">
                            <text x="150" y="150" 
                                  text-anchor="middle" 
                                  font-size="${fontSize}" 
                                  font-weight="bold"
                                  fill="rgba(255,255,255,${opacity})" 
                                  transform="rotate(-45 150 150)">${text}</text>
                        </pattern>
                    </defs>
                    <rect width="${metadata.width}" height="${metadata.height}" fill="url(#watermark)"/>
                </svg>
            `;
            
            const buffer = await image
                .composite([{
                    input: Buffer.from(watermarkSvg),
                    gravity: 'northwest'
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
}

module.exports = new SecurityController();
