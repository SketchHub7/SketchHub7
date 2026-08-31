// ========== USER MANAGEMENT ==========
let currentUser = 'Guest';

// Login
document.getElementById('loginBtn').addEventListener('click', () => {
    const username = document.getElementById('loginUsername').value.trim() || 'Guest';
    currentUser = username;
    document.getElementById('displayUsername').textContent = currentUser;
    document.getElementById('profileName').textContent = currentUser;
    document.getElementById('drawUser').textContent = currentUser;
    
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('mainPage').classList.add('active');
    document.getElementById('drawPage').classList.add('active');
});

// Enter key login
document.getElementById('loginPassword').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('loginBtn').click();
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        document.getElementById('mainPage').classList.remove('active');
        document.getElementById('loginPage').classList.add('active');
    }
});

// ========== NAVIGATION ==========
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const page = btn.dataset.page;
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        document.getElementById(page + 'Page').classList.add('active');
    });
});

// ========== DRAWING ENGINE ==========
const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentColor = '#FF6B6B';
let currentSize = 5;
let drawHistory = [];
let historyIndex = -1;

// Canvas resize
function resizeCanvas() {
    const wrapper = canvas.parentElement;
    const wrapperWidth = wrapper.clientWidth;
    canvas.width = 800;
    canvas.height = 500;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
}
resizeCanvas();

// DOM elements
const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const sizeDisplay = document.getElementById('sizeDisplay');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');
const undoBtn = document.getElementById('undoBtn');
const shareBtn = document.getElementById('shareBtn');

// Color
colorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
});

// Brush size
brushSize.addEventListener('input', (e) => {
    currentSize = e.target.value;
    sizeDisplay.textContent = currentSize;
});

// Drawing functions
function startDrawing(e) {
    isDrawing = true;
    const pos = getPosition(e);
    lastX = pos.x;
    lastY = pos.y;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    saveState();
}

function draw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    
    const pos = getPosition(e);
    ctx.lineWidth = currentSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = currentColor;
    
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    
    lastX = pos.x;
    lastY = pos.y;
}

function stopDrawing() {
    isDrawing = false;
    ctx.beginPath();
}

function getPosition(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    if (e.touches) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
        e.preventDefault();
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    return {
        x: Math.min(Math.max((clientX - rect.left) * scaleX, 0), canvas.width),
        y: Math.min(Math.max((clientY - rect.top) * scaleY, 0), canvas.height)
    };
}

// Mouse events
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseleave', stopDrawing);

// Touch events
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrawing(e);
});
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e);
});
canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    stopDrawing();
});

// ========== UNDO ==========
function saveState() {
    drawHistory.push(canvas.toDataURL());
    if (drawHistory.length > 20) drawHistory.shift();
    historyIndex = drawHistory.length - 1;
}

function undo() {
    if (historyIndex > 0) {
        historyIndex--;
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        };
        img.src = drawHistory[historyIndex];
    }
}

undoBtn.addEventListener('click', undo);

// ========== CLEAR ==========
clearBtn.addEventListener('click', () => {
    if (confirm('Clear the drawing?')) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        saveState();
    }
});

// ========== SAVE ==========
saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `sketchhub7-${currentUser}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// ========== SHARE ==========
shareBtn.addEventListener('click', () => {
    alert('✅ Drawing shared to Gallery! (Demo)');
});

// ========== TIME ==========
document.getElementById('drawTime').textContent = new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit'
});

// ========== RESIZE ==========
window.addEventListener('resize', resizeCanvas);

// ========== STARTUP ==========
console.log('🎨 SketchHub7 ready!');
console.log(`👤 Welcome, ${currentUser}!`);
