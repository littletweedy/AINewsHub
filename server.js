const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve your frontend files

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// News fetching endpoint using News API
app.post('/api/generate-news', async (req, res) => {
  try {
    const { category, tone } = req.body;

    if (!process.env.NEWS_API_KEY) {
      return res.status(500).json({ 
        error: 'News API key not configured. Please set NEWS_API_KEY in .env file' 
      });
    }

    // Map our categories to search queries
    const categoryQueries = {
      'all-tools': 'AI tools OR artificial intelligence developer tools',
      'claude-code': 'Claude Code OR Anthropic Claude developer',
      'github-cli': 'GitHub CLI OR GitHub command line',
      'copilot': 'GitHub Copilot',
      'cursor': 'Cursor IDE OR Cursor AI editor',
      'openai-api': 'OpenAI API',
      'anthropic-api': 'Anthropic API OR Claude API',
      'langchain': 'LangChain framework',
      'huggingface': 'HuggingFace OR Hugging Face',
      'jupyter': 'Jupyter AI OR JupyterLab AI',
      'vscode-extensions': 'VS Code AI extensions OR Visual Studio Code AI'
    };

    const searchQuery = categoryQueries[category] || categoryQueries['all-tools'];
    
    // Calculate date from 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0];
    
    // Fetch from News API - get up to 20 articles from the last 30 days, sorted by newest first
    const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchQuery)}&language=en&sortBy=publishedAt&from=${fromDate}&pageSize=20&apiKey=${process.env.NEWS_API_KEY}`;
    
    const response = await fetch(newsApiUrl);

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({ 
        error: errorData.message || 'News API request failed' 
      });
    }

    const data = await response.json();
    
    if (!data.articles || data.articles.length === 0) {
      return res.json({ 
        articles: [],
        message: 'No recent articles found for this topic. Try a different category!'
      });
    }

    // Return the articles
    res.json({ 
      articles: data.articles,
      totalResults: data.totalResults
    });

  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ 
      error: 'Failed to fetch news articles',
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📰 AI News Hub backend is ready!`);
  console.log(`Using News API for real-time news`);
});
