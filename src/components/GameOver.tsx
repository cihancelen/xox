import React from 'react';
import type { Player } from '../../shared/types';

interface GameOverProps {
  winner: Player | null;
  players: Player[];
  onPlayAgain: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ winner, players, onPlayAgain }) => {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-3xl p-8 md:p-12 max-w-2xl w-full animate-fade-in">
        <div className="text-center mb-8">
          {winner ? (
            <>
              <div className="text-6xl mb-4 animate-bounce-slow">🏆</div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2 text-gradient">
                {winner.username} Wins!
              </h1>
              <p className="text-white/70 text-lg">
                Congratulations on your victory!
              </p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">🤝</div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2 text-gradient">
                It's a Draw!
              </h1>
              <p className="text-white/70 text-lg">
                Well played by both players!
              </p>
            </>
          )}
        </div>

        <div className="space-y-4 mb-8">
          <h2 className="text-2xl font-semibold text-center mb-4">Final Scores</h2>
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className="glass rounded-xl p-4 flex items-center justify-between glass-hover"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className="text-2xl font-bold text-white/50">
                  #{index + 1}
                </div>
                <div>
                  <div className="font-semibold text-lg flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: player.color }}
                    />
                    {player.username}
                  </div>
                </div>
              </div>
              <div className="text-3xl font-bold" style={{ color: player.color }}>
                {player.score}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onPlayAgain}
          className="btn-primary w-full text-lg py-4"
        >
          Play Again
        </button>

        <div className="mt-6 text-center text-sm text-white/60">
          <p>Thanks for playing! 🎮</p>
        </div>
      </div>
    </div>
  );
};

export default GameOver;
