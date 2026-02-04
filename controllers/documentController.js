const sharp = require('sharp');
const fs = require('fs').promises;

class DocumentController {
    // Exam Form Photo Validator
    async validateExamPhoto(req, res) {
        try {
            const { examType = 'upsc' } = req.body;
            const image = sharp(req.file.path);
            const metadata = await image.metadata();

            // Validation rules for different exams
            const rules = {
                upsc: { width: 413, height: 531, maxKB: 40, minKB: 10, dpi: 300, bgColor: 'white' },
                ssc: { width: 142, height: 142, maxKB: 20, minKB: 4, dpi: 200, bgColor: 'white' },
                banking: { width: 200, height: 230, maxKB: 50, minKB: 20, dpi: 200, bgColor: 'white' },
                railway: { width: 350, height: 350, maxKB: 100, minKB: 20, dpi: 300, bgColor: 'white' }
            };

            const rule = rules[examType] || rules.upsc;
            const fileSize = (await fs.stat(req.file.path)).size;
            const fileSizeKB = fileSize / 1024;

            const validation = {
                isValid: true,
                errors: [],
                warnings: [],
                details: {
                    currentWidth: metadata.width,
                    currentHeight: metadata.height,
                    currentSize: fileSizeKB.toFixed(2) + ' KB',
                    currentDPI: metadata.density || 'Unknown',
                    requiredWidth: rule.width,
                    requiredHeight: rule.height,
                    requiredSize: `${rule.minKB}-${rule.maxKB} KB`,
                    requiredDPI: rule.dpi
                }
            };

            // Check dimensions
            if (metadata.width !== rule.width || metadata.height !== rule.height) {
                validation.isValid = false;
                validation.errors.push(`Dimension mismatch: Required ${rule.width}×${rule.height} px`);
            }

            // Check file size
            if (fileSizeKB < rule.minKB) {
                validation.isValid = false;
                validation.errors.push(`File too small: Min ${rule.minKB} KB required`);
            }
            if (fileSizeKB > rule.maxKB) {
                validation.isValid = false;
                validation.errors.push(`File too large: Max ${rule.maxKB} KB allowed`);
            }

            // Check DPI
            if (metadata.density && metadata.density < rule.dpi) {
                validation.warnings.push(`Low DPI: ${rule.dpi} DPI recommended`);
            }

            await fs.unlink(req.file.path);

            res.json(validation);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to validate photo' });
        }
    }

    // Government Form Auto-Fixer
    async govFormFix(req, res) {
        try {
            const { formType = 'aadhaar' } = req.body;
            const image = sharp(req.file.path);

            const specs = {
                aadhaar: { width: 200, height: 200, quality: 85, dpi: 200 },
                pan: { width: 200, height: 230, quality: 90, dpi: 200 },
                passport: { width: 413, height: 531, quality: 90, dpi: 300 },
                upsc: { width: 413, height: 531, quality: 85, dpi: 300 },
                stamp: { width: 400, height: 600, quality: 90, dpi: 300 }
            };

            const spec = specs[formType] || specs.passport;

            // Auto-fix: resize, enhance, compress to spec
            let buffer = await image
                .resize(spec.width, spec.height, { fit: 'cover', position: 'centre' })
                .normalize()
                .jpeg({ quality: spec.quality })
                .withMetadata({ density: spec.dpi })
                .toBuffer();

            // Ensure file size is within limits
            let quality = spec.quality;
            while (buffer.length > 100 * 1024 && quality > 50) {
                quality -= 5;
                buffer = await sharp(req.file.path)
                    .resize(spec.width, spec.height, { fit: 'cover', position: 'centre' })
                    .jpeg({ quality })
                    .withMetadata({ density: spec.dpi })
                    .toBuffer();
            }

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to fix photo' });
        }
    }

    // Aadhaar/PAN/Passport Complete Toolkit
    async documentToolkit(req, res) {
        try {
            const { docType = 'aadhaar', includeSignature = false } = req.body;
            const photoFile = req.files.find(f => f.fieldname === 'photo');
            const signFile = req.files.find(f => f.fieldname === 'signature');

            if (!photoFile) {
                return res.status(400).json({ error: 'Photo is required' });
            }

            const specs = {
                aadhaar: {
                    photo: { w: 200, h: 200 },
                    sign: { w: 300, h: 100 }
                },
                pan: {
                    photo: { w: 200, h: 230 },
                    sign: { w: 300, h: 100 }
                },
                passport: {
                    photo: { w: 413, h: 531 },
                    sign: { w: 709, h: 236 }
                }
            };

            const spec = specs[docType] || specs.aadhaar;
            const processedFiles = [];

            // Process photo
            const photoBuffer = await sharp(photoFile.path)
                .resize(spec.photo.w, spec.photo.h, { fit: 'cover' })
                .jpeg({ quality: 90 })
                .toBuffer();

            const photoPath = photoFile.path.replace(/\.[^.]+$/, '-processed.jpg');
            await fs.writeFile(photoPath, photoBuffer);
            processedFiles.push({ path: photoPath, name: `${docType}-photo.jpg` });
            await fs.unlink(photoFile.path);

            // Process signature if provided
            if (includeSignature === 'true' && signFile) {
                const signBuffer = await sharp(signFile.path)
                    .resize(spec.sign.w, spec.sign.h, {
                        fit: 'contain',
                        background: { r: 255, g: 255, b: 255 }
                    })
                    .jpeg({ quality: 90 })
                    .toBuffer();

                const signPath = signFile.path.replace(/\.[^.]+$/, '-processed.jpg');
                await fs.writeFile(signPath, signBuffer);
                processedFiles.push({ path: signPath, name: `${docType}-signature.jpg` });
                await fs.unlink(signFile.path);
            }

            if (processedFiles.length === 1) {
                // Return single file
                res.set('Content-Type', 'image/jpeg');
                res.download(processedFiles[0].path, processedFiles[0].name, async () => {
                    await fs.unlink(processedFiles[0].path);
                });
            } else {
                // Return ZIP
                const archiver = require('archiver');
                const path = require('path');
                const zipPath = path.join('uploads', `toolkit-${Date.now()}.zip`);

                const output = require('fs').createWriteStream(zipPath);
                const archive = archiver('zip', { zlib: { level: 9 } });

                output.on('close', async () => {
                    res.download(zipPath, 'document-toolkit.zip', async () => {
                        await fs.unlink(zipPath);
                        for (const file of processedFiles) {
                            await fs.unlink(file.path);
                        }
                    });
                });

                archive.pipe(output);
                for (const file of processedFiles) {
                    archive.file(file.path, { name: file.name });
                }
                archive.finalize();
            }

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to process documents' });
        }
    }

    // Stamp Size Photo Generator
    async stampSizePhoto(req, res) {
        try {
            const image = sharp(req.file.path);

            // Stamp size: 2 inch × 3 inch at 300 DPI
            const width = Math.round(2 * 300);
            const height = Math.round(3 * 300);

            const buffer = await image
                .resize(width, height, { fit: 'cover', position: 'centre' })
                .normalize()
                .withMetadata({ density: 300 })
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create stamp size photo' });
        }
    }
}

module.exports = new DocumentController();
