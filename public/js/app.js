// App functionality
let currentTool = null;
let uploadedFile = null;
let uploadedFiles = []; // For bulk operations

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderTools();
    initEventListeners();
});

// Render tools grid
function renderTools(filter = 'all', searchTerm = '') {
    const grid = document.getElementById('toolsGrid');
    let filteredTools = toolsData;

    // Filter by category
    if (filter !== 'all') {
        filteredTools = toolsData.filter(tool => tool.category === filter);
    }

    // Filter by search
    if (searchTerm) {
        filteredTools = filteredTools.filter(tool =>
            tool.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    grid.innerHTML = filteredTools.map(tool => `
        <div class="tool-card" onclick="openTool(${tool.id})">
            <div class="tool-icon"><i class="${tool.icon}"></i></div>
            <div class="tool-name">${tool.name}</div>
            <div class="tool-category">${getCategoryName(tool.category)}</div>
        </div>
    `).join('');

    // Trigger animation
    document.querySelectorAll('.tool-card').forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        setTimeout(() => {
            el.style.transition = 'all 0.4s ease-out';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 30);
    });
}

function getCategoryName(category) {
    const categories = {
        'popular': '<i class="fa-solid fa-fire"></i> Popular',
        'ai': '<i class="fa-solid fa-brain"></i> AI Tools',
        'bulk': '<i class="fa-solid fa-layer-group"></i> Bulk',
        'editing': '<i class="fa-solid fa-pen-to-square"></i> Editing',
        'effects': '<i class="fa-solid fa-wand-magic-sparkles"></i> Effects',
        'resize': '<i class="fa-solid fa-expand"></i> Resize',
        'compress': '<i class="fa-solid fa-compress"></i> Compress',
        'convert': '<i class="fa-solid fa-rotate"></i> Convert',
        'document': '<i class="fa-solid fa-file-invoice"></i> Documents',
        'social': '<i class="fa-solid fa-share-nodes"></i> Social',
        'seo': '<i class="fa-solid fa-magnifying-glass-chart"></i> SEO',
        'security': '<i class="fa-solid fa-shield-halved"></i> Security',
        'pdf': '<i class="fa-solid fa-file-pdf"></i> PDF'
    };
    return categories[category] || category;
}

// Initialize event listeners
function initEventListeners() {
    // Category tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.category;
            renderTools(category);
        });
    });

    // Search
    const searchInput = document.getElementById('toolSearch');
    searchInput.addEventListener('input', (e) => {
        const activeCategory = document.querySelector('.tab-btn.active').dataset.category;
        renderTools(activeCategory, e.target.value);
    });

    // File upload
    const fileInput = document.getElementById('fileInput');
    const uploadZone = document.getElementById('uploadZone');

    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFiles(files);
        }
    });

    // Mobile menu
    const menuToggle = document.getElementById('menuToggle');
    menuToggle.addEventListener('click', () => {
        const navMenu = document.querySelector('.nav-menu');
        navMenu.classList.toggle('active');
    });
}

// Open tool modal
function openTool(toolId) {
    currentTool = toolsData.find(t => t.id === toolId);
    if (!currentTool) return;

    const modal = document.getElementById('uploadModal');
    const modalTitle = document.getElementById('modalTitle');
    const toolOptions = document.getElementById('toolOptions');

    modalTitle.textContent = currentTool.name;
    modal.classList.add('active');

    // Render tool-specific options
    toolOptions.innerHTML = getToolOptions(currentTool);
}

function closeModal() {
    const modal = document.getElementById('uploadModal');
    modal.classList.remove('active');
    currentTool = null;
    uploadedFile = null;
    uploadedFiles = [];
    currentDownloadUrl = null;
    currentDownloadName = '';

    document.getElementById('toolOptions').innerHTML = ''; // Clear options
    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('resultSection').style.display = 'none';
    document.getElementById('resultPreview').innerHTML = '';

    // Reset buttons
    const processBtn = document.getElementById('processBtn');
    processBtn.style.display = 'block';
    processBtn.disabled = false;
    processBtn.innerHTML = 'Process Image';

    document.getElementById('downloadBtn').style.display = 'none';
}

// Get tool-specific options
function getToolOptions(tool) {
    const options = {
        '/api/image/resize-pixel': `
            <div class="option-group">
                <label>Width (px)</label>
                <input type="number" id="width" placeholder="800">
            </div>
            <div class="option-group">
                <label>Height (px)</label>
                <input type="number" id="height" placeholder="600">
            </div>
            <div class="option-group">
                <label>
                    <input type="checkbox" id="maintainAspect" checked>
                    Maintain aspect ratio
                </label>
            </div>
        `,
        '/api/image/resize-cm': `
            <div class="option-group">
                <label>Width (cm)</label>
                <input type="number" id="widthCm" placeholder="10" step="0.1">
            </div>
            <div class="option-group">
                <label>Height (cm)</label>
                <input type="number" id="heightCm" placeholder="15" step="0.1">
            </div>
            <div class="option-group">
                <label>DPI</label>
                <input type="number" id="dpi" value="300">
            </div>
        `,
        '/api/image/compress': `
            <div class="option-group">
                <label>Quality (1-100)</label>
                <input type="range" id="quality" min="1" max="100" value="80">
                <span id="qualityValue">80</span>
            </div>
        `,
        '/api/image/compress-to-size': `
            <div class="option-group">
                <label>Target Size (KB)</label>
                <input type="number" id="targetSize" placeholder="50">
            </div>
        `,
        '/api/image/rotate': `
            <div class="option-group">
                <label>Rotation Angle</label>
                <select id="angle">
                    <option value="90">90° Clockwise</option>
                    <option value="180">180°</option>
                    <option value="270">270° (90° Counter-clockwise)</option>
                </select>
            </div>
        `,
        '/api/image/blur': `
            <div class="option-group">
                <label>Blur Amount (0-100)</label>
                <input type="range" id="blurAmount" min="0" max="100" value="10">
                <span id="blurValue">10</span>
            </div>
        `,
        '/api/image/convert-format': `
            <div class="option-group">
                <label>Convert To</label>
                <select id="format">
                    <option value="jpeg">JPEG</option>
                    <option value="png">PNG</option>
                    <option value="webp">WebP</option>
                </select>
            </div>
        `,
        '/api/image/add-text': `
            <div class="option-group">
                <label>Text</label>
                <input type="text" id="text" placeholder="Enter text">
            </div>
            <div class="option-group">
                <label>Font Size</label>
                <input type="number" id="fontSize" value="32">
            </div>
            <div class="option-group">
                <label>Color</label>
                <input type="color" id="textColor" value="#ffffff">
            </div>
        `,
        '/api/image/watermark': `
            <div class="option-group">
                <label>Watermark Text</label>
                <input type="text" id="text" placeholder="Confidential" value="Watermark">
            </div>
            <div class="option-group">
                <label>Font Size</label>
                <input type="number" id="fontSize" value="48">
            </div>
            <div class="option-group">
                <label>Opacity (0-1)</label>
                <input type="number" id="opacity" value="0.5" step="0.1" max="1" min="0">
            </div>
            <div class="option-group">
                <label>Color</label>
                <input type="color" id="color" value="#000000">
            </div>
        `,
        '/api/image/flip': `
             <div class="option-group">
                <label>Direction</label>
                <select id="direction">
                    <option value="horizontal">Horizontal (Mirror)</option>
                    <option value="vertical">Vertical</option>
                </select>
            </div>
        `,
        '/api/ai/change-background': `
            <div class="option-group">
                <label>Background Color</label>
                <input type="color" id="bgColor" value="#ffffff">
            </div>
        `,
        '/api/bulk/compress': `
            <div class="option-group">
                <label>Quality (1-100)</label>
                <input type="range" id="quality" min="1" max="100" value="80">
                <span id="qualityValue">80</span>
            </div>
            <p style="color: #888; font-size: 14px;">Upload multiple images (up to 50). Result will be a ZIP file.</p>
        `,
        '/api/bulk/resize': `
            <div class="option-group">
                <label>Width (px)</label>
                <input type="number" id="width" placeholder="800">
            </div>
            <div class="option-group">
                <label>Height (px)</label>
                <input type="number" id="height" placeholder="600">
            </div>
            <p style="color: #888; font-size: 14px;">Upload multiple images (up to 50). Result will be a ZIP file.</p>
        `,
        '/api/bulk/rename': `
            <div class="option-group">
                <label>Prefix</label>
                <input type="text" id="prefix" placeholder="image" value="image">
            </div>
            <p style="color: #888; font-size: 14px;">Upload multiple images (up to 50). Files will be renamed image_001.jpg, image_002.jpg, etc.</p>
        `,
        '/api/bulk/convert': `
            <div class="option-group">
                <label>Convert To</label>
                <select id="format">
                    <option value="jpeg">JPEG</option>
                    <option value="png">PNG</option>
                    <option value="webp">WebP</option>
                </select>
            </div>
            <p style="color: #888; font-size: 14px;">Upload multiple images (up to 50). Result will be a ZIP file.</p>
        `,
        '/api/document/validate-exam-photo': `
            <div class="option-group">
                <label>Exam Type</label>
                <select id="examType">
                    <option value="UPSC">UPSC (413x531px, <40KB)</option>
                    <option value="SSC">SSC (142x142px, <20KB)</option>
                    <option value="Banking">Banking (200x230px, <50KB)</option>
                    <option value="Railway">Railway (350x350px, <100KB)</option>
                </select>
            </div>
        `,
        '/api/document/gov-form-fix': `
            <div class="option-group">
                <label>Document Type</label>
                <select id="docType">
                    <option value="passport">Passport (413x531px)</option>
                    <option value="aadhaar">Aadhaar (200x200px)</option>
                    <option value="pan">PAN (200x230px)</option>
                </select>
            </div>
        `,
        '/api/social/meme-generator': `
            <div class="option-group">
                <label>Top Text</label>
                <input type="text" id="topText" placeholder="TOP TEXT">
            </div>
            <div class="option-group">
                <label>Bottom Text</label>
                <input type="text" id="bottomText" placeholder="BOTTOM TEXT">
            </div>
        `,
        '/api/social/youtube-thumbnail': `
            <div class="option-group">
                <label>Title Text</label>
                <input type="text" id="title" placeholder="Your Video Title">
            </div>
            <div class="option-group">
                <label>Title Color</label>
                <input type="color" id="titleColor" value="#ffffff">
            </div>
        `,
        '/api/social/instagram-carousel': `
             <p style="color: #888; font-size: 14px;">Upload multiple images (up to 10) to create a seamless carousel.</p>
        `,
        '/api/pdf/image-to-pdf': `
             <p style="color: #888; font-size: 14px;">Upload multiple images to merge into a single PDF.</p>
        `,
        '/api/social/reels-cover': `
            <div class="option-group">
                <label>Title Text</label>
                <input type="text" id="title" placeholder="Reel Title">
            </div>
        `,
        '/api/social/og-image': `
            <div class="option-group">
                <label>Title</label>
                <input type="text" id="title" placeholder="Your Website Title">
            </div>
            <div class="option-group">
                <label>Subtitle</label>
                <input type="text" id="subtitle" placeholder="Tagline or description">
            </div>
        `,
        '/api/security/blur-sensitive': `
            <div class="option-group">
                <label>Region to Blur</label>
                <select id="region">
                    <option value="center">Center (for Aadhaar number)</option>
                    <option value="top">Top Half</option>
                    <option value="bottom">Bottom Half</option>
                </select>
            </div>
        `,
        '/api/security/password-protect': `
            <div class="option-group">
                <label>Password</label>
                <input type="password" id="password" placeholder="Enter password">
            </div>
        `,
        '/api/security/create-expiring': `
            <div class="option-group">
                <label>Expires In (hours)</label>
                <input type="number" id="ttl" value="24" min="1" max="168">
            </div>
        `,
        '/api/security/copyright-watermark': `
            <div class="option-group">
                <label>Copyright Text</label>
                <input type="text" id="watermarkText" placeholder="© 2024 Your Name" value="© 2024">
            </div>
        `
    };

    const html = options[tool.endpoint] || '<p>Upload your image to process</p>';

    // Add event listeners for range inputs
    setTimeout(() => {
        const qualityRange = document.getElementById('quality');
        if (qualityRange) {
            qualityRange.addEventListener('input', (e) => {
                document.getElementById('qualityValue').textContent = e.target.value;
            });
        }
        const blurRange = document.getElementById('blurAmount');
        if (blurRange) {
            blurRange.addEventListener('input', (e) => {
                document.getElementById('blurValue').textContent = e.target.value;
            });
        }
    }, 0);

    return html;
}

// Handle file selection
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        handleFiles(files);
    }
}

function handleFiles(files) {
    const isBulkTool = currentTool && (
        currentTool.endpoint.includes('/api/bulk/') ||
        currentTool.endpoint.includes('carousel') ||
        currentTool.endpoint.includes('image-to-pdf')
    );

    if (isBulkTool) {
        // Handle multiple files for bulk operations
        uploadedFiles = Array.from(files);
        uploadedFile = null;

        const previewSection = document.getElementById('previewSection');
        const imagePreview = document.getElementById('imagePreview');
        previewSection.style.display = 'block';

        let totalSize = 0;
        uploadedFiles.forEach(file => totalSize += file.size);

        imagePreview.innerHTML = `
            <div style="padding: 1rem; background: var(--glass-bg); border-radius: 8px;">
                <p style="font-size: 18px; margin-bottom: 0.5rem;">📦 ${uploadedFiles.length} files selected</p>
                <p style="color: var(--text-muted); font-size: 14px;">
                    Total size: ${(totalSize / 1024 / 1024).toFixed(2)} MB
                </p>
                <div style="max-height: 200px; overflow-y: auto; margin-top: 1rem;">
                    ${uploadedFiles.map((file, i) => `
                        <div style="padding: 0.5rem; margin: 0.25rem 0; background: rgba(255,255,255,0.05); border-radius: 4px;">
                            ${i + 1}. ${file.name} (${(file.size / 1024).toFixed(2)} KB)
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        // Handle single file for regular operations
        uploadedFile = files[0];
        uploadedFiles = [];

        const previewSection = document.getElementById('previewSection');
        const imagePreview = document.getElementById('imagePreview');
        previewSection.style.display = 'block';

        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.innerHTML = `
                <img src="${e.target.result}" alt="Preview" style="max-width: 100%; border-radius: 8px;">
                <p style="margin-top: 1rem; color: var(--text-muted);">
                    File: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(2)} KB)
                </p>
            `;
        };
        reader.readAsDataURL(uploadedFile);
    }
}

// Process image
async function processImage() {
    const isBulkTool = currentTool && (
        currentTool.endpoint.includes('/api/bulk/') ||
        currentTool.endpoint.includes('carousel') ||
        currentTool.endpoint.includes('image-to-pdf')
    );

    if (isBulkTool) {
        if (!uploadedFiles || uploadedFiles.length === 0) {
            alert('Please upload images first');
            return;
        }
    } else {
        if (!uploadedFile || !currentTool) {
            alert('Please upload an image first');
            return;
        }
    }

    const formData = new FormData();

    // Add files
    if (isBulkTool) {
        uploadedFiles.forEach(file => {
            formData.append('images', file);
        });
    } else {
        formData.append('image', uploadedFile);
    }

    // Add tool-specific parameters
    const params = getToolParams();
    for (const [key, value] of Object.entries(params)) {
        formData.append(key, value);
    }

    const processBtn = document.getElementById('processBtn');
    processBtn.disabled = true;
    processBtn.innerHTML = '<span class="spinner"></span> Processing...';

    try {
        const response = await fetch(currentTool.endpoint, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Processing failed');
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        currentDownloadUrl = url;

        // Set download name
        if (blob.type === 'application/pdf') {
            currentDownloadName = 'converted-document.pdf';
        } else if (isBulkTool) {
            currentDownloadName = 'processed-images.zip';
        } else {
            const ext = blob.type.split('/')[1] || 'jpg';
            const originalName = uploadedFile ? uploadedFile.name : 'image';
            currentDownloadName = `processed-${originalName.split('.')[0]}.${ext}`;
        }

        // Show Result Preview
        const resultSection = document.getElementById('resultSection');
        const resultPreview = document.getElementById('resultPreview');
        resultSection.style.display = 'block';

        if (blob.type.startsWith('image/')) {
            resultPreview.innerHTML = `
                <img src="${url}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                <p style="margin-top: 0.5rem; color: var(--text-muted);">
                    Size: ${(blob.size / 1024).toFixed(2)} KB
                </p>
            `;
        } else if (blob.type === 'application/pdf') {
            resultPreview.innerHTML = `
                <div style="text-align: center; padding: 2rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                    <i class="fa-solid fa-file-pdf" style="font-size: 3rem; color: #ef4444; margin-bottom: 1rem;"></i>
                    <p>PDF Document generated successfully</p>
                    <p style="color: var(--text-muted); font-size: 0.9rem;">${(blob.size / 1024).toFixed(2)} KB</p>
                </div>
            `;
        } else {
            // ZIP or other
            resultPreview.innerHTML = `
                <div style="text-align: center; padding: 2rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                    <i class="fa-solid fa-file-zipper" style="font-size: 3rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <p>Archive ready for download</p>
                    <p style="color: var(--text-muted); font-size: 0.9rem;">${(blob.size / 1024).toFixed(2)} KB</p>
                </div>
            `;
        }

        // Switch buttons
        processBtn.style.display = 'none';
        document.getElementById('downloadBtn').style.display = 'block';

    } catch (error) {
        console.error('Error:', error);
        alert('Error processing image. Please try again.');
        processBtn.disabled = false;
        processBtn.innerHTML = '<span>Process</span>'; // Changed from 'Process Image' to match original
    }
}

function downloadResult() {
    if (!currentDownloadUrl) return;

    const a = document.createElement('a');
    a.href = currentDownloadUrl;
    a.download = currentDownloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Optional: Close modal after download or keep it open? 
    // Usually better to keep it open in case they want to download again
}

function getToolParams() {
    const params = {};

    // Collect all input values
    const inputs = document.querySelectorAll('#toolOptions input, #toolOptions select');
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            params[input.id] = input.checked;
        } else {
            params[input.id] = input.value;
        }
    });

    return params;
}
