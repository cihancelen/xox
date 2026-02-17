import cors from 'cors';
import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import type {
  Cell,
  CellValue,
  ClientToServerEvents,
  GameState,
  InterServerEvents,
  Player,
  ServerToClientEvents,
  SocketData,
  SOSSequence,
} from '../shared/types.js';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const GRID_SIZE = 64;
const REQUIRED_PLAYERS = 2;
const PLAYER_COLORS = ['#0ea5e9', '#d946ef', '#f59e0b', '#10b981'];

let gameState: GameState | null = null;
let connectedPlayers: Map<string, Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>> = new Map();
let usernames: Set<string> = new Set();

function createInitialGameState(): GameState {
  const grid: Cell[][] = Array(GRID_SIZE)
    .fill(null)
    .map(() =>
      Array(GRID_SIZE)
        .fill(null)
        .map(() => ({
          value: '' as CellValue,
          playerId: null,
        }))
    );

  return {
    grid,
    players: [],
    currentPlayerIndex: 0,
    status: 'waiting',
    sosSequences: [],
    config: {
      size: GRID_SIZE,
    },
  };
}

function checkSOS(grid: Cell[][], row: number, col: number, playerId: string): SOSSequence[] {
  const sequences: SOSSequence[] = [];
  const size = grid.length;

  // All 8 directions: horizontal, vertical, and diagonals
  const directions = [
    { dr: 0, dc: 1 },   // right
    { dr: 0, dc: -1 },  // left
    { dr: 1, dc: 0 },   // down
    { dr: -1, dc: 0 },  // up
    { dr: 1, dc: 1 },   // down-right
    { dr: -1, dc: -1 }, // up-left
    { dr: 1, dc: -1 },  // down-left
    { dr: -1, dc: 1 },  // up-right
  ];

  for (const { dr, dc } of directions) {
    // Check if current cell is 'S' and forms SOS forward
    if (grid[row][col].value === 'S') {
      const r1 = row + dr;
      const c1 = col + dc;
      const r2 = row + 2 * dr;
      const c2 = col + 2 * dc;

      if (
        r1 >= 0 && r1 < size && c1 >= 0 && c1 < size &&
        r2 >= 0 && r2 < size && c2 >= 0 && c2 < size &&
        grid[r1][c1].value === 'O' &&
        grid[r2][c2].value === 'S'
      ) {
        sequences.push({
          cells: [
            { row, col },
            { row: r1, col: c1 },
            { row: r2, col: c2 },
          ],
          playerId,
        });
      }
    }

    // Check if current cell is 'O' and is middle of SOS
    if (grid[row][col].value === 'O') {
      const r1 = row - dr;
      const c1 = col - dc;
      const r2 = row + dr;
      const c2 = col + dc;

      if (
        r1 >= 0 && r1 < size && c1 >= 0 && c1 < size &&
        r2 >= 0 && r2 < size && c2 >= 0 && c2 < size &&
        grid[r1][c1].value === 'S' &&
        grid[r2][c2].value === 'S'
      ) {
        sequences.push({
          cells: [
            { row: r1, col: c1 },
            { row, col },
            { row: r2, col: c2 },
          ],
          playerId,
        });
      }
    }

    // Check if current cell is 'S' and is end of SOS
    if (grid[row][col].value === 'S') {
      const r1 = row - dr;
      const c1 = col - dc;
      const r2 = row - 2 * dr;
      const c2 = col - 2 * dc;

      if (
        r1 >= 0 && r1 < size && c1 >= 0 && c1 < size &&
        r2 >= 0 && r2 < size && c2 >= 0 && c2 < size &&
        grid[r1][c1].value === 'O' &&
        grid[r2][c2].value === 'S'
      ) {
        sequences.push({
          cells: [
            { row: r2, col: c2 },
            { row: r1, col: c1 },
            { row, col },
          ],
          playerId,
        });
      }
    }
  }

  return sequences;
}

function isGridFull(grid: Cell[][]): boolean {
  return grid.every(row => row.every(cell => cell.value !== ''));
}

function startGame(): void {
  if (!gameState) return;

  gameState.status = 'playing';
  gameState.currentPlayerIndex = 0;

  io.emit('gameStarted');
  io.emit('gameState', gameState);
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('joinGame', (username: string) => {
    // Validate username
    if (!username || username.trim().length < 3) {
      socket.emit('error', 'Username must be at least 3 characters');
      return;
    }

    if (usernames.has(username.trim())) {
      socket.emit('error', 'Username already taken');
      return;
    }

    if (connectedPlayers.size >= REQUIRED_PLAYERS) {
      socket.emit('error', 'Game is full');
      return;
    }

    // Initialize game state if needed
    if (!gameState) {
      gameState = createInitialGameState();
    }

    // Create player
    const player: Player = {
      id: socket.id,
      username: username.trim(),
      score: 0,
      color: PLAYER_COLORS[connectedPlayers.size],
    };

    gameState.players.push(player);
    connectedPlayers.set(socket.id, socket);
    usernames.add(username.trim());

    socket.emit('usernameAccepted', socket.id);
    io.emit('waitingForPlayers', connectedPlayers.size);

    console.log(`Player joined: ${username} (${connectedPlayers.size}/${REQUIRED_PLAYERS})`);

    // Start game if we have enough players
    if (connectedPlayers.size === REQUIRED_PLAYERS) {
      startGame();
    }
  });

  socket.on('makeMove', (row: number, col: number, value: 'S' | 'O') => {
    if (!gameState || gameState.status !== 'playing') return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.id !== socket.id) {
      socket.emit('error', 'Not your turn');
      return;
    }

    // Validate move
    if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
      socket.emit('error', 'Invalid position');
      return;
    }

    if (gameState.grid[row][col].value !== '') {
      socket.emit('error', 'Cell already occupied');
      return;
    }

    // Make move
    gameState.grid[row][col] = {
      value,
      playerId: socket.id,
    };

    // Check for SOS sequences
    const newSequences = checkSOS(gameState.grid, row, col, socket.id);

    if (newSequences.length > 0) {
      gameState.sosSequences.push(...newSequences);
      currentPlayer.score += newSequences.length;
      // Player gets another turn if they formed SOS
    } else {
      // Move to next player
      gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    }

    // Check if game is over
    if (isGridFull(gameState.grid)) {
      gameState.status = 'finished';

      // Find winner
      const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);
      const winner = sortedPlayers[0].score > sortedPlayers[1].score ? sortedPlayers[0] : null;

      io.emit('gameState', gameState);
      io.emit('gameOver', winner);
    } else {
      io.emit('gameState', gameState);
    }
  });

  socket.on('playAgain', () => {
    // Reset game
    gameState = createInitialGameState();

    // Keep players but reset scores
    connectedPlayers.forEach((playerSocket, playerId) => {
      const player: Player = {
        id: playerId,
        username: usernames.has(playerId) ? playerId : `Player ${gameState!.players.length + 1}`,
        score: 0,
        color: PLAYER_COLORS[gameState!.players.length],
      };
      gameState!.players.push(player);
    });

    if (connectedPlayers.size === REQUIRED_PLAYERS) {
      startGame();
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);

    // Remove player
    const player = gameState?.players.find(p => p.id === socket.id);
    if (player) {
      usernames.delete(player.username);
    }

    connectedPlayers.delete(socket.id);

    if (gameState) {
      gameState.players = gameState.players.filter(p => p.id !== socket.id);
    }

    // Reset game if not enough players
    if (connectedPlayers.size < REQUIRED_PLAYERS) {
      gameState = null;
      usernames.clear();
      io.emit('error', 'Player disconnected. Game reset.');
    }
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`🎮 SOS Game Server running on http://localhost:${PORT}`);
  console.log(`📊 Grid Size: ${GRID_SIZE}x${GRID_SIZE}`);
  console.log(`👥 Required Players: ${REQUIRED_PLAYERS}`);
});
