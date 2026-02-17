# SOS Multiplayer Game

A real-time multiplayer SOS game built with React, TypeScript, Tailwind CSS, and Socket.IO. Features a 64x64 grid and supports 2 players on the same network.

## Features

- 🎮 **64x64 Grid** - Large game board with smooth rendering
- 👥 **Multiplayer** - 2 players can connect from different browsers on the same network
- 🔒 **Unique Usernames** - Username validation and uniqueness enforcement
- 🎨 **Beautiful UI** - Glassmorphic design with gradients and animations
- ⚡ **Real-time** - Instant updates using Socket.IO
- 📊 **Scoring System** - Automatic SOS detection and scoring
- 🎯 **Turn-based** - Players alternate turns, with bonus turns for forming SOS
- 🔄 **Play Again** - Easy game restart functionality

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Socket.IO Client
- **Backend**: Node.js, Express, Socket.IO, TypeScript
- **Build Tool**: Vite

## Installation

### Prerequisites

- Node.js 18+ and npm

### Setup

1. **Install client dependencies:**
   ```bash
   npm install
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   cd ..
   ```

## Running the Game

You need to run both the server and client:

### Terminal 1 - Start the server:
```bash
cd server
npm run dev
```
Server will run on `http://localhost:3001`

### Terminal 2 - Start the client:
```bash
npm run dev
```
Client will run on `http://localhost:5173`

## How to Play

1. Open two different browsers (or incognito windows)
2. Navigate to `http://localhost:5173` in both browsers
3. Enter unique usernames in each browser
4. Wait for both players to join
5. Game starts automatically when 2 players are connected
6. Take turns placing 'S' or 'O' on the grid
7. Form SOS sequences (horizontally, vertically, or diagonally) to score points
8. Player with the most SOS sequences when the grid is full wins!

## Game Rules

- Players take turns placing either 'S' or 'O' on empty cells
- If a player forms an SOS sequence, they get a point and another turn
- SOS can be formed in 8 directions: horizontal, vertical, and diagonal
- Game ends when the grid is completely filled
- Player with the highest score wins

## Network Play

To play on the same network from different devices:

1. Find your computer's local IP address:
   - Mac/Linux: `ifconfig | grep inet`
   - Windows: `ipconfig`

2. Update the Socket.IO connection in `src/App.tsx`:
   ```typescript
   const newSocket = io('http://YOUR_IP_ADDRESS:3001', {
   ```

3. Access the game from other devices using `http://YOUR_IP_ADDRESS:5173`

## Project Structure

```
xox/
├── src/                    # Frontend source
│   ├── components/         # React components
│   │   ├── Lobby.tsx      # Username entry and waiting room
│   │   ├── GameBoard.tsx  # Main game board
│   │   └── GameOver.tsx   # End game screen
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── server/                 # Backend source
│   ├── server.ts          # Socket.IO server
│   ├── package.json       # Server dependencies
│   └── tsconfig.json      # Server TS config
├── shared/                 # Shared types
│   └── types.ts           # TypeScript definitions
├── package.json           # Client dependencies
├── tsconfig.json          # Client TS config
├── tailwind.config.ts     # Tailwind configuration
└── vite.config.ts         # Vite configuration
```

## Future Enhancements

- ✅ Configurable grid size (currently 64x64)
- ✅ Support for more than 2 players
- 🔄 Game rooms for multiple concurrent games
- 📱 Mobile responsive improvements
- 🎵 Sound effects
- 📊 Game statistics and leaderboards

## License

MIT
