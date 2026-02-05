// Import Firebase SDK
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, set, onValue, update, remove, get } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

// Firebase configuration - YOU NEED TO REPLACE THIS WITH YOUR OWN CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCJobMtKB273F457ZOOEEv5qOO3Z3DeI5s",
  authDomain: "tictactoe-566d0.firebaseapp.com",
  databaseURL: "https://tictactoe-566d0-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tictactoe-566d0",
  storageBucket: "tictactoe-566d0.firebasestorage.app",
  messagingSenderId: "434789983636",
  appId: "1:434789983636:web:9e1fd8236ddd2553e85b81",
  measurementId: "G-TY65WJV9Q0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Game state
let currentRoom = null;
let playerSymbol = null;
let gameState = null;
let isMyTurn = false;

// DOM elements
const homeScreen = document.getElementById('home-screen');
const waitingScreen = document.getElementById('waiting-screen');
const gameScreen = document.getElementById('game-screen');
const createGameBtn = document.getElementById('create-game-btn');
const joinGameBtn = document.getElementById('join-game-btn');
const roomCodeInput = document.getElementById('room-code-input');
const roomCodeDisplay = document.getElementById('room-code-display');
const currentRoomDisplay = document.getElementById('current-room');
const playerSymbolDisplay = document.getElementById('player-symbol');
const turnIndicator = document.getElementById('turn-indicator');
const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const gameResult = document.getElementById('game-result');
const newGameBtn = document.getElementById('new-game-btn');
const leaveGameBtn = document.getElementById('leave-game-btn');
const cancelBtn = document.getElementById('cancel-btn');

// Utility functions
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

// Create game
createGameBtn.addEventListener('click', async () => {
    const roomCode = generateRoomCode();
    currentRoom = roomCode;
    playerSymbol = 'X';

    const roomRef = ref(database, `rooms/${roomCode}`);
    await set(roomRef, {
        board: Array(9).fill(''),
        currentTurn: 'X',
        playerX: true,
        playerO: false,
        winner: null,
        createdAt: Date.now()
    });

    roomCodeDisplay.textContent = roomCode;
    showScreen(waitingScreen);
    listenForOpponent(roomCode);
});

// Join game
joinGameBtn.addEventListener('click', async () => {
    const roomCode = roomCodeInput.value.toUpperCase().trim();
    if (roomCode.length !== 6) {
        alert('Please enter a valid 6-character room code');
        return;
    }

    const roomRef = ref(database, `rooms/${roomCode}`);
    const snapshot = await get(roomRef);

    if (!snapshot.exists()) {
        alert('Room not found. Please check the code.');
        return;
    }

    const roomData = snapshot.val();
    if (roomData.playerO) {
        alert('This room is already full.');
        return;
    }

    currentRoom = roomCode;
    playerSymbol = 'O';

    await update(roomRef, { playerO: true });
    startGame();
});

// Listen for opponent
function listenForOpponent(roomCode) {
    const roomRef = ref(database, `rooms/${roomCode}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
        const data = snapshot.val();
        if (data && data.playerO) {
            unsubscribe();
            startGame();
        }
    });
}

// Start game
function startGame() {
    currentRoomDisplay.textContent = currentRoom;
    playerSymbolDisplay.textContent = `You are: ${playerSymbol}`;
    showScreen(gameScreen);
    listenToGame();
}

// Listen to game updates
function listenToGame() {
    const roomRef = ref(database, `rooms/${currentRoom}`);
    onValue(roomRef, (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            alert('Game ended or room deleted');
            resetAndGoHome();
            return;
        }

        // Convert board to array if Firebase converted it to object
        if (data.board && !Array.isArray(data.board)) {
            data.board = Object.values(data.board);
        }

        gameState = data;
        updateBoard(data.board);
        updateTurnIndicator(data.currentTurn);
        checkGameEnd(data);
    });
}

// Update board display
function updateBoard(boardData) {
    // Handle case where boardData might be undefined or an object instead of array
    if (!boardData) {
        console.error('Board data is undefined');
        return;
    }

    // Convert to array if it's an object (Firebase sometimes does this)
    const boardArray = Array.isArray(boardData) ? boardData : Object.values(boardData);

    cells.forEach((cell, index) => {
        const value = boardArray[index];
        cell.textContent = value || '';
        cell.className = 'cell';
        if (value) {
            cell.classList.add(value.toLowerCase());
            cell.classList.add('disabled');
        } else if (!isMyTurn || gameState.winner) {
            cell.classList.add('disabled');
        }
    });
}

// Update turn indicator
function updateTurnIndicator(currentTurn) {
    isMyTurn = currentTurn === playerSymbol;
    if (gameState.winner) {
        turnIndicator.textContent = '';
    } else if (isMyTurn) {
        turnIndicator.textContent = 'Your turn';
        turnIndicator.style.color = '#667eea';
    } else {
        turnIndicator.textContent = "Opponent's turn";
        turnIndicator.style.color = '#999';
    }
}

// Handle cell click
cells.forEach((cell, index) => {
    cell.addEventListener('click', async () => {
        if (!gameState || !gameState.board) {
            console.error('Game state not initialized');
            return;
        }

        if (!isMyTurn || gameState.board[index] || gameState.winner) {
            return;
        }

        // Ensure board is an array
        const currentBoard = Array.isArray(gameState.board) ? gameState.board : Object.values(gameState.board);
        const newBoard = [...currentBoard];
        newBoard[index] = playerSymbol;

        const nextTurn = playerSymbol === 'X' ? 'O' : 'X';
        const winner = checkWinner(newBoard);

        const roomRef = ref(database, `rooms/${currentRoom}`);
        await update(roomRef, {
            board: newBoard,
            currentTurn: nextTurn,
            winner: winner
        });
    });
});

// Check winner
function checkWinner(board) {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }

    if (board.every(cell => cell !== '')) {
        return 'DRAW';
    }

    return null;
}

// Check game end
function checkGameEnd(data) {
    if (data.winner) {
        gameResult.classList.remove('hidden');
        newGameBtn.classList.remove('hidden');

        if (data.winner === 'DRAW') {
            gameResult.textContent = "It's a draw!";
            gameResult.className = 'result draw';
        } else if (data.winner === playerSymbol) {
            gameResult.textContent = 'You won! 🎉';
            gameResult.className = 'result winner';
        } else {
            gameResult.textContent = 'You lost!';
            gameResult.className = 'result loser';
        }
    }
}

// New game
newGameBtn.addEventListener('click', async () => {
    const roomRef = ref(database, `rooms/${currentRoom}`);
    await update(roomRef, {
        board: Array(9).fill(''),
        currentTurn: 'X',
        winner: null
    });

    gameResult.classList.add('hidden');
    newGameBtn.classList.add('hidden');
});

// Leave game
leaveGameBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to leave the game?')) {
        await leaveRoom();
        resetAndGoHome();
    }
});

// Cancel waiting
cancelBtn.addEventListener('click', async () => {
    await leaveRoom();
    resetAndGoHome();
});

// Leave room
async function leaveRoom() {
    if (currentRoom) {
        const roomRef = ref(database, `rooms/${currentRoom}`);
        await remove(roomRef);
    }
}

// Reset and go home
function resetAndGoHome() {
    currentRoom = null;
    playerSymbol = null;
    gameState = null;
    isMyTurn = false;
    roomCodeInput.value = '';
    gameResult.classList.add('hidden');
    newGameBtn.classList.add('hidden');
    showScreen(homeScreen);
}

// Clean up old rooms (older than 1 hour)
async function cleanupOldRooms() {
    const roomsRef = ref(database, 'rooms');
    const snapshot = await get(roomsRef);

    if (snapshot.exists()) {
        const rooms = snapshot.val();
        const oneHourAgo = Date.now() - (60 * 60 * 1000);

        for (const [roomCode, roomData] of Object.entries(rooms)) {
            if (roomData.createdAt < oneHourAgo) {
                await remove(ref(database, `rooms/${roomCode}`));
            }
        }
    }
}

// Run cleanup on load
cleanupOldRooms();
