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
        color: "Purple",
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ]
    },
    {
        name: "I",
        color: "Blue",
        shape: [
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0]
        ]
    },
    {
        name: "O",
        color: "Yellow",
        shape: [
            [1, 1],
            [1, 1]
        ]
    },
    {
        name: "J",
        color: "Pink",
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [1, 1, 0]
        ]
    },
    {
        name: "L",
        color: "Orange",
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [0, 1, 1]
        ]
    },
    {
        name: "S",
        color: "Red",
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ]
    },
    {
        name: "Z",
        color: "Green",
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
let gameover = false;
let paused = false;
renderPiece(active);

function renderPiece(piece) {
    ctx.fillStyle = piece.color;
    for (let row = 0; row < piece.shape.length; row++) {
        for (let col = 0; col < piece.shape[row].length; col++) {
            if (piece.shape[row][col] !== 0) {
                ctx.fillRect((col + piece.x) * CELL_SIZE, (row + piece.y) * CELL_SIZE, CELL_SIZE, CELL_SIZE);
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
}

function drawGrid() {
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] !== 0) {
                ctx.fillStyle = grid[row][col];
                ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
        }
    }
}

function redrawScreen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    renderPiece(active);
}

function setPausedState(nextPaused) {
    paused = nextPaused;
    if (paused) {
        underview.style.display = 'block';
        pauseBtn.textContent = 'Log In';
    } else {
        underview.style.display = 'none';
        pauseBtn.textContent = 'Pause Game';
        window.focus();
    }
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
        }
    }
    if (e.key === 'a') {
        if (isValidPosition(active.shape, active.x - 1, active.y)) {
            active.x -= 1;
            redrawScreen();
        }
    }
    if (e.key === 's') {
        applyGravity();
        redrawScreen();
    }
    if (e.key === 'w') {
        while (isValidPosition(active.shape, active.x, active.y + 1)) {
            applyGravity();
        }
        stampPieceAndGetNew();
        redrawScreen();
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
    }
    if (e.key === 'ArrowLeft') {
        rotateCCW(active);
        redrawScreen();
    }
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
