# CETU International Training (standalone)

First interface for `international.cetu.online`. Provides a country and event selector powered by MongoDB Atlas.

## Quick start
1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. From this folder, run:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:3000`.

## Data shape
Each event document should include at least:
- `country` (string)
- `event` (string)

Optional fields supported: `description`, `mode`, `location`, `date`.

## Seed Mauritius events
From this folder:
```bash
npm run seed
```
