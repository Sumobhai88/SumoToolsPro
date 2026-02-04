const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');
const fs = require('fs').promises;

class PDFController {
    // Convert images to PDF
    async imageToPdf(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ error: 'Please upload at least one image' });
            }

            const pdfDoc = await PDFDocument.create();

            for (const file of req.files) {
                const imageBuffer = await fs.readFile(file.path);
                let image;

                // Determine image type and embed
                if (file.mimetype === 'image/png') {
                    image = await pdfDoc.embedPng(imageBuffer);
                } else {
                    // Convert to JPEG if needed
                    const jpegBuffer = await sharp(imageBuffer).jpeg().toBuffer();
                    image = await pdfDoc.embedJpg(jpegBuffer);
                }

                const page = pdfDoc.addPage([image.width, image.height]);
                page.drawImage(image, {
                    x: 0,
                    y: 0,
                    width: image.width,
                    height: image.height
                });
            }

            const pdfBytes = await pdfDoc.save();

            // Clean up uploaded files
            for (const file of req.files) {
                await fs.unlink(file.path);
            }

            res.set('Content-Type', 'application/pdf');
            res.set('Content-Disposition', 'attachment; filename=converted.pdf');
            res.send(Buffer.from(pdfBytes));
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert to PDF' });
        }
    }

    // Convert PDF to JPG (first page)
    async pdfToJpg(req, res) {
        try {
            const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
            const { createCanvas } = require("canvas");

            // Limit worker to avoid issues?
            // In Node environment we don't strictly need worker loaded from URL

            const data = await fs.readFile(req.file.path);
            const loadingTask = pdfjsLib.getDocument({
                data: new Uint8Array(data),
                fontExtraProperties: true
            });

            const pdfDocument = await loadingTask.promise;
            const page = await pdfDocument.getPage(1);

            // Render at high scale for quality
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = createCanvas(viewport.width, viewport.height);
            const context = canvas.getContext('2d');

            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };

            await page.render(renderContext).promise;

            const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/jpeg');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to convert PDF to JPG' });
        }
    }

    // Compress PDF
    async compressPdf(req, res) {
        try {
            const pdfBuffer = await fs.readFile(req.file.path);
            const pdfDoc = await PDFDocument.load(pdfBuffer);

            // Save with compression
            const compressedPdfBytes = await pdfDoc.save({
                useObjectStreams: false
            });

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'application/pdf');
            res.set('Content-Disposition', 'attachment; filename=compressed.pdf');
            res.send(Buffer.from(compressedPdfBytes));
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to compress PDF' });
        }
    }
}

module.exports = new PDFController();
