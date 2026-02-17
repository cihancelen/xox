import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
    ClientToServerEvents,
    GameState,
    Player,
    ServerToClientEvents
} from '../shared/types';
import GameBoard from './components/GameBoard';
import GameOver from './components/GameOver';
import Lobby from './components/Lobby';

type AppScreen = 'lobby' | 'game' | 'gameOver';
type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function App() {
  const [socket, setSocket] = useState<TypedSocket | null>(null);
  const [screen, setScreen] = useState<AppScreen>('lobby');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayerId, setCurrentPlayerId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [waitingForPlayers, setWaitingForPlayers] = useState<boolean>(false);
  const [playerCount, setPlayerCount] = useState<number>(0);
  const [winner, setWinner] = useState<Player | null>(null);

  useEffect(() => {
    // Connect to Socket.IO server
    const newSocket: TypedSocket = io('http://localhost:3001', {
      autoConnect: false,
    });

    // Socket event listeners
    newSocket.on('connect', () => {
      console.log('Connected to server');
    });

    newSocket.on('usernameAccepted', (playerId: string) => {
      setCurrentPlayerId(playerId);
      setIsConnecting(false);
      setWaitingForPlayers(true);
      setError(null);
    });

    newSocket.on('waitingForPlayers', (count: number) => {
      setPlayerCount(count);
      setWaitingForPlayers(true);
    });

    newSocket.on('gameStarted', () => {
      setWaitingForPlayers(false);
      setScreen('game');
    });

    newSocket.on('gameState', (state: GameState) => {
      setGameState(state);
      if (state.status === 'finished') {
        setScreen('gameOver');
      }
    });

    newSocket.on('gameOver', (winnerPlayer: Player | null) => {
      setWinner(winnerPlayer);
      setScreen('gameOver');
    });

    newSocket.on('error', (message: string) => {
      setError(message);
      setIsConnecting(false);
      setWaitingForPlayers(false);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setError('Disconnected from server');
      setScreen('lobby');
      setWaitingForPlayers(false);
    });

    setSocket(newSocket);
    newSocket.connect();

    return () => {
      newSocket.close();
    };
  }, []);

  const handleJoinGame = (username: string): void => {
    if (!socket) return;
    
    setIsConnecting(true);
    setError(null);
    socket.emit('joinGame', username);
  };

  const handleMakeMove = (row: number, col: number, value: 'S' | 'O'): void => {
    if (!socket) return;
    socket.emit('makeMove', row, col, value);
  };

  const handlePlayAgain = (): void => {
    if (!socket) return;
    socket.emit('playAgain');
    setScreen('lobby');
    setWaitingForPlayers(false);
    setPlayerCount(0);
    setWinner(null);
    setGameState(null);
  };

  return (
    <div className="min-h-screen">
      {screen === 'lobby' && (
        <Lobby
          onJoinGame={handleJoinGame}
          isConnecting={isConnecting}
          error={error}
          waitingForPlayers={waitingForPlayers}
          playerCount={playerCount}
        />
      )}

      {screen === 'game' && gameState && (
        <GameBoard
          gameState={gameState}
          currentPlayerId={currentPlayerId}
          onMakeMove={handleMakeMove}
        />
      )}

      {screen === 'gameOver' && gameState && (
        <GameOver
          winner={winner}
          players={gameState.players}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}

export default App;
