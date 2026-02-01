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

  console.log('Fetching news with:', { category, tone });

  showLoading(true);
  generateBtn.disabled = true;

  try {
    // Call our backend server to fetch real news
    const response = await fetch(`${API_BASE_URL}/generate-news`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ category, tone })
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error response:', errorData);
      throw new Error(errorData.error || 'Failed to fetch news');
    }

    const data = await response.json();
    console.log('Success! Received data:', data);
    
    if (!data.articles || data.articles.length === 0) {
      showNotification(data.message || 'No articles found. Try a different category!', 'info');
      return;
    }

    // Add all fetched articles (they're already sorted by newest first from the API)
    let addedCount = 0;
    data.articles.forEach(randomArticle => {
      // Skip articles without titles or descriptions
      if (!randomArticle.title || randomArticle.title === '[Removed]') return;
      
      const article = {
        id: Date.now() + addedCount, // Unique ID for each article
        category: category,
        tone: tone,
        title: randomArticle.title,
        description: randomArticle.description || '',
        content: randomArticle.content || randomArticle.description || 'No content available',
        author: randomArticle.author || 'Unknown',
        source: randomArticle.source.name,
        url: randomArticle.url,
        urlToImage: randomArticle.urlToImage,
        publishedAt: randomArticle.publishedAt,
        timestamp: new Date().toISOString(),
        saved: false
      };

      articles.unshift(article);
      addedCount++;
    });

    saveArticles();
    displayArticles();
    showNotification(`${addedCount} article${addedCount !== 1 ? 's' : ''} fetched successfully!`, 'success');

  } catch (error) {
    console.error('Error:', error);
    showNotification(error.message || 'Failed to fetch news. Please try again.', 'error');
  } finally {
    showLoading(false);
    generateBtn.disabled = false;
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
        <p>Fetch your first real AI tooling news article!</p>
      </div>
    `;
    return;
  }

  articlesContainer.innerHTML = filteredArticles.map(article => `
    <article class="article-card ${article.saved ? 'saved' : ''}" data-id="${article.id}">
      ${article.urlToImage ? `<img src="${article.urlToImage}" alt="${article.title}" class="article-image" onerror="this.style.display='none'">` : ''}
      <div class="article-header">
        <span class="category-badge ${article.category}">${article.category}</span>
        <span class="tone-badge">${article.source || 'News'}</span>
        <span class="timestamp">${formatTimestamp(article.publishedAt || article.timestamp)}</span>
      </div>
      <div class="article-content">
        <h2 class="article-title">${article.title || 'Untitled'}</h2>
        ${article.author ? `<p class="article-author">By ${article.author}</p>` : ''}
        ${article.description ? `<p class="article-description">${article.description}</p>` : ''}
        ${article.content ? `<p>${article.content.substring(0, 200)}...</p>` : ''}
      </div>
      <div class="article-actions">
        ${article.url ? `<a href="${article.url}" target="_blank" class="btn-action">📖 Read Full Article</a>` : ''}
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

// Share article
function shareArticle(articleId) {
  const article = articles.find(a => a.id === articleId);
  if (article) {
    const text = article.title + '\n' + (article.url || '');
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.description || article.title,
        url: article.url
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showNotification('Article link copied to clipboard!', 'success');
    }
  }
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
