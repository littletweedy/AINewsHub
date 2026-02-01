# AI News Hub - Backend Setup

This is your AI News Hub with a secure backend server to handle OpenAI API requests.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Then edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3000
```

### 3. Run the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

### 4. Access Your Application

Open your browser and go to:
```
http://localhost:3000
```

## 📁 Project Structure

```
ai-news-hub/
├── server.js           # Backend server (handles API calls)
├── package.json        # Node.js dependencies
├── .env               # Environment variables (create this)
├── .env.example       # Environment variables template
└── public/            # Frontend files
    ├── index.html     # Main HTML file
    ├── style.css      # Styles
    └── script.js      # Frontend JavaScript
```

## 🔧 API Endpoints

### POST /api/generate-news
Generate a new article
- Body: `{ category: string, tone: string }`
- Returns: OpenAI completion response

### POST /api/summarize
Summarize an article
- Body: `{ text: string }`
- Returns: OpenAI completion response

### GET /api/health
Health check endpoint
- Returns: `{ status: 'Server is running' }`

## 🛡️ Security Features

- ✅ API key stored securely on server (not exposed to browser)
- ✅ CORS enabled for local development
- ✅ Error handling for API failures
- ✅ Environment variables for configuration

## 🐛 Troubleshooting

**"Cannot find module" error:**
```bash
npm install
```

**"OpenAI API key not configured" error:**
- Make sure you created a `.env` file
- Check that your API key is correct
- Restart the server after adding the key

**Port already in use:**
- Change PORT in `.env` file
- Or kill the process using port 3000

**CORS errors:**
- Make sure you're accessing via `http://localhost:3000`
- Don't open the HTML file directly

## 📝 Notes

- Keep your `.env` file private (never commit it to Git)
- The `.gitignore` file should include `.env`
- For production deployment, use environment variables provided by your hosting service

## 🚀 Next Steps

1. Customize the article generation prompts in `server.js`
2. Add more API endpoints for additional features
3. Deploy to a hosting service (Heroku, Render, Railway, etc.)
4. Add authentication for multi-user support
5. Implement rate limiting for API calls
