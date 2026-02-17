import React, { useRef, useState } from 'react';
import type { GameState } from '../../shared/types';

interface GameBoardProps {
  gameState: GameState;
  currentPlayerId: string;
  onMakeMove: (row: number, col: number, value: 'S' | 'O') => void;
}

const GameBoard: React.FC<GameBoardProps> = ({ gameState, currentPlayerId, onMakeMove }) => {
  const [selectedLetter, setSelectedLetter] = useState<'S' | 'O'>('S');
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === currentPlayerId;
  const gridSize = gameState.config.size;
  
  // Calculate cell size based on container
  const cellSize = Math.max(20, Math.min(40, 600 / gridSize));

  const handleCellClick = (row: number, col: number): void => {
    if (!isMyTurn) return;
    if (gameState.grid[row][col].value !== '') return;
    
    onMakeMove(row, col, selectedLetter);
  };

  const isCellInSOS = (row: number, col: number): boolean => {
    return gameState.sosSequences.some(seq =>
      seq.cells.some(cell => cell.row === row && cell.col === col)
    );
  };

  const getSOSColor = (row: number, col: number): string | null => {
    const sequence = gameState.sosSequences.find(seq =>
      seq.cells.some(cell => cell.row === row && cell.col === col)
    );
    if (!sequence) return null;
    
    const player = gameState.players.find(p => p.id === sequence.playerId);
    return player?.color || null;
  };

  return (
    <div className="min-h-screen p-4 flex flex-col">
      {/* Header */}
      <div className="glass rounded-2xl p-4 mb-4 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Players */}
          <div className="flex gap-4 flex-wrap justify-center">
            {gameState.players.map((player, index) => (
              <div
                key={player.id}
                className={`glass rounded-xl px-4 py-2 flex items-center gap-3 transition-all ${
                  index === gameState.currentPlayerIndex
                    ? 'ring-2 ring-white/50 scale-105'
                    : 'opacity-60'
                }`}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: player.color }}
                />
                <div>
                  <div className="font-semibold text-sm">{player.username}</div>
                  <div className="text-xs text-white/70">Score: {player.score}</div>
                </div>
                {index === gameState.currentPlayerIndex && (
                  <div className="text-xs bg-white/20 px-2 py-1 rounded-full">
                    Playing
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Letter Selection */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedLetter('S')}
              disabled={!isMyTurn}
              className={`px-6 py-3 rounded-xl font-bold text-xl transition-all ${
                selectedLetter === 'S'
                  ? 'bg-primary-500 scale-110 shadow-lg'
                  : 'glass glass-hover'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              S
            </button>
            <button
              onClick={() => setSelectedLetter('O')}
              disabled={!isMyTurn}
              className={`px-6 py-3 rounded-xl font-bold text-xl transition-all ${
                selectedLetter === 'O'
                  ? 'bg-secondary-500 scale-110 shadow-lg'
                  : 'glass glass-hover'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              O
            </button>
          </div>
        </div>

        {/* Turn Indicator */}
        <div className="mt-4 text-center">
          {isMyTurn ? (
            <p className="text-lg font-semibold text-primary-400 animate-pulse">
              Your turn! Place a {selectedLetter}
            </p>
          ) : (
            <p className="text-lg text-white/70">
              Waiting for {currentPlayer?.username}...
            </p>
          )}
        </div>
      </div>

      {/* Game Grid */}
      <div className="flex-1 flex items-center justify-center overflow-auto">
        <div className="glass rounded-2xl p-4 animate-fade-in">
          <div
            ref={gridRef}
            className="grid gap-[1px] bg-white/10 p-1 rounded-xl"
            style={{
              gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${gridSize}, ${cellSize}px)`,
            }}
          >
            {gameState.grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                const isInSOS = isCellInSOS(rowIndex, colIndex);
                const sosColor = getSOSColor(rowIndex, colIndex);
                const isHovered = hoveredCell?.row === rowIndex && hoveredCell?.col === colIndex;
                const player = cell.playerId
                  ? gameState.players.find(p => p.id === cell.playerId)
                  : null;

                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      flex items-center justify-center
                      rounded-sm text-xs font-bold
                      transition-all duration-200
                      ${cell.value === '' && isMyTurn ? 'cursor-pointer hover:bg-white/20' : ''}
                      ${isHovered && cell.value === '' && isMyTurn ? 'bg-white/30 scale-110' : 'bg-white/5'}
                      ${isInSOS ? 'animate-glow' : ''}
                    `}
                    style={{
                      width: `${cellSize}px`,
                      height: `${cellSize}px`,
                      backgroundColor: isInSOS && sosColor ? `${sosColor}40` : undefined,
                      borderColor: isInSOS && sosColor ? sosColor : undefined,
                      borderWidth: isInSOS ? '2px' : undefined,
                      color: player?.color || 'white',
                    }}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    onMouseEnter={() => setHoveredCell({ row: rowIndex, col: colIndex })}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    {cell.value}
                  </div>
                );
              })
            )}
          </div>
          
          <div className="mt-4 text-center text-sm text-white/60">
            Grid: {gridSize} × {gridSize}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameBoard;
