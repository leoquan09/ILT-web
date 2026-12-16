const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const underview = document.getElementById('iframe');
const pauseBtn = document.getElementById('pauseBtn');
const CELL_SIZE = 30;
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

function getNewActive() {
    if (bag.length === 0) {
        bag = ["T", "O", "J", "L", "S", "Z", "I"];
    }
    let choice = Math.floor(Math.random() * bag.length);
    let pieceName = bag.splice(choice, 1)[0];

    let template = pieceConfigs.find(p => p.name === pieceName);

    return {
        name: template.name,
        color: template.color,
        shape: template.shape.map(row => [...row]),
        x: 3,
        y: 0
    };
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

let active = getNewActive();
let score = 0;
let linesCleared = 0;
const scoreText = document.getElementById('score');
const linesText = document.getElementById('lines');
let gameover = false;
let paused = false;
renderPiece(active);

function drawCell(col, row, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
        col * CELL_SIZE,
        row * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE
    );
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
    if (!isValidPosition(active.shape, active.x, active.y)) gameover = true;
}

function updateScores () {
    scoreText.textContent = `Score: ${score}`;
    linesText.textContent = `Lines: ${linesCleared}`;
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

    if (clearableLines.legnth === 4) {
        score += 800;
        linesCleared += 4;
    } else if (clearableLines.length === 3) {
        score += 500;
        linesCleared += 3;
    } else if (clearableLines.length === 2) {
        score += 300;
        linesCleared += 2;
    } else if (clearableLines.length === 1) {
        score += 100;
        linesCleared += 1;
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
}

function setPausedState(nextPaused) {
    paused = nextPaused;
    underview.style.display = paused ? 'block' : 'none';
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.textContent = paused ? 'Log In' : 'Pause Game';

    if (!paused) {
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

// Short filtered noise impulse for switch/keycap transient
function triggerImpulse(duration, filterFreq, Q, gainAmount, filterType = 'bandpass', delay = 0) {
    const start = audioCtx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        // Fast exponential decay envelope baked into the impulse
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

// Damped low-mid body thump (case + keycap resonance)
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

// 1. Rotation - Cherry MX Black (tighter mid-clack + crisp nylon tick)
function rotationSound() {
    unlockAudio();
    triggerBodyThump(260, 92, 0.032, 0.34, 'triangle', 0);
    triggerImpulse(0.018, 2150, 2.0, 0.28, 'bandpass', 0.002);
}

// 2. Move L/R + Soft Drop - Gateron Ink Black (deep, short "thock" for fast repeats)
function softDrop_Move_Sound() {
    unlockAudio();
    triggerBodyThump(165, 56, 0.038, 0.42, 'sine', 0);
    triggerImpulse(0.014, 950, 1.1, 0.16, 'lowpass', 0.001);
}

// 3. Hard Drop - Everglide Oreo (snappy tactile snap + punchier clack)
function hardDropSound() {
    unlockAudio();
    // Initial tactile bump
    triggerImpulse(0.011, 3400, 2.8, 0.36, 'bandpass', 0);
    // Bottom-out clack + body
    triggerBodyThump(390, 105, 0.048, 0.44, 'triangle', 0.009);
    triggerImpulse(0.022, 2750, 2.1, 0.34, 'bandpass', 0.009);
}

// 4. Line Clear - Clean synth chime
function clearSound() {
    unlockAudio();
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

    notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const startTime = now + idx * 0.045;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.185);
    });
}

document.addEventListener('keypress', (e) => {
    if (gameover) return;
    if (e.key === 'r') {
        setPausedState(!paused);
        return;
    }
    if (paused) return;
    if (e.key === 'd') {
        if (isValidPosition(active.shape, active.x + 1, active.y)) {
            active.x += 1;
            redrawScreen();

            softDrop_Move_Sound()
        }
    }
    if (e.key === 'a') {
        if (isValidPosition(active.shape, active.x - 1, active.y)) {
            active.x -= 1;
            redrawScreen();

            softDrop_Move_Sound()
        }
    }
    if (e.key === 's') {
        applyGravity();
        redrawScreen();

        softDrop_Move_Sound()
    }
    if (e.key === 'w') {
        while (isValidPosition(active.shape, active.x, active.y + 1)) {
            applyGravity();
        }
        stampPieceAndGetNew();
        redrawScreen();

        hardDropSound()
    }
});

pauseBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    setPausedState(!paused);
    if (gameover) return;
});

document.addEventListener('keydown', (e) => {
    if (paused) return;
    if (gameover) return;
    if (e.key === 'ArrowRight') {
        rotateCW(active);
        redrawScreen();

        rotationSound()
    }
    if (e.key === 'ArrowLeft') {
        rotateCCW(active);
        redrawScreen();

        rotationSound()
    }
});


const restartBtn = document.getElementById('restartBtn');

function restartGame() {
    grid = Array.from({ length: 20 }, () => Array(10).fill(0));
    bag = ["T", "O", "J", "L", "S", "Z", "I"];
    active = getNewActive();
    gameover = false;
    paused = false;

    if (typeof score !== 'undefined') {
        score = 0;
        if (scoreEl) {
            scoreEl.textContent = 'Score: 0';
        }
    }

    underview.style.display = 'none';
    if (pauseBtn) {
        pauseBtn.textContent = 'Pause Game';
    }

    redrawScreen();
    lastDropTime = performance.now();
    requestAnimationFrame(gameLoop);
    window.focus();
}

restartBtn.addEventListener('click', (e) => {
    e.preventDefault();
    restartGame();
});

let lastDropTime = 0;
function gameLoop(timestamp) {
    if (gameover) return;
    if (paused) {
        lastDropTime = timestamp;
    } else if (timestamp - lastDropTime >= 500) {
        applyGravity();
        redrawScreen();
        lastDropTime = timestamp;
    }
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
