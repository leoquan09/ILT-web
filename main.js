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
]