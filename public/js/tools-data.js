const toolsData = [
    // Popular Tools
    { id: 1, name: "Passport Photo Maker", category: "popular", icon: "fa-solid fa-id-card-clip", endpoint: "/api/image/passport-photo" },
    { id: 2, name: "Compress Image (KB)", category: "popular", icon: "fa-solid fa-file-zipper", endpoint: "/api/image/compress" },
    { id: 3, name: "Resize by Pixel", category: "popular", icon: "fa-solid fa-expand", endpoint: "/api/image/resize-pixel" },
    { id: 4, name: "Signature Resizer", category: "popular", icon: "fa-solid fa-file-signature", endpoint: "/api/image/signature-resize" },
    { id: 5, name: "AI Photo Fix", category: "popular", icon: "fa-solid fa-wand-magic-sparkles", endpoint: "/api/ai/one-click-fix" },
    { id: 6, name: "AI Auto Crop Face", category: "popular", icon: "fa-solid fa-user-crop", endpoint: "/api/ai/auto-crop-face" },
    { id: 7, name: "Bulk Compress", category: "popular", icon: "fa-solid fa-layer-group", endpoint: "/api/bulk/compress" },
    { id: 8, name: "Meme Generator", category: "popular", icon: "fa-regular fa-face-laugh-squint", endpoint: "/api/social/meme-generator" },
    { id: 9, name: "Change BG Color", category: "popular", icon: "fa-solid fa-fill-drip", endpoint: "/api/ai/change-background" },

    // Editing Tools
    { id: 10, name: "Blur Background", category: "editing", icon: "fa-solid fa-eye-low-vision", endpoint: "/api/image/blur" },
    { id: 13, name: "Add Name & Date", category: "editing", icon: "fa-solid fa-calendar-plus", endpoint: "/api/image/add-text" },
    { id: 14, name: "Rotate Image", category: "editing", icon: "fa-solid fa-rotate-right", endpoint: "/api/image/rotate" },
    { id: 15, name: "Flip Image", category: "editing", icon: "fa-solid fa-left-right", endpoint: "/api/image/flip" },
    { id: 16, name: "Watermark Image", category: "editing", icon: "fa-solid fa-copyright", endpoint: "/api/image/watermark" },
    { id: 18, name: "Circle Crop", category: "editing", icon: "fa-solid fa-circle-notch", endpoint: "/api/image/crop-circle" },
    { id: 26, name: "Remove Metadata", category: "editing", icon: "fa-solid fa-eraser", endpoint: "/api/security/remove-gps" },

    // Effects
    { id: 27, name: "Beautify Image", category: "effects", icon: "fa-solid fa-spa", endpoint: "/api/ai/one-click-fix" },
    { id: 28, name: "Unblur Image", category: "effects", icon: "fa-solid fa-glasses", endpoint: "/api/ai/unblur" },
    { id: 29, name: "Blur Image", category: "effects", icon: "fa-solid fa-droplet-slash", endpoint: "/api/image/blur" },
    { id: 30, name: "Blur Face", category: "effects", icon: "fa-solid fa-user-slash", endpoint: "/api/image/blur" },
    { id: 31, name: "Unblur Face", category: "effects", icon: "fa-solid fa-face-smile", endpoint: "/api/ai/unblur" },
    { id: 32, name: "Pixelate Image", category: "effects", icon: "fa-solid fa-border-all", endpoint: "/api/image/pixelate" },
    { id: 33, name: "Pixelate Face", category: "effects", icon: "fa-solid fa-user-secret", endpoint: "/api/image/pixelate" },
    { id: 34, name: "Censor Photo", category: "effects", icon: "fa-solid fa-ban", endpoint: "/api/image/pixelate" },
    { id: 35, name: "Motion Blur", category: "effects", icon: "fa-solid fa-person-running", endpoint: "/api/image/blur" },
    { id: 36, name: "Grayscale", category: "effects", icon: "fa-solid fa-filter", endpoint: "/api/image/grayscale" },
    { id: 37, name: "Black & White", category: "effects", icon: "fa-solid fa-circle-half-stroke", endpoint: "/api/image/grayscale" },
    { id: 38, name: "Pixel Art", category: "effects", icon: "fa-solid fa-gamepad", endpoint: "/api/image/pixelate" },
    { id: 40, name: "Blemish Remover", category: "effects", icon: "fa-solid fa-hand-sparkles", endpoint: "/api/image/retouch" },
    { id: 41, name: "Retouch Image", category: "effects", icon: "fa-solid fa-paintbrush", endpoint: "/api/image/retouch" },
    { id: 42, name: "Add Text", category: "effects", icon: "fa-solid fa-font", endpoint: "/api/image/add-text" },
    { id: 43, name: "Add Logo", category: "effects", icon: "fa-solid fa-stamp", endpoint: "/api/image/watermark" },

    // DPI & Quality
    { id: 44, name: "Enhance Quality", category: "resize", icon: "fa-solid fa-arrow-up-right-dots", endpoint: "/api/image/enhance" },
    { id: 45, name: "Convert DPI", category: "resize", icon: "fa-solid fa-print", endpoint: "/api/image/convert-dpi" },
    { id: 46, name: "Check DPI", category: "resize", icon: "fa-solid fa-magnifying-glass-plus", endpoint: "/api/image/check-dpi" },
    { id: 47, name: "Super Resolution", category: "resize", icon: "fa-solid fa-maximize", endpoint: "/api/image/enhance" },

    // Resize
    { id: 48, name: "Resize (Pixel)", category: "resize", icon: "fa-solid fa-vector-square", endpoint: "/api/image/resize-pixel" },
    { id: 49, name: "Resize (CM)", category: "resize", icon: "fa-solid fa-ruler-horizontal", endpoint: "/api/image/resize-cm" },
    { id: 50, name: "Resize (MM)", category: "resize", icon: "fa-solid fa-ruler", endpoint: "/api/image/resize-mm" },
    { id: 51, name: "Resize (Inch)", category: "resize", icon: "fa-solid fa-ruler-combined", endpoint: "/api/image/resize-inch" },
    { id: 52, name: "Bulk Resizer", category: "resize", icon: "fa-solid fa-images", endpoint: "/api/image/bulk-resize" },
    { id: 53, name: "AI Upscale", category: "resize", icon: "fa-solid fa-robot", endpoint: "/api/image/enhance" },

    // Official Sizes
    { id: 54, name: "A4 Size", category: "resize", icon: "fa-solid fa-file", endpoint: "/api/image/resize-pixel" },
    { id: 55, name: "SSC Photo", category: "resize", icon: "fa-solid fa-graduation-cap", endpoint: "/api/image/resize-pixel" },
    { id: 56, name: "PAN Card Photo", category: "resize", icon: "fa-solid fa-address-card", endpoint: "/api/image/resize-pixel" },
    { id: 57, name: "UPSC Photo", category: "resize", icon: "fa-solid fa-building-columns", endpoint: "/api/image/resize-pixel" },

    // Passport & ID Sizes
    { id: 59, name: "Passport Photo", category: "resize", icon: "fa-solid fa-passport", endpoint: "/api/image/passport-photo" },
    { id: 60, name: "Signature 6x2cm", category: "resize", icon: "fa-solid fa-pen-nib", endpoint: "/api/image/signature-resize" },

    // Social Media
    { id: 68, name: "Insta Resize", category: "resize", icon: "fa-brands fa-instagram", endpoint: "/api/image/resize-pixel" },
    { id: 70, name: "WhatsApp DP", category: "resize", icon: "fa-brands fa-whatsapp", endpoint: "/api/image/resize-pixel" },
    { id: 71, name: "YouTube Banner", category: "resize", icon: "fa-brands fa-youtube", endpoint: "/api/image/resize-pixel" },
    { id: 72, name: "Zoom Image", category: "resize", icon: "fa-solid fa-magnifying-glass-minus", endpoint: "/api/image/resize-pixel" },

    // Format Conversion
    { id: 73, name: "HEIC to JPG", category: "convert", icon: "fa-solid fa-camera", endpoint: "/api/image/convert-format" },
    { id: 74, name: "WEBP to JPG", category: "convert", icon: "fa-solid fa-image", endpoint: "/api/image/convert-format" },
    { id: 75, name: "JPEG to PNG", category: "convert", icon: "fa-regular fa-image", endpoint: "/api/image/convert-format" },
    { id: 77, name: "Image to Text (OCR)", category: "convert", icon: "fa-solid fa-file-invoice", endpoint: "/api/ocr/extract-text" },

    // PDF Tools
    { id: 79, name: "Image to PDF", category: "pdf", icon: "fa-solid fa-file-pdf", endpoint: "/api/pdf/image-to-pdf" },
    { id: 80, name: "Extract Images", category: "pdf", icon: "fa-solid fa-images", endpoint: "/api/pdf/pdf-to-jpg" },
    { id: 81, name: "JPG to PDF (<50KB)", category: "pdf", icon: "fa-solid fa-file-arrow-up", endpoint: "/api/pdf/image-to-pdf" },
    { id: 86, name: "Image Compressor", category: "compress", icon: "fa-solid fa-minimize", endpoint: "/api/image/compress" },

    // AI Features
    { id: 108, name: "AI Face Crop", category: "ai", icon: "fa-solid fa-user-check", endpoint: "/api/ai/auto-crop-face" },
    { id: 111, name: "AI Headshot", category: "ai", icon: "fa-solid fa-user-tie", endpoint: "/api/ai/generate-headshot" },
    { id: 112, name: "AI Sharpen", category: "ai", icon: "fa-solid fa-bolt", endpoint: "/api/ai/unblur" },
    { id: 114, name: "Photo Restore", category: "ai", icon: "fa-solid fa-clock-rotate-left", endpoint: "/api/ai/restore" },

    // Bulk Tools
    { id: 117, name: "Bulk Compress", category: "bulk", icon: "fa-solid fa-boxes-stacked", endpoint: "/api/bulk/compress" },
    { id: 118, name: "Bulk Resize", category: "bulk", icon: "fa-solid fa-up-right-and-down-left-from-center", endpoint: "/api/bulk/resize" },
    { id: 119, name: "Bulk Rename", category: "bulk", icon: "fa-solid fa-file-pen", endpoint: "/api/bulk/rename" },
    { id: 120, name: "Bulk Convert", category: "bulk", icon: "fa-solid fa-right-left", endpoint: "/api/bulk/convert" },

    // Document Tools
    { id: 121, name: "Exam Validator", category: "document", icon: "fa-solid fa-check-double", endpoint: "/api/document/validate-exam-photo" },
    { id: 122, name: "Govt Form Fixer", category: "document", icon: "fa-solid fa-file-shield", endpoint: "/api/document/gov-form-fix" },

    // Social Media Tools
    { id: 126, name: "YT Thumbnail", category: "social", icon: "fa-solid fa-clapperboard", endpoint: "/api/social/youtube-thumbnail" },
    { id: 127, name: "Insta Carousel", category: "social", icon: "fa-solid fa-layer-group", endpoint: "/api/social/instagram-carousel" },
    { id: 128, name: "Reels Cover", category: "social", icon: "fa-solid fa-mobile-screen", endpoint: "/api/social/reels-cover" },
    { id: 129, name: "OG Image", category: "social", icon: "fa-solid fa-globe", endpoint: "/api/social/og-image" },

    // Security Features
    { id: 133, name: "Blur Sensitive", category: "security", icon: "fa-solid fa-user-lock", endpoint: "/api/security/blur-sensitive" },
    { id: 134, name: "Remove GPS", category: "security", icon: "fa-solid fa-location-slash", endpoint: "/api/security/remove-gps" },
    { id: 135, name: "Password Protect", category: "security", icon: "fa-solid fa-key", endpoint: "/api/security/password-protect" },
    { id: 137, name: "Copyright", category: "security", icon: "fa-regular fa-copyright", endpoint: "/api/security/copyright-watermark" }
];
