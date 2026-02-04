const sharp = require('sharp');
const fs = require('fs').promises;

class SEOController {
    // Image SEO Optimizer
    async seoOptimize(req, res) {
        try {
            const { altText = '', optimizeSize = true } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            
            // Optimize for web: max 1920px width, webp format, optimized quality
            const maxWidth = 1920;
            let processedImage = image;
            
            if (metadata.width > maxWidth) {
                processedImage = processedImage.resize(maxWidth, null, { 
                    fit: 'inside',
                    withoutEnlargement: true 
                });
            }
            
            // Convert to WebP for better compression
            const buffer = await processedImage
                .webp({ quality: 85, effort: 6 })
                .toBuffer();
            
            const originalSize = (await fs.stat(req.file.path)).size;
            const newSize = buffer.length;
            const savings = ((1 - newSize / originalSize) * 100).toFixed(1);
            
            await fs.unlink(req.file.path);
            
            // Return both the image and SEO data
            res.json({
                success: true,
                seoData: {
                    suggestedAltText: altText || 'Add descriptive alt text here',
                    suggestedFilename: 'descriptive-keyword-filename.webp',
                    originalSize: (originalSize / 1024).toFixed(2) + ' KB',
                    optimizedSize: (newSize / 1024).toFixed(2) + ' KB',
                    savings: savings + '%',
                    format: 'WebP',
                    dimensions: `${metadata.width}×${metadata.height}`,
                    recommendations: [
                        'Use descriptive, keyword-rich filename',
                        'Add relevant alt text for accessibility',
                        'Image size optimized for web',
                        'WebP format for better compression'
                    ]
                },
                imageData: buffer.toString('base64')
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to optimize for SEO' });
        }
    }

    // Web Image Analyzer
    async analyzeWebImage(req, res) {
        try {
            const image = sharp(req.file.path);
            const metadata = await image.metadata();
            const fileStats = await fs.stat(req.file.path);
            const fileSizeKB = fileStats.size / 1024;
            
            const analysis = {
                currentState: {
                    format: metadata.format,
                    width: metadata.width,
                    height: metadata.height,
                    size: fileSizeKB.toFixed(2) + ' KB',
                    density: metadata.density || 'Unknown',
                    hasAlpha: metadata.hasAlpha,
                    colorSpace: metadata.space
                },
                issues: [],
                recommendations: [],
                score: 100
            };
            
            // Check file size
            if (fileSizeKB > 500) {
                analysis.issues.push('Image too large (>500 KB)');
                analysis.recommendations.push('Compress to under 200 KB');
                analysis.score -= 30;
            } else if (fileSizeKB > 200) {
                analysis.issues.push('Image could be smaller');
                analysis.recommendations.push('Compress to under 100 KB');
                analysis.score -= 15;
            }
            
            // Check dimensions
            if (metadata.width > 2000 || metadata.height > 2000) {
                analysis.issues.push('Dimensions too large for web');
                analysis.recommendations.push('Resize to max 1920px width');
                analysis.score -= 20;
            }
            
            // Check format
            if (metadata.format !== 'webp') {
                analysis.recommendations.push('Convert to WebP for better compression');
                analysis.score -= 10;
            }
            
            // Check aspect ratio for common use cases
            const aspectRatio = (metadata.width / metadata.height).toFixed(2);
            analysis.currentState.aspectRatio = aspectRatio;
            
            if (analysis.score > 80) {
                analysis.rating = 'Excellent';
            } else if (analysis.score > 60) {
                analysis.rating = 'Good';
            } else if (analysis.score > 40) {
                analysis.rating = 'Fair';
            } else {
                analysis.rating = 'Needs Improvement';
            }
            
            await fs.unlink(req.file.path);
            
            res.json(analysis);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to analyze image' });
        }
    }

    // Auto Generate Alt Text (Basic - extend with AI)
    async generateAltText(req, res) {
        try {
            const filename = req.file.originalname;
            
            // Basic alt text generation from filename
            const altText = filename
                .replace(/\.[^.]+$/, '') // Remove extension
                .replace(/[-_]/g, ' ') // Replace dashes/underscores with spaces
                .replace(/\b\w/g, l => l.toUpperCase()); // Capitalize words
            
            await fs.unlink(req.file.path);
            
            res.json({
                suggestedAlt: altText,
                tips: [
                    'Be descriptive and specific',
                    'Include relevant keywords',
                    'Keep it under 125 characters',
                    'Don\'t start with "image of" or "picture of"',
                    'Describe what\'s important in the image'
                ]
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to generate alt text' });
        }
    }
}

module.exports = new SEOController();
