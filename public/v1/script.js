// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// State management
let articles = [];
let currentFilter = 'all';

// DOM elements
const articlesContainer = document.getElementById('articles-container');
const loadingIndicator = document.getElementById('loading');
const categoryFilter = document.getElementById('category-filter');
const generateBtn = document.getElementById('generate-btn');
const categorySelect = document.getElementById('category-select');
const toneSelect = document.getElementById('tone-select');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadSavedArticles();
});

function setupEventListeners() {
  generateBtn.addEventListener('click', generateArticle);
  categoryFilter.addEventListener('change', filterArticles);
}

// Generate new article
async function generateArticle() {
  const category = categorySelect.value;
  const tone = toneSelect.value;

  if (!category) {
    showNotification('Please select a category', 'error');
    return;
  }

  showLoading(true);
  generateBtn.disabled = true;

  try {
    // Call our backend server instead of OpenAI directly
    const response = await fetch(`${API_BASE_URL}/generate-news`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ category, tone })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate article');
    }

    const data = await response.json();
    const articleText = data.choices[0].message.content;

    const article = {
      id: Date.now(),
      category: category,
      tone: tone,
      content: articleText,
      timestamp: new Date().toISOString(),
      saved: false
    };

    articles.unshift(article);
    saveArticles();
    displayArticles();
    showNotification('Article generated successfully!', 'success');

  } catch (error) {
    console.error('Error:', error);
    showNotification(error.message || 'Failed to generate article. Please try again.', 'error');
  } finally {
    showLoading(false);
    generateBtn.disabled = false;
  }
}

// Summarize article
async function summarizeArticle(articleId) {
  const article = articles.find(a => a.id === articleId);
  if (!article) return;

  showLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/summarize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: article.content })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to summarize article');
    }

    const data = await response.json();
    const summary = data.choices[0].message.content;

    showNotification('Summary: ' + summary, 'info', 8000);

  } catch (error) {
    console.error('Error:', error);
    showNotification('Failed to summarize article', 'error');
  } finally {
    showLoading(false);
  }
}

// Display articles
function displayArticles() {
  const filteredArticles = currentFilter === 'all' 
    ? articles 
    : articles.filter(a => a.category === currentFilter);

  if (filteredArticles.length === 0) {
    articlesContainer.innerHTML = `
      <div class="empty-state">
        <h3>No articles yet</h3>
        <p>Generate your first AI-powered news article!</p>
      </div>
    `;
    return;
  }

  articlesContainer.innerHTML = filteredArticles.map(article => `
    <article class="article-card ${article.saved ? 'saved' : ''}" data-id="${article.id}">
      <div class="article-header">
        <span class="category-badge ${article.category}">${article.category}</span>
        <span class="tone-badge">${article.tone}</span>
        <span class="timestamp">${formatTimestamp(article.timestamp)}</span>
      </div>
      <div class="article-content">
        ${formatArticleContent(article.content)}
      </div>
      <div class="article-actions">
        <button onclick="summarizeArticle(${article.id})" class="btn-action">
          📝 Summarize
        </button>
        <button onclick="toggleSave(${article.id})" class="btn-action ${article.saved ? 'active' : ''}">
          ${article.saved ? '⭐' : '☆'} ${article.saved ? 'Saved' : 'Save'}
        </button>
        <button onclick="shareArticle(${article.id})" class="btn-action">
          🔗 Share
        </button>
        <button onclick="deleteArticle(${article.id})" class="btn-action delete">
          🗑️ Delete
        </button>
      </div>
    </article>
  `).join('');
}

// Filter articles
function filterArticles() {
  currentFilter = categoryFilter.value;
  displayArticles();
}

// Toggle save
function toggleSave(articleId) {
  const article = articles.find(a => a.id === articleId);
  if (article) {
    article.saved = !article.saved;
    saveArticles();
    displayArticles();
    showNotification(
      article.saved ? 'Article saved!' : 'Article unsaved',
      article.saved ? 'success' : 'info'
    );
  }
}

// Delete article
function deleteArticle(articleId) {
  if (confirm('Are you sure you want to delete this article?')) {
    articles = articles.filter(a => a.id !== articleId);
    saveArticles();
    displayArticles();
    showNotification('Article deleted', 'info');
  }
}

// Share article
function shareArticle(articleId) {
  const article = articles.find(a => a.id === articleId);
  if (article) {
    const text = article.content.substring(0, 100) + '...';
    if (navigator.share) {
      navigator.share({
        title: 'AI Generated News',
        text: text,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(article.content);
      showNotification('Article copied to clipboard!', 'success');
    }
  }
}

// Local storage
function saveArticles() {
  localStorage.setItem('aiNewsArticles', JSON.stringify(articles));
}

function loadSavedArticles() {
  const saved = localStorage.getItem('aiNewsArticles');
  if (saved) {
    articles = JSON.parse(saved);
    displayArticles();
  }
}

// Utility functions
function formatArticleContent(content) {
  return content
    .split('\n')
    .filter(line => line.trim())
    .map(line => `<p>${line}</p>`)
    .join('');
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return date.toLocaleDateString();
}

function showLoading(show) {
  loadingIndicator.style.display = show ? 'flex' : 'none';
}

function showNotification(message, type = 'info', duration = 3000) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, duration);
}
