const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const pauseView = document.getElementById('iframe');
const shopView = document.getElementById('shopView');
const pauseBtn = document.getElementById('pauseBtn');
const shopBtn = document.getElementById('shopBtn');

const holdCanvas = document.getElementById('holdCanvas');
const holdCtx = holdCanvas ? holdCanvas.getContext('2d') : null;
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas ? nextCanvas.getContext('2d') : null;
const holdBox = document.getElementById('holdBox');
const nextBox = document.getElementById('nextBox');

const CELL_SIZE = 50;
const SCREEN_WIDTH = 10 * CELL_SIZE;
const SCREEN_HEIGHT = 20 * CELL_SIZE;

canvas.width = SCREEN_WIDTH;
canvas.height = SCREEN_HEIGHT;

const pieceConfigs = [
    {
        name: "T",
        color: "#a855f7", // Purple
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    {
        name: "I",
        color: "#22d3ee", // Cyan
        shape: [
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0]
        ]
    },
    {
        name: "O",
        color: "#eab308", // Yellow
        shape: [
            [1, 1],
            [1, 1]
        ]
    },
    {
        name: "J",
        color: "#3b82f6", // Blue
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [1, 1, 0]
        ]
    },
    {
        name: "L",
        color: "#f97316", // Orange
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [0, 1, 1]
        ]
    },
    {
        name: "S",
        color: "#22c55e", // Green
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ]
    },
    {
        name: "Z",
        color: "#ef4444", // Red
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ]
    }
];

let bag = ["T", "O", "J", "L", "S", "Z", "I"];
let grid = Array.from({ length: 20 }, () => Array(10).fill(0));

function drawPieceFromBag() {
    if (bag.length === 0) {
        bag = ["T", "O", "J", "L", "S", "Z", "I"];
    }
    const choice = Math.floor(Math.random() * bag.length);
    const pieceName = bag.splice(choice, 1)[0];
    const template = pieceConfigs.find(p => p.name === pieceName);

    return {
        name: template.name,
        color: template.color,
        shape: template.shape.map(row => [...row]),
        x: 3,
        y: 0
    };
}

let nextPiece = drawPieceFromBag();

function getNewActive() {
    const currentNext = nextPiece;
    nextPiece = drawPieceFromBag();
    return currentNext;
}

function isValidPosition(shape, offsetX, offsetY) {
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col] === 1) {
                let newX = offsetX + col;
                let newY = offsetY + row;

                if (newX < 0 || newX >= 10 || newY >= 20) {
                    return false;
                }

                if (newY >= 0 && grid[newY][newX] !== 0) {
                    return false;
                }
            }
        }
    }
    return true;
}

function rotateCW(piece) {
    let newRot = piece.shape[0].map((_, colIndex) =>
        piece.shape.map(row => row[colIndex]).reverse()
    );
    if (isValidPosition(newRot, piece.x, piece.y)) {
        piece.shape = newRot;
    }
    return piece;
}

function rotateCCW(piece) {
    let newRot = piece.shape[0].map((_, colIndex) =>
        piece.shape.map(row => row[colIndex])
    ).reverse();

    if (isValidPosition(newRot, piece.x, piece.y)) {
        piece.shape = newRot;
    }
    return piece;
}

const defaultUpgrades = {
    nextPiece: false,
    holdPiece: false,
    technoAudio: false
};

let active = getNewActive();
let heldPiece = null;
let canHold = true;

let score = fetchScore();
let linesCleared = fetchLines();
let upgrades = fetchUpgrades();
let technoAudioEnabled = false;

const scoreText = document.getElementById('score');
const linesText = document.getElementById('lines');
let gameover = false;
let paused = false;
let inShop = false;

function drawCell(col, row, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
        col * CELL_SIZE,
        row * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE
    );
}

function fetchScore() {
    const val = Number(localStorage.getItem('tetrons'));
    return Number.isFinite(val) ? val : 0;
}

function fetchLines() {
    const val = Number(localStorage.getItem('lines'));
    return Number.isFinite(val) ? val : 0;
}

function fetchUpgrades() {
    try {
        const saved = JSON.parse(localStorage.getItem('upgrades'));
        return { ...defaultUpgrades, ...(saved && typeof saved === 'object' ? saved : {}) };
    } catch {
        return { ...defaultUpgrades };
    }
}

function syncFromStorage() {
    score = fetchScore();
    linesCleared = fetchLines();
    upgrades = fetchUpgrades();
    updateScores();
    renderHoldAndNext();
    renderActiveUpgrades();
}

function increaseScore(increaseAmount) {
    score += increaseAmount;
    localStorage.setItem('tetrons', Number(score));
}

function increaseLines(increaseAmount) {
    linesCleared += increaseAmount;
    localStorage.setItem('lines', Number(linesCleared));
}

function createPieceFromName(pieceName) {
    const template = pieceConfigs.find(p => p.name === pieceName);
    return {
        name: template.name,
        color: template.color,
        shape: template.shape.map(row => [...row]),
        x: 3,
        y: 0
    };
}

function holdActivePiece() {
    if (!upgrades.holdPiece || !canHold) return;
    const currentName = active.name;

    if (heldPiece === null) {
        heldPiece = currentName;
        active = getNewActive();
    } else {
        active = createPieceFromName(heldPiece);
        heldPiece = currentName;
    }

    canHold = false;
    redrawScreen();
}

function getTrimmedBounds(shape) {
    let minRow = shape.length, maxRow = -1;
    let minCol = shape[0].length, maxCol = -1;

    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c] !== 0) {
                if (r < minRow) minRow = r;
                if (r > maxRow) maxRow = r;
                if (c < minCol) minCol = c;
                if (c > maxCol) maxCol = c;
            }
        }
    }

    if (maxRow === -1) return null;
    return { minRow, maxRow, minCol, maxCol };
}

function drawPreviewPiece(targetCtx, targetCanvas, pieceName, cellSize = 28, gap = 1) {
    if (!targetCtx || !targetCanvas) return;
    targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

    if (!pieceName) return;
    const template = pieceConfigs.find(p => p.name === pieceName);
    if (!template) return;

    const bounds = getTrimmedBounds(template.shape);
    if (!bounds) return;

    const cols = bounds.maxCol - bounds.minCol + 1;
    const rows = bounds.maxRow - bounds.minRow + 1;

    const offsetX = (targetCanvas.width - cols * cellSize) / 2;
    const offsetY = (targetCanvas.height - rows * cellSize) / 2;

    targetCtx.fillStyle = template.color;
    for (let r = bounds.minRow; r <= bounds.maxRow; r++) {
        for (let c = bounds.minCol; c <= bounds.maxCol; c++) {
            if (template.shape[r][c] !== 0) {
                const drawX = offsetX + (c - bounds.minCol) * cellSize;
                const drawY = offsetY + (r - bounds.minRow) * cellSize;
                targetCtx.fillRect(drawX, drawY, cellSize - gap, cellSize - gap);
            }
        }
    }
}

function renderHoldAndNext() {
    if (holdBox) {
        if (!upgrades.holdPiece) {
            holdBox.style.display = 'none';
        } else {
            holdBox.style.display = '';
            holdBox.style.opacity = canHold ? '1' : '0.45';
            drawPreviewPiece(holdCtx, holdCanvas, heldPiece, 28);
        }
    }

    if (nextBox) {
        if (!upgrades.nextPiece) {
            nextBox.style.display = 'none';
        } else {
            nextBox.style.display = '';
            drawPreviewPiece(nextCtx, nextCanvas, nextPiece ? nextPiece.name : null, 28);
        }
    }
}

function renderPiece(piece) {
    ctx.fillStyle = piece.color;
    for (let row = 0; row < piece.shape.length; row++) {
        for (let col = 0; col < piece.shape[row].length; col++) {
            if (piece.shape[row][col] !== 0) {
                drawCell(col + piece.x, row + piece.y, piece.color);
            }
        }
    }
}

function renderGhostPiece(piece) {
    let ghostY = piece.y;
    while (isValidPosition(piece.shape, piece.x, ghostY + 1)) {
        ghostY++;
    }
    ctx.save();
    ctx.globalAlpha = 0.4;
    renderPiece({
        shape: piece.shape,
        color: piece.color,
        x: piece.x,
        y: ghostY
    });
    ctx.restore();
}

function applyGravity() {
    if (isValidPosition(active.shape, active.x, active.y + 1)) {
        active.y += 1;
    } else {
        stampPieceAndGetNew();
    }
}

function stampPieceAndGetNew() {
    for (let row = 0; row < active.shape.length; row++) {
        for (let col = 0; col < active.shape[row].length; col++) {
            if (active.shape[row][col] === 1) {
                grid[active.y + row][active.x + col] = active.color;
            }
        }
    }
    checkAndClearLines();
    active = getNewActive();
    canHold = true;
    if (!isValidPosition(active.shape, active.x, active.y)) gameover = true;
}

function updateScores() {
    scoreText.textContent = `${score}`;
    linesText.textContent = `${linesCleared}`;
}

function checkAndClearLines() {
    let clearableLines = [];
    for (let row = 0; row < grid.length; row++) {
        let canClear = true;
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] === 0) {
                canClear = false;
            }
        }
        if (canClear) {
            clearableLines.push(row);
        }
    }

    for (let row = clearableLines.length - 1; row >= 0; row--) {
        grid.splice(clearableLines[row], 1);
    }
    for (let i = 0; i < clearableLines.length; i++) {
        grid.unshift(Array(10).fill(0));
    }

    if (clearableLines.length === 4) {
        increaseScore(800);
        increaseLines(4);
        clearSound(4);
    } else if (clearableLines.length === 3) {
        increaseScore(500);
        increaseLines(3);
        clearSound(3);
    } else if (clearableLines.length === 2) {
        increaseScore(300);
        increaseLines(2);
        clearSound(2);
    } else if (clearableLines.length === 1) {
        increaseScore(100);
        increaseLines(1);
        clearSound(1);
    }
    updateScores();
}

function drawGrid() {
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] !== 0) {
                ctx.fillStyle = grid[row][col];
                drawCell(col, row, grid[row][col]);
            }
        }
    }
}

function drawGridLines() {
    ctx.save();
    ctx.translate(0.5, 0.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;

    for (let col = 1; col < 10; col++) {
        const x = col * CELL_SIZE;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, SCREEN_HEIGHT);
        ctx.stroke();
    }

    for (let row = 1; row < 20; row++) {
        const y = row * CELL_SIZE;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(SCREEN_WIDTH, y);
        ctx.stroke();
    }

    ctx.restore();
}

function redrawScreen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGridLines();
    drawGrid();
    renderPiece(active);
    renderGhostPiece(active);
    renderHoldAndNext();
    drawUpgradePreviews();
}

function setPausedState(nextPaused) {
    paused = nextPaused;
    pauseView.style.display = paused ? 'block' : 'none';
    if (returnFromPauseBtn) {
        returnFromPauseBtn.style.display = paused ? 'block' : 'none';
    }
    pauseBtn.textContent = paused ? 'RESUME GAME' : 'PAUSE GAME';

    if (!paused) {
        lastDropTime = performance.now();
        window.focus();
    }
}

function setShopState(nextInShop) {
    inShop = nextInShop;
    shopView.style.display = inShop ? 'block' : 'none';
    shopBtn.classList.toggle('is-open', inShop);

    if (!inShop) {
        syncFromStorage();
    }

    if (inShop && shopView && shopView.contentWindow && typeof shopView.contentWindow.syncShopFromStorage === 'function') {
        shopView.contentWindow.syncShopFromStorage();
    }

    if (!paused && !inShop) {
        lastDropTime = performance.now();
        window.focus();
    }
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function unlockAudio() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function jitter(amount = 0.06) {
    return 1 + (Math.random() * 2 - 1) * amount;
}

function triggerImpulse(duration, filterFreq, Q, gainAmount, filterType = 'bandpass', delay = 0) {
    const start = audioCtx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        const env = Math.exp(-i / (bufferSize * 0.28));
        data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq * jitter(0.08), start);
    filter.Q.setValueAtTime(Q, start);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(gainAmount * jitter(0.1), start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    noise.start(start);
}

function triggerBodyThump(startFreq, endFreq, duration, peakGain, type = 'sine', delay = 0) {
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq * jitter(0.05), start);
    osc.frequency.exponentialRampToValueAtTime(endFreq * jitter(0.05), start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain * jitter(0.08), start + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.005);
}

function rotationSound() {
    unlockAudio();
    triggerImpulse(0.006, 5100, 4.0, 0.44, 'bandpass', 0);
    triggerImpulse(0.006, 2950, 2.8, 0.28, 'bandpass', 0.001);
    triggerBodyThump(540, 190, 0.013, 0.24, 'triangle', 0.001);
}

function softDrop_Move_Sound() {
    unlockAudio();
    triggerImpulse(0.006, 5400, 4.2, 0.48, 'bandpass', 0);
    triggerImpulse(0.005, 3200, 3.0, 0.28, 'bandpass', 0.001);
    triggerBodyThump(760, 260, 0.011, 0.22, 'triangle', 0.001);
}

function hardDropSound() {
    unlockAudio();
    const start = audioCtx.currentTime;

    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(115 * jitter(0.04), start);
    subOsc.frequency.exponentialRampToValueAtTime(30 * jitter(0.04), start + 0.13);

    subGain.gain.setValueAtTime(0.0001, start);
    subGain.gain.linearRampToValueAtTime(0.78 * jitter(0.05), start + 0.006);
    subGain.gain.exponentialRampToValueAtTime(0.001, start + 0.135);

    subOsc.connect(subGain);
    subGain.connect(audioCtx.destination);
    subOsc.start(start);
    subOsc.stop(start + 0.14);

    triggerBodyThump(150, 36, 0.075, 0.45, 'sine', 0.003);
    triggerImpulse(0.032, 240, 0.8, 0.34, 'lowpass', 0.003);
}

function clearSound(lines = 1) {
    unlockAudio();
    const hits = Math.min(5, 2 + lines);

    for (let i = 0; i < hits; i++) {
        const delay = i * 0.035;
        triggerImpulse(0.006, 4600 + i * 250, 3.8, 0.34, 'bandpass', delay);
        triggerBodyThump(520 + i * 50, 180, 0.012, 0.2, 'triangle', delay);
    }

    const endDelay = hits * 0.035 + 0.01;
    triggerBodyThump(130, 38, 0.07, 0.48, 'sine', endDelay);
    triggerImpulse(0.022, 260, 0.9, 0.25, 'lowpass', endDelay);
}

document.addEventListener('keydown', (e) => {
    if (gameover) return;

    if (e.code === 'KeyR' || e.code === 'Escape') {
        if (e.repeat) return;
        if (inShop) {
            setShopState(false);
        } else {
            setPausedState(!paused);
        }
        return;
    }

    if (paused || inShop) return;

    if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (e.repeat) return;
        e.preventDefault();
        holdActivePiece();
    } else if (e.code === 'KeyD') {
        if (isValidPosition(active.shape, active.x + 1, active.y)) {
            active.x += 1;
            redrawScreen();
            softDrop_Move_Sound();
        }
    } else if (e.code === 'KeyA') {
        if (isValidPosition(active.shape, active.x - 1, active.y)) {
            active.x -= 1;
            redrawScreen();
            softDrop_Move_Sound();
        }
    } else if (e.code === 'KeyS') {
        applyGravity();
        redrawScreen();
        softDrop_Move_Sound();
    } else if (e.code === 'KeyW') {
        if (e.repeat) return;
        while (isValidPosition(active.shape, active.x, active.y + 1)) {
            applyGravity();
        }
        stampPieceAndGetNew();
        redrawScreen();
        hardDropSound();
    } else if (e.code === 'ArrowRight') {
        rotateCW(active);
        redrawScreen();
        rotationSound();
    } else if (e.code === 'ArrowLeft') {
        rotateCCW(active);
        redrawScreen();
        rotationSound();
    }
});

pauseBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    setPausedState(!paused);
});

shopBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    setShopState(!inShop);
});

const expand_btn = document.querySelector('.expand-upgrades');
const upgrades_panel = document.querySelector('.upgrades-panel');

if (expand_btn && upgrades_panel) {
    expand_btn.addEventListener('click', () => {
        upgrades_panel.classList.toggle('active');
        expand_btn.textContent = upgrades_panel.classList.contains('active') ? '>' : '<';
    });
}

const upgradeLabels = {
    nextPiece: "See Next Piece",
    holdPiece: "Hold Pieces",
    technoAudio: "Techno Sound Theme"
};

function drawUpgradePreviews() {
    if (!upgrades_panel) return;

    const canvases = upgrades_panel.querySelectorAll('canvas[data-preview-type]');
    for (const previewCanvas of canvases) {
        const previewCtx = previewCanvas.getContext('2d');
        const type = previewCanvas.dataset.previewType;

        if (type === 'nextPiece') {
            previewCanvas.style.opacity = '1';
            drawPreviewPiece(
                previewCtx,
                previewCanvas,
                upgrades.nextPiece && nextPiece ? nextPiece.name : null,
                24,
                0
            );
        } else if (type === 'holdPiece') {
            previewCanvas.style.opacity = canHold ? '1' : '0.45';
            drawPreviewPiece(
                previewCtx,
                previewCanvas,
                upgrades.holdPiece ? heldPiece : null,
                24,
                0
            );
        }
    }
}

function renderActiveUpgrades() {
    if (!upgrades_panel) return;

    upgrades_panel.querySelectorAll('.active-upgrade-item, .no-upgrades-msg').forEach(el => el.remove());

    const activeKeys = Object.keys(upgradeLabels).filter(key => Boolean(upgrades[key]));

    if (activeKeys.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'no-upgrades-msg';
        emptyMsg.textContent = 'None';
        upgrades_panel.appendChild(emptyMsg);
        return;
    }

    for (const key of activeKeys) {
        const item = document.createElement('div');
        item.className = 'active-upgrade-item';

        if (key === 'technoAudio') {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = technoAudioEnabled;
            checkbox.addEventListener('change', () => {
                technoAudioEnabled = checkbox.checked;
            });

            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(` ${upgradeLabels[key]}`));
            item.appendChild(label);
        } else {
            const title = document.createElement('p');
            title.textContent = upgradeLabels[key];
            item.appendChild(title);

            const previewCanvas = document.createElement('canvas');
            previewCanvas.width = 120;
            previewCanvas.height = 120;
            previewCanvas.dataset.previewType = key;
            previewCanvas.style.border = '1px solid rgba(255, 255, 255, 0.25)';
            previewCanvas.style.borderRadius = '4px';
            previewCanvas.style.marginTop = '6px';
            item.appendChild(previewCanvas);
        }

        upgrades_panel.appendChild(item);
    }

    drawUpgradePreviews();
}

const restartBtn = document.getElementById('restartBtn');

function restartGame() {
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    grid = Array.from({ length: 20 }, () => Array(10).fill(0));
    bag = ["T", "O", "J", "L", "S", "Z", "I"];
    nextPiece = drawPieceFromBag();
    active = getNewActive();
    canHold = true;
    heldPiece = null;
    gameover = false;
    paused = false;
    inShop = false;

    updateScores();

    pauseView.style.display = 'none';
    shopView.style.display = 'none';
    if (pauseBtn) {
        pauseBtn.classList.remove('is-paused');
        pauseBtn.textContent = 'PAUSE GAME';
    }

    redrawScreen();
    lastDropTime = performance.now();
    animationFrameId = requestAnimationFrame(gameLoop);
    window.focus();
}

restartBtn.addEventListener('click', (e) => {
    e.preventDefault();
    restartGame();
});

window.addEventListener('DOMContentLoaded', () => {
    canvas.focus();
});

canvas.focus();

canvas.addEventListener('mousedown', () => {
    canvas.focus();
});

let lastDropTime = 0;
let animationFrameId = null;

const returnFromPauseBtn = document.getElementById('returnFromPauseBtn');

if (returnFromPauseBtn) {
    returnFromPauseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setPausedState(false);
    });
}

updateScores();
redrawScreen();
renderActiveUpgrades();

function gameLoop(timestamp) {
    animationFrameId = null;
    if (gameover) return;

    if (paused || inShop) {
        lastDropTime = timestamp;
    } else if (timestamp - lastDropTime >= 500) {
        applyGravity();
        redrawScreen();
        lastDropTime = timestamp;
    }

    animationFrameId = requestAnimationFrame(gameLoop);
}

animationFrameId = requestAnimationFrame(gameLoop);
