import React, { useState } from 'react';

interface LobbyProps {
  onJoinGame: (username: string) => void;
  isConnecting: boolean;
  error: string | null;
  waitingForPlayers: boolean;
  playerCount: number;
}

const Lobby: React.FC<LobbyProps> = ({ 
  onJoinGame, 
  isConnecting, 
  error, 
  waitingForPlayers,
  playerCount 
}) => {
  const [username, setUsername] = useState<string>('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (username.trim().length >= 3) {
      onJoinGame(username.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-3xl p-8 md:p-12 max-w-md w-full animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-gradient">
            SOS
          </h1>
          <p className="text-white/80 text-lg">
            Multiplayer Game
          </p>
        </div>

        {!waitingForPlayers ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium mb-2 text-white/90">
                Choose Your Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-glass w-full text-white"
                placeholder="Enter username (min 3 characters)"
                minLength={3}
                maxLength={20}
                required
                disabled={isConnecting}
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 text-red-200 text-sm animate-slide-up">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full"
              disabled={isConnecting || username.trim().length < 3}
            >
              {isConnecting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Connecting...
                </span>
              ) : (
                'Join Game'
              )}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-6 animate-slide-up">
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-primary-500/30 rounded-full" />
                <div className="w-20 h-20 border-4 border-primary-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-2">Waiting for Players</h2>
              <p className="text-white/70">
                {playerCount} / 2 players joined
              </p>
            </div>

            <div className="glass rounded-xl p-4">
              <p className="text-sm text-white/80">
                Game will start when all players are ready...
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="text-center text-sm text-white/60 space-y-2">
            <p>🎮 64x64 Grid</p>
            <p>👥 2 Players</p>
            <p>🏆 Form SOS sequences to score</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Lobby;
