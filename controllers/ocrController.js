const Tesseract = require('tesseract.js');
const fs = require('fs').promises;

class OCRController {
    async extractText(req, res) {
        try {
            const { lang = 'eng' } = req.body;
            
            const result = await Tesseract.recognize(
                req.file.path,
                lang,
                {
                    logger: info => console.log(info)
                }
            );

            await fs.unlink(req.file.path);

            res.json({
                text: result.data.text,
                confidence: result.data.confidence
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to extract text' });
        }
    }
}

module.exports = new OCRController();
