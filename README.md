# Anime Watchlist Manager

A small MERN app for keeping track of anime and series.

## Requirements

- Node.js and npm
- MongoDB running locally

The server connects to `mongodb://localhost:27017/watchlist`.

## Run the app

Open two terminals from the project root:

```powershell
cd server
npm install
npm run dev
```

```powershell
cd client
npm install
npm run dev
```

Open the local address printed by Vite in your browser. The server runs on port
5000 and the Vite development server proxies API requests to it.

## Show fields

- Title
- Platform
- Episodes watched
- Status: Watching, Completed, or Plan to Watch
