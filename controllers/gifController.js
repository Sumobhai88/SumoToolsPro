class GIFController {
    async createGif(req, res) {
        try {
            // GIF creation from multiple images is complex without external libraries
            // like gifencoder (which requires canvas and failed to build)
            // For now we return a useful error or alternative
            res.status(501).json({
                error: 'GIF creation not available in this environment',
                message: 'Requires binary dependencies that could not be installed.'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create GIF' });
        }
    }

    async compressGif(req, res) {
        try {
            const sharp = require('sharp');
            const fs = require('fs').promises;

            // Re-encode GIF with sharp (optimizes colors/structure)
            const buffer = await sharp(req.file.path, { animated: true })
                .gif({ colors: 64 }) // Reduce colors to compress
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/gif');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to compress GIF' });
        }
    }

    async addTextToGif(req, res) {
        try {
            const sharp = require('sharp');
            const fs = require('fs').promises;
            const { text = 'Text', fontSize = 32, color = 'white' } = req.body;

            // Read animated GIF
            const image = sharp(req.file.path, { animated: true });
            const metadata = await image.metadata();

            // GIF in sharp is read as one tall image ("toilet roll") if animated is true?
            // Wait, standard sharp(path) reads first frame. sharp(path, { animated: true }) reads all frames stacked vertically.

            const pageHeight = metadata.pageHeight || metadata.height;
            const totalHeight = metadata.height; // This assumes standard height if not toilet roll, but animated:true makes it toilet roll?
            // Actually metadata.height will be total height of all frames combined if animated:true is used.
            // pages contains number of frames.

            const pages = metadata.pages || 1;

            // Create text overlay for ONE frame
            const svgText = `
                <svg width="${metadata.width}" height="${pageHeight}">
                    <text x="50%" y="90%" text-anchor="middle" 
                          font-size="${fontSize}" fill="${color}" stroke="black" stroke-width="2"
                          font-family="Arial">${text}</text>
                </svg>
            `;
            const textBuffer = Buffer.from(svgText);

            // We need to composite this text onto EVERY frame.
            // Since the image is a vertical strip, we can create a vertical strip of text overlays?
            // Or just composite one text overlay at y=0, y=pageHeight, etc.

            const composites = [];
            for (let i = 0; i < pages; i++) {
                composites.push({
                    input: textBuffer,
                    top: i * pageHeight,
                    left: 0
                });
            }

            const buffer = await image
                .composite(composites)
                .gif()
                .toBuffer();

            await fs.unlink(req.file.path);

            res.set('Content-Type', 'image/gif');
            res.send(buffer);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to add text to GIF' });
        }
    }
}

module.exports = new GIFController();
