const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.use('/api/image', require('./routes/imageRoutes'));
app.use('/api/pdf', require('./routes/pdfRoutes'));
app.use('/api/ocr', require('./routes/ocrRoutes'));
app.use('/api/gif', require('./routes/gifRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/bulk', require('./routes/bulkRoutes'));
app.use('/api/document', require('./routes/documentRoutes'));
app.use('/api/social', require('./routes/socialRoutes'));
app.use('/api/seo', require('./routes/seoRoutes'));
app.use('/api/security', require('./routes/securityRoutes'));

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
