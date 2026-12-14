document.getElementById('canvas');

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
            [0, 0],
            [0, 0]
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

let bag = ["T", "O", "J", "L", "S", "Z"];
let grid = Array.from({ length: 20 }, () => Array(10).fill(0));

function getNewActive() {
    if (bag.length === 0) {
        bag = ["T", "O", "J", "L", "S", "Z"];
    }
    let choice = Math.floor(Math.random() * 7);
    bag.pop(choice);
    return pieceConfigs[choice];
}

function rotateCW(piece) {
    let newRot;
    newRot = piece[0].map((_, colIndex) => 
        piece.map(row => row[colIndex]).reverse()
    );
    for (let row = 0; row < newRot.length; row++) {
        for (let col = 0; col < newRot[row].length; col++) {
            if (grid[row][col] == 1) {
                return piece;
            }
        }
    }
    return newRot;
};