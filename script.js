// DOM Elements
const uploadSection = document.getElementById('upload-section');
const editorSection = document.getElementById('editor-section');
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const canvas = document.getElementById('main-canvas');
const ctx = canvas.getContext('2d');
const filterBtns = document.querySelectorAll('.filter-btn');
const resetBtn = document.getElementById('reset-btn');
const downloadBtn = document.getElementById('download-btn');
const newImageBtn = document.getElementById('new-image-btn');

// State
let originalImage = null;
let currentFilter = 'none';

// --- Initialization ---

/**
 * Initialize event listeners
 */
function init() {
    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drop zone events
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            applyFilter(filter);

            // UI Update
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Reset button
    resetBtn.addEventListener('click', () => {
        applyFilter('none');
        filterBtns.forEach(b => b.classList.remove('active'));
        document.querySelector('[data-filter="none"]').classList.add('active');
    });

    // Download button
    downloadBtn.addEventListener('click', downloadImage);

    // New image button
    newImageBtn.addEventListener('click', () => {
        uploadSection.classList.remove('hidden');
        editorSection.classList.add('hidden');
        originalImage = null;
        fileInput.value = '';
    });
}

// --- Image Handling ---

/**
 * Handle file input selection
 */
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

/**
 * Process the selected file
 */
function handleFile(file) {
    // Validate file type
    if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
        alert('Please upload a valid JPG or PNG image.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            showEditor();
            drawImage(img);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

/**
 * Show the editor section
 */
function showEditor() {
    uploadSection.classList.add('hidden');
    editorSection.classList.remove('hidden');
}

/**
 * Draw image on canvas
 */
function drawImage(img) {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
}

// --- Filters ---

/**
 * Apply the selected filter
 */
function applyFilter(filter) {
    if (!originalImage) return;

    currentFilter = filter;

    // Clear and redraw original
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    switch (filter) {
        case 'grayscale':
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                data[i] = avg;     // R
                data[i + 1] = avg; // G
                data[i + 2] = avg; // B
            }
            break;
        case 'sepia':
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i], g = data[i + 1], b = data[i + 2];
                data[i] = (r * 0.393) + (g * 0.769) + (b * 0.189);
                data[i + 1] = (r * 0.349) + (g * 0.686) + (b * 0.168);
                data[i + 2] = (r * 0.272) + (g * 0.534) + (b * 0.131);
            }
            break;
        case 'brightness':
            const brightness = 40;
            for (let i = 0; i < data.length; i += 4) {
                data[i] += brightness;
                data[i + 1] += brightness;
                data[i + 2] += brightness;
            }
            break;
        case 'contrast':
            const contrast = 1.5; // factor
            const intercept = 128 * (1 - contrast);
            for (let i = 0; i < data.length; i += 4) {
                data[i] = data[i] * contrast + intercept;
                data[i + 1] = data[i + 1] * contrast + intercept;
                data[i + 2] = data[i + 2] * contrast + intercept;
            }
            break;
        case 'vintage':
            // Custom vintage: sepia + slight darkening/vignette feel
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i], g = data[i + 1], b = data[i + 2];
                data[i] = (r * 0.393) + (g * 0.769) + (b * 0.189) - 20;
                data[i + 1] = (r * 0.349) + (g * 0.686) + (b * 0.168) - 20;
                data[i + 2] = (r * 0.272) + (g * 0.534) + (b * 0.131) - 20;
            }
            break;
        case 'none':
        default:
            // Already redrawn original image
            break;
    }

    ctx.putImageData(imageData, 0, 0);
}

// --- Actions ---

/**
 * Download the edited image as PNG
 */
function downloadImage() {
    const link = document.createElement('a');
    link.download = 'filter-studio-edit.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
}

// Start the app
init();
