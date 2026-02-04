const sharp = require('sharp');
const fs = require('fs').promises;

class SocialMediaController {
    // Meme Generator
    async generateMeme(req, res) {
        try {
            const { topText = '', bottomText = '', fontSize = 48 } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            const padding = 20;
            const svgTop = topText ? `
                <text x="50%" y="${padding + parseInt(fontSize)}" 
                      text-anchor="middle" 
                      font-size="${fontSize}" 
                      font-weight="900"
                      font-family="Impact, Arial Black"
                      fill="white" 
                      stroke="black" 
                      stroke-width="3">${topText.toUpperCase()}</text>
            ` : '';
            
            const svgBottom = bottomText ? `
                <text x="50%" y="${metadata.height - padding}" 
                      text-anchor="middle" 
                      font-size="${fontSize}" 
                      font-weight="900"
                      font-family="Impact, Arial Black"
                      fill="white" 
                      stroke="black" 
                      stroke-width="3">${bottomText.toUpperCase()}</text>
            ` : '';
            
            const svg = `
                <svg width="${metadata.width}" height="${metadata.height}">
                    ${svgTop}
                    ${svgBottom}
                </svg>
            `;
            
            const buffer = await image
                .composite([{
                    input: Buffer.from(svg),
                    gravity: 'northwest'
                }])
                .jpeg({ quality: 95 })
                .toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate meme' });
        }
    }

    // YouTube Thumbnail Generator
    async youtubeThumbnail(req, res) {
        try {
            const { title = '', style = 'bold' } = req.body;
            const image = sharp(req.file.path);
            
            // YouTube thumbnail: 1280×720
            const width = 1280;
            const height = 720;
            
            const svg = title ? `
                <svg width="${width}" height="${height}">
                    <rect width="${width}" height="150" y="${height - 150}" 
                          fill="rgba(0,0,0,0.7)"/>
                    <text x="50%" y="${height - 60}" 
                          text-anchor="middle" 
                          font-size="56" 
                          font-weight="900"
                          font-family="Arial Black"
                          fill="#FFD700">${title}</text>
                </svg>
            ` : '';
            
            let processedImage = image
                .resize(width, height, { fit: 'cover', position: 'centre' })
                .sharpen();
            
            if (title) {
                processedImage = processedImage.composite([{
                    input: Buffer.from(svg),
                    gravity: 'northwest'
                }]);
            }
            
            const buffer = await processedImage.jpeg({ quality: 95 }).toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate thumbnail' });
        }
    }

    // Instagram Carousel Post Generator
    async instagramCarousel(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }
            
            const processedFiles = [];
            
            // Instagram carousel: 1080×1080 (square)
            for (const file of req.files) {
                const buffer = await sharp(file.path)
                    .resize(1080, 1080, { 
                        fit: 'cover', 
                        position: 'centre',
                        background: { r: 255, g: 255, b: 255 }
                    })
                    .jpeg({ quality: 90 })
                    .toBuffer();
                
                const outputPath = file.path.replace(/\.[^.]+$/, '-carousel.jpg');
                await fs.writeFile(outputPath, buffer);
                processedFiles.push(outputPath);
                
                await fs.unlink(file.path);
            }
            
            // Create ZIP of all carousel images
            const archiver = require('archiver');
            const path = require('path');
            const zipPath = path.join('uploads', `carousel-${Date.now()}.zip`);
            
            await new Promise((resolve, reject) => {
                const output = require('fs').createWriteStream(zipPath);
                const archive = archiver('zip', { zlib: { level: 9 } });
                
                output.on('close', resolve);
                archive.on('error', reject);
                
                archive.pipe(output);
                processedFiles.forEach((file, index) => {
                    archive.file(file, { name: `slide-${index + 1}.jpg` });
                });
                archive.finalize();
            });
            
            // Clean up
            for (const file of processedFiles) {
                await fs.unlink(file);
            }
            
            res.download(zipPath, 'instagram-carousel.zip', async (err) => {
                if (err) console.error(err);
                await fs.unlink(zipPath);
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate carousel' });
        }
    }

    // Reels/Shorts Cover Maker
    async reelsCover(req, res) {
        try {
            const { title = '' } = req.body;
            const image = sharp(req.file.path);
            
            // Reels/Shorts: 1080×1920 (9:16)
            const width = 1080;
            const height = 1920;
            
            const svg = title ? `
                <svg width="${width}" height="${height}">
                    <rect width="${width}" height="300" y="${height/2 - 150}" 
                          fill="rgba(0,0,0,0.6)"/>
                    <text x="50%" y="${height/2 + 30}" 
                          text-anchor="middle" 
                          font-size="72" 
                          font-weight="900"
                          font-family="Arial Black"
                          fill="white">${title}</text>
                </svg>
            ` : '';
            
            let processedImage = image
                .resize(width, height, { fit: 'cover', position: 'centre' })
                .sharpen();
            
            if (title) {
                processedImage = processedImage.composite([{
                    input: Buffer.from(svg),
                    gravity: 'northwest'
                }]);
            }
            
            const buffer = await processedImage.jpeg({ quality: 95 }).toBuffer();
            
            await fs.unlink(req.file.path);
            
            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate reels cover' });
        }
    }

    // OG Image Generator
    async ogImageGenerator(req, res) {
        try {
            const { title = 'Title', subtitle = '', bgColor = '#6366f1' } = req.body;
            
            // OG Image: 1200×630
            const width = 1200;
            const height = 630;
            
            const hex = bgColor.replace('#', '');
            const r = parseInt(hex.substr(0, 2), 16);
            const g = parseInt(hex.substr(2, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            
            const svg = `
                <svg width="${width}" height="${height}">
                    <rect width="${width}" height="${height}" fill="rgb(${r},${g},${b})"/>
                    <text x="50%" y="40%" 
                          text-anchor="middle" 
                          font-size="80" 
                          font-weight="900"
                          font-family="Arial Black"
                          fill="white">${title}</text>
                    <text x="50%" y="60%" 
                          text-anchor="middle" 
                          font-size="40" 
                          font-weight="600"
                          font-family="Arial"
                          fill="rgba(255,255,255,0.8)">${subtitle}</text>
                </svg>
            `;
            
            const buffer = await sharp(Buffer.from(svg))
                .png()
                .toBuffer();
            
            res.set('Content-Type', 'image/png');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate OG image' });
        }
    }
}

module.exports = new SocialMediaController();
