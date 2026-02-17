// Shared TypeScript types for client and server

export type CellValue = '' | 'S' | 'O';
export type GameStatus = 'waiting' | 'playing' | 'finished';

export interface GridConfig {
  size: number; // Grid will be size x size (e.g., 64x64)
}

export interface Player {
  id: string;
  username: string;
  score: number;
  color: string;
}

export interface Cell {
  value: CellValue;
  playerId: string | null;
}

export interface SOSSequence {
  cells: Array<{ row: number; col: number }>;
  playerId: string;
}

export interface GameState {
  grid: Cell[][];
  players: Player[];
  currentPlayerIndex: number;
  status: GameStatus;
  sosSequences: SOSSequence[];
  config: GridConfig;
}

// Socket.IO Event Types
export interface ServerToClientEvents {
  gameState: (state: GameState) => void;
  playerJoined: (player: Player) => void;
  playerLeft: (playerId: string) => void;
  gameStarted: () => void;
  gameOver: (winner: Player | null) => void;
  error: (message: string) => void;
  usernameAccepted: (playerId: string) => void;
  waitingForPlayers: (count: number) => void;
}

export interface ClientToServerEvents {
  joinGame: (username: string) => void;
  makeMove: (row: number, col: number, value: 'S' | 'O') => void;
  playAgain: () => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  username: string;
  playerId: string;
}
