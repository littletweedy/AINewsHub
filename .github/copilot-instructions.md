# Copilot Instructions for AI News Hub

## Project Overview
- **AI News Hub** is a Node.js/Express backend serving a frontend for AI developer news aggregation.
- The backend fetches real news articles using News API (requires `NEWS_API_KEY` in `.env`).
- Frontend is served from the `public/` directory and interacts with backend via REST API.
- There is a legacy version in `public/v1/` with slightly different frontend logic.

## Key Files & Structure
- `server.js`: Main Express server, API endpoints, News API integration, serves static frontend.
- `public/index.html`, `public/script.js`: Main frontend UI and logic.
- `public/v1/index.html`, `public/v1/script.js`: Legacy frontend (uses `/generate-news` and `/summarize` endpoints).
- `.env`: Store API keys and config (never commit).
- `package.json`: Defines dependencies and scripts (`start`, `dev`).

## Developer Workflows
- **Install dependencies:** `npm install`
- **Start server (dev):** `npm run dev` (uses `nodemon`)
- **Start server (prod):** `npm start`
- **Environment setup:** Copy `.env.example` to `.env` and set `NEWS_API_KEY` and `PORT`.
- **Frontend access:** Open `http://localhost:3000` in browser.

## API Endpoints
- `POST /api/generate-news`: Fetches news articles by category/tone (see `server.js` for supported categories).
- `GET /api/health`: Health check.
- `POST /api/summarize`: (Legacy, used by v1 frontend).

## Patterns & Conventions
- **Categories** for news are mapped in `server.js` (`categoryQueries`).
- **Frontend** uses localStorage for article persistence and filtering.
- **Error handling:** API errors are returned as JSON with `error` and `details` fields.
- **CORS** is enabled for local development.
- **Static files** are served from `public/`.
- **Legacy v1 frontend** expects OpenAI-like responses for `/generate-news` and `/summarize`.

## Integration Points
- **News API**: Requires valid API key in `.env`.
- **OpenAI API**: Mentioned in README, but not currently used in main backend logic.

## Project-Specific Advice
- Always check `server.js` for supported categories and API logic before adding new endpoints.
- Keep `.env` private and never commit API keys.
- Use the main frontend (`public/`) unless maintaining legacy (`public/v1/`).
- For new features, follow the REST API pattern and update both backend and frontend as needed.

## Example: Adding a New Category
1. Add to `categoryQueries` in `server.js`.
2. Update category dropdowns in `public/index.html` and `public/script.js`.
3. Ensure frontend and backend agree on category values.

---
For questions or unclear conventions, review `README.md` and `server.js` for current practices.
