const importImageBtn = document.getElementById('importImageBtn');
const importImageInput = document.getElementById('importImageInput');

if (importImageBtn && importImageInput) {
	importImageBtn.addEventListener('click', () => importImageInput.click());
	importImageInput.addEventListener('change', handleImportImage);
}

function handleImportImage(e) {
	const file = e.target.files[0];
	if (!file) return;
	const reader = new FileReader();
	reader.onload = function(ev) {
		const img = new window.Image();
		img.onload = function() {
			// Draw image to 16x16 canvas
			const canvas = document.createElement('canvas');
			canvas.width = gridSize;
			canvas.height = gridSize;
			const ctx = canvas.getContext('2d');
			ctx.drawImage(img, 0, 0, gridSize, gridSize);
			const imageData = ctx.getImageData(0, 0, gridSize, gridSize).data;
			// Set grid pixels
			Array.from(pixelGrid.children).forEach((pixel, i) => {
				const idx = i * 4;
				const r = imageData[idx];
				const g = imageData[idx+1];
				const b = imageData[idx+2];
				const a = imageData[idx+3];
				pixel.style.backgroundColor = a === 0 ? '#323437' : `rgb(${r},${g},${b})`;
			});
			pushHistory();
		};
		img.src = ev.target.result;
	};
	reader.readAsDataURL(file);
}
const eraserBtn = document.getElementById('eraserBtn');
let eraserMode = false;
function setEraserMode(on) {
	eraserMode = on;
	if (eraserBtn) {
		eraserBtn.classList.toggle('ring-2', eraserMode);
		eraserBtn.classList.toggle('ring-[#e2b714]', eraserMode);
		eraserBtn.classList.toggle('bg-[#e2b714]', !eraserMode);
		eraserBtn.classList.toggle('bg-[#e2b714]/70', eraserMode);
	}
	if (colorPicker) {
		colorPicker.disabled = false;
		colorPicker.classList.toggle('opacity-50', eraserMode);
	}
}

eraserBtn && eraserBtn.addEventListener('click', () => {
	setEraserMode(!eraserMode);
});
const fillEmptyBtn = document.getElementById('fillEmptyBtn');
const fillEmptyOptions = document.getElementById('fillEmptyOptions');
const fillEmptyColorBtn = document.getElementById('fillEmptyColorBtn');
const fillEmptyRandomBtn = document.getElementById('fillEmptyRandomBtn');
// Show/hide fill empty options
if (fillEmptyBtn && fillEmptyOptions) {
	fillEmptyBtn.addEventListener('click', () => {
		fillEmptyOptions.classList.toggle('hidden');
	});
	// Hide on click outside
	document.addEventListener('click', (e) => {
		if (!fillEmptyBtn.contains(e.target) && !fillEmptyOptions.contains(e.target)) {
			fillEmptyOptions.classList.add('hidden');
		}
	});
}

function isEmptyPixel(pixel) {
	// Consider empty if background is default
	return !pixel.style.backgroundColor || pixel.style.backgroundColor === 'rgb(50, 52, 55)' || pixel.style.backgroundColor === '#323437';
}

function fillEmptyWithColor() {
	Array.from(pixelGrid.children).forEach(pixel => {
		if (isEmptyPixel(pixel)) {
			pixel.style.backgroundColor = currentColor;
		}
	});
	fillEmptyOptions.classList.add('hidden');
	pushHistory();
}

function fillEmptyWithRandom() {
	Array.from(pixelGrid.children).forEach(pixel => {
		if (isEmptyPixel(pixel)) {
			pixel.style.backgroundColor = getRandomColor();
		}
	});
	fillEmptyOptions.classList.add('hidden');
	pushHistory();
}

fillEmptyColorBtn && fillEmptyColorBtn.addEventListener('click', fillEmptyWithColor);
fillEmptyRandomBtn && fillEmptyRandomBtn.addEventListener('click', fillEmptyWithRandom);
// 16x16 Pixel Art Maker
const gridSize = 16;
const pixelGrid = document.getElementById('pixelGrid');
const colorPicker = document.getElementById('colorPicker');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');
const fillRandomBtn = document.getElementById('fillRandomBtn');
const fillRandomOptions = document.getElementById('fillRandomOptions');
const fillRandomNormalBtn = document.getElementById('fillRandomNormalBtn');
const fillRandomShadeBtn = document.getElementById('fillRandomShadeBtn');
function getRandomColor() {
	// Retro palette or full RGB
	// Example: random bright color
	const letters = '0123456789ABCDEF';
	let color = '#';
	for (let i = 0; i < 6; i++) {
		color += letters[Math.floor(Math.random() * 16)];
	}
	return color;
}


// Show/hide fill random options
if (fillRandomBtn && fillRandomOptions) {
	fillRandomBtn.addEventListener('click', () => {
		fillRandomOptions.classList.toggle('hidden');
	});
	// Hide on click outside
	document.addEventListener('click', (e) => {
		if (!fillRandomBtn.contains(e.target) && !fillRandomOptions.contains(e.target)) {
			fillRandomOptions.classList.add('hidden');
		}
	});
}

function getRandomShadeColor(baseColor = currentColor) {
	// baseColor: hex string, e.g. #e2b714
	let hex = baseColor.replace('#', '');
	if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
	let r = parseInt(hex.substring(0,2), 16);
	let g = parseInt(hex.substring(2,4), 16);
	let b = parseInt(hex.substring(4,6), 16);
	// Randomly lighten or darken
	let factor = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
	r = Math.min(255, Math.max(0, Math.round(r * factor)));
	g = Math.min(255, Math.max(0, Math.round(g * factor)));
	b = Math.min(255, Math.max(0, Math.round(b * factor)));
	return '#' + [r,g,b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function fillRandomNormal() {
	Array.from(pixelGrid.children).forEach(pixel => {
		pixel.style.backgroundColor = getRandomColor();
	});
	fillRandomOptions.classList.add('hidden');
	pushHistory();
}

function fillRandomShade() {
	Array.from(pixelGrid.children).forEach(pixel => {
		pixel.style.backgroundColor = getRandomShadeColor();
	});
	fillRandomOptions.classList.add('hidden');
	pushHistory();
}

fillRandomNormalBtn && fillRandomNormalBtn.addEventListener('click', fillRandomNormal);
fillRandomShadeBtn && fillRandomShadeBtn.addEventListener('click', fillRandomShade);

function saveImage() {
	// Export at higher resolution (e.g., 320x320px)
	const exportSize = 320;
	const pixelSize = exportSize / gridSize;
	const canvas = document.createElement('canvas');
	canvas.width = exportSize;
	canvas.height = exportSize;
	const ctx = canvas.getContext('2d');
	ctx.imageSmoothingEnabled = false;
	Array.from(pixelGrid.children).forEach((pixel, i) => {
		const x = i % gridSize;
		const y = Math.floor(i / gridSize);
		let color = pixel.style.backgroundColor || '#323437';
		if (color.startsWith('rgb')) {
			const rgb = color.match(/\d+/g).map(Number);
			color = '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
		}
		ctx.fillStyle = color;
		ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
	});
	const link = document.createElement('a');
	link.download = 'retropixels.png';
	link.href = canvas.toDataURL('image/png');
	link.click();
}

saveBtn && saveBtn.addEventListener('click', saveImage);

let currentColor = colorPicker ? colorPicker.value : '#e2b714';
let mouseDown = false;

const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');

let history = [];
let historyIndex = -1;

function getGridState() {
    return Array.from(pixelGrid.children).map(pixel => pixel.style.backgroundColor || '');
}

function setGridState(state) {
    Array.from(pixelGrid.children).forEach((pixel, i) => {
        pixel.style.backgroundColor = state[i] || '';
    });
}

function pushHistory() {
    // Remove redo states
    history = history.slice(0, historyIndex + 1);
    history.push(getGridState());
    historyIndex++;
    updateUndoRedoButtons();
}

function undo() {
    if (historyIndex > 0) {
        historyIndex--;
        setGridState(history[historyIndex]);
        updateUndoRedoButtons();
    }
}

function redo() {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        setGridState(history[historyIndex]);
        updateUndoRedoButtons();
    }
}

function updateUndoRedoButtons() {
    if (undoBtn) undoBtn.disabled = historyIndex <= 0;
    if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
}

function createGrid() {
    pixelGrid.innerHTML = '';
    for (let i = 0; i < gridSize * gridSize; i++) {
        const pixel = document.createElement('div');
        pixel.className = 'w-5 h-5 bg-[#323437] border border-[#444] cursor-pointer';
        pixel.dataset.index = i;
        pixel.addEventListener('mousedown', paintPixel);
        pixel.addEventListener('mouseenter', (e) => {
            if (mouseDown) paintPixel(e);
        });
        pixelGrid.appendChild(pixel);
    }
    // Initialize history
    history = [getGridState()];
    historyIndex = 0;
    updateUndoRedoButtons();
}

function paintPixel(e) {
    const before = getGridState();
    if (eraserMode) {
        e.target.style.backgroundColor = '#323437';
    } else {
        e.target.style.backgroundColor = currentColor;
    }
    // Only push if changed
    const after = getGridState();
    if (before.some((c, i) => c !== after[i])) {
        pushHistory();
    }
}

undoBtn && undoBtn.addEventListener('click', undo);
redoBtn && redoBtn.addEventListener('click', redo);

colorPicker && colorPicker.addEventListener('input', (e) => {
	currentColor = e.target.value;
	if (eraserMode) setEraserMode(false);
});

clearBtn && clearBtn.addEventListener('click', () => {
	Array.from(pixelGrid.children).forEach(pixel => {
		pixel.style.backgroundColor = '#323437';
	});
	pushHistory();
});

document.body.addEventListener('mousedown', () => { mouseDown = true; });
document.body.addEventListener('mouseup', () => { mouseDown = false; });

createGrid();
