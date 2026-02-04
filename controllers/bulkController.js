const sharp = require('sharp');
const fs = require('fs').promises;
const archiver = require('archiver');
const path = require('path');

class BulkController {
    // Bulk Compress Images
    async bulkCompress(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }

            const { quality = 80 } = req.body;
            const processedFiles = [];

            // Process all images
            for (const file of req.files) {
                try {
                    const buffer = await sharp(file.path)
                        .jpeg({ quality: parseInt(quality), mozjpeg: true })
                        .toBuffer();
                    
                    const outputPath = file.path.replace(/\.[^.]+$/, '-compressed.jpg');
                    await fs.writeFile(outputPath, buffer);
                    processedFiles.push(outputPath);
                    
                    await fs.unlink(file.path);
                } catch (err) {
                    console.error(`Failed to process ${file.originalname}:`, err);
                }
            }

            // Create ZIP
            const zipPath = path.join('uploads', `compressed-${Date.now()}.zip`);
            await this.createZip(processedFiles, zipPath);

            // Clean up processed files
            for (const file of processedFiles) {
                await fs.unlink(file);
            }

            // Send ZIP
            res.download(zipPath, 'compressed-images.zip', async (err) => {
                if (err) console.error(err);
                await fs.unlink(zipPath);
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to compress images' });
        }
    }

    // Bulk Resize Images
    async bulkResize(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }

            const { width, height, maintainAspect = true } = req.body;
            const processedFiles = [];

            for (const file of req.files) {
                try {
                    const buffer = await sharp(file.path)
                        .resize({
                            width: width ? parseInt(width) : null,
                            height: height ? parseInt(height) : null,
                            fit: maintainAspect === 'true' ? 'inside' : 'fill'
                        })
                        .toBuffer();
                    
                    const outputPath = file.path.replace(/\.[^.]+$/, '-resized.jpg');
                    await fs.writeFile(outputPath, buffer);
                    processedFiles.push(outputPath);
                    
                    await fs.unlink(file.path);
                } catch (err) {
                    console.error(`Failed to process ${file.originalname}:`, err);
                }
            }

            const zipPath = path.join('uploads', `resized-${Date.now()}.zip`);
            await this.createZip(processedFiles, zipPath);

            for (const file of processedFiles) {
                await fs.unlink(file);
            }

            res.download(zipPath, 'resized-images.zip', async (err) => {
                if (err) console.error(err);
                await fs.unlink(zipPath);
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to resize images' });
        }
    }

    // Bulk Rename Images
    async bulkRename(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }

            const { prefix = 'image', startNumber = 1 } = req.body;
            const processedFiles = [];
            let counter = parseInt(startNumber);

            for (const file of req.files) {
                const ext = path.extname(file.originalname);
                const newName = `${prefix}-${counter}${ext}`;
                const outputPath = path.join(path.dirname(file.path), newName);
                
                await fs.rename(file.path, outputPath);
                processedFiles.push(outputPath);
                counter++;
            }

            const zipPath = path.join('uploads', `renamed-${Date.now()}.zip`);
            await this.createZip(processedFiles, zipPath);

            for (const file of processedFiles) {
                await fs.unlink(file);
            }

            res.download(zipPath, 'renamed-images.zip', async (err) => {
                if (err) console.error(err);
                await fs.unlink(zipPath);
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to rename images' });
        }
    }

    // Bulk Format Converter
    async bulkConvert(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }

            const { format = 'jpeg' } = req.body;
            const processedFiles = [];

            for (const file of req.files) {
                try {
                    let buffer;
                    const outputExt = format === 'jpeg' ? 'jpg' : format;
                    
                    switch(format.toLowerCase()) {
                        case 'png':
                            buffer = await sharp(file.path).png().toBuffer();
                            break;
                        case 'webp':
                            buffer = await sharp(file.path).webp().toBuffer();
                            break;
                        default:
                            buffer = await sharp(file.path).jpeg().toBuffer();
                    }
                    
                    const outputPath = file.path.replace(/\.[^.]+$/, `.${outputExt}`);
                    await fs.writeFile(outputPath, buffer);
                    processedFiles.push(outputPath);
                    
                    await fs.unlink(file.path);
                } catch (err) {
                    console.error(`Failed to process ${file.originalname}:`, err);
                }
            }

            const zipPath = path.join('uploads', `converted-${Date.now()}.zip`);
            await this.createZip(processedFiles, zipPath);

            for (const file of processedFiles) {
                await fs.unlink(file);
            }

            res.download(zipPath, `converted-${format}.zip`, async (err) => {
                if (err) console.error(err);
                await fs.unlink(zipPath);
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert images' });
        }
    }

    // Helper: Create ZIP file
    async createZip(files, outputPath) {
        return new Promise((resolve, reject) => {
            const output = require('fs').createWriteStream(outputPath);
            const archive = archiver('zip', { zlib: { level: 9 } });

            output.on('close', resolve);
            archive.on('error', reject);

            archive.pipe(output);

            files.forEach((file, index) => {
                const fileName = path.basename(file);
                archive.file(file, { name: fileName });
            });

            archive.finalize();
        });
    }
}

module.exports = new BulkController();
