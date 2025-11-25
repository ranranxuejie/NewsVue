<template>
  <div class="news-list-container">
    <h2>{{ displayTitle }}</h2>
    <div v-if="loading || isSearching" class="loading-container">
      <div class="loading-spinner"></div>
      <p>{{ isSearching ? `正在搜索"${searchKeyword}"的新闻...` : '加载新闻中...' }}</p>
    </div>
    <div v-else-if="error" class="error-message">
      <p>{{ error }}</p>
    </div>
    <div v-else class="news-grid">
      <div
        v-for="news in displayNews"
        :key="news.id"
        class="news-card"
        @click="viewNews(news)"
      >
        <div v-if="news.image" class="news-card-image">
          <img :src="news.image" :alt="news.title" />
        </div>
        <div class="news-card-content" :class="{ 'no-image': !news.image }">
          <div class="news-meta">
            <!-- 仅显示动态提取的关键词 -->
            <div class="news-keywords">
              <span 
                v-for="(keyword, index) in news.extractedKeywords" 
                :key="'extracted-' + index" 
                class="news-category extracted-keyword"
              >
                {{ keyword }}
              </span>
              <!-- 显示关键词加载状态 -->
              <span v-if="!news.keywordsLoaded" class="loading-keywords">
                <span class="loading-dots"></span>
              </span>
            </div>
            <!-- 日期单独一行加粗显示 -->
            <div class="news-date-container">
              <strong class="news-date">{{ formatDate(news.date, true) }}</strong>
            </div>
          </div>
          <!-- AI-generated Top Elements -->
          <div v-if="news.topElements && news.topElements.length > 0" class="news-top-elements">
            <div class="top-elements-label">核心要点：</div>
            <div class="top-elements-content">
              <ul>
                <li v-for="(element, index) in news.topElements" :key="index" v-if="element">
                  {{ element }}
                </li>
              </ul>
            </div>
          </div>
          <h3 class="news-card-title">{{ news.title }}</h3>
          <p class="news-card-excerpt">{{ news.content.substring(0, 100) }}...</p>
          <div class="news-author">{{ news.author }}</div>
        </div>
      </div>
      <div v-if="displayNews.length === 0" class="no-results">
        <p>没有找到相关新闻</p>
      </div>
    </div>
    <div v-if="!loading && !error && displayNews.length > 0" class="load-more-container">
      <button 
        class="load-more-button" 
        @click="loadMoreNews" 
        :disabled="isLoadingMore"
      >
        <span v-if="isLoadingMore" class="loading-spinner small"></span>
        {{ isLoadingMore ? '加载中...' : '展示更多' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';

// 接收父组件传递的props
const props = defineProps({
  searchKeyword: {
    type: String,
    default: ''
  },
  searchResults: {
    type: Array,
    default: () => []
  },
  isSearching: {
    type: Boolean,
    default: false
  }
});

// 定义事件
const emit = defineEmits(['search-completed', 'load-more']);

const newsList = ref([]);
const loading = ref(true);
const error = ref(null);
const newsTitle = ref('AI大模型新闻');
const isLoadingMore = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const totalNews = ref(0);
const displayTitle = computed(() => {
  return props.searchKeyword ? `${props.searchKeyword} 新闻搜索结果` : newsTitle.value;
});

// 计算要显示的新闻数据
const displayNews = computed(() => {
  return props.isSearching ? [] : (props.searchResults.length > 0 ? props.searchResults : newsList.value);
});

// 计算是否还有更多新闻可以加载
const hasMoreNews = computed(() => {
  const currentCount = displayNews.value.length;
  // 如果totalNews.value为0，表示还没有获取到总新闻数，应该允许尝试加载
  // 否则，检查当前显示的新闻数量是否小于总新闻数量
  return totalNews.value === 0 || currentCount < totalNews.value;
});

// 跳转到新闻详情页
const viewNews = (news) => {
  // 跳转到新闻的URL
  if (news.url && news.url.trim() !== '') {
    console.log('Opening URL:', news.url);
    window.open(news.url, '_blank');
  } else {
    console.error('No URL available for news:', news.id, news.title);
    console.log('News object:', news);
    alert('该新闻没有可用的URL');
  }
};

// 格式化日期
const formatDate = (dateString, includeTime = false) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  };
  
  if (includeTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  
  return date.toLocaleString('zh-CN', options);
};

// 调用后端搜索API
const searchNews = async (keyword) => {
  if (!keyword.trim()) return;
  
  loading.value = true;
  error.value = null;
  
  try {
    const response = await fetch(`http://localhost:3002/api/news/search?keyword=${encodeURIComponent(keyword)}&count=10&page=1`);
    if (!response.ok) {
      throw new Error('Failed to search news');
    }
    
    const result = await response.json();
    const data = result.news || [];
    console.log('Search results:', data);
    
    // 转换数据格式以适配组件
    const formattedNews = data.map(news => ({
      id: news.id,
      title: news.title,
      content: news.summary,
      url: news.url || '', // 保留新闻的原始URL
      image: news.image || '', // 不使用占位图片，只使用实际存在的图片
      category: Array.isArray(news.category) ? news.category : [news.category],
      date: news.time,
      author: news.source,
      extractedKeywords: [],
      keywordsLoaded: false
    }));
    
    // 触发搜索完成事件，将结果传递给父组件
    emit('search-completed', formattedNews);
  } catch (err) {
    error.value = err.message;
    console.error('Error searching news:', err);
    emit('search-completed', []);
  } finally {
    loading.value = false;
  }
};

// 加载更多新闻
const loadMoreNews = async () => {
  if (isLoadingMore.value) return;
  
  isLoadingMore.value = true;
  error.value = null; // 清除之前的错误
  const nextPage = currentPage.value + 1;
  
  try {
    let response;
    let data;
    let result;
    
    if (props.searchKeyword) {
      // 如果是搜索结果，请求更多搜索结果
      response = await fetch(`http://localhost:3002/api/news/search?keyword=${encodeURIComponent(props.searchKeyword)}&count=10&page=${nextPage}`);
      if (!response.ok) {
        throw new Error('Failed to load more search results');
      }
      result = await response.json();
      data = result.news || [];
      
      // 更新总新闻数
      totalNews.value = result.total || totalNews.value;
      
      // 转换数据格式
      const formattedNews = data.map(news => ({
        id: news.id,
        title: news.title,
        content: news.summary,
        url: news.url || '', // 保留新闻的原始URL
        image: news.image || '',
        category: Array.isArray(news.category) ? news.category : [news.category],
        date: news.time,
        author: news.source,
        extractedKeywords: [],
        keywordsLoaded: false
      }));
      
      // 触发加载更多事件，将新数据传递给父组件
      emit('load-more', formattedNews);
      
      // 增加当前页码，无论是否有数据返回
      currentPage.value = nextPage;
    } else {
      // 如果是初始新闻，请求更多新闻
      response = await fetch(`http://localhost:3002/api/news?count=10&page=${nextPage}`);
      if (!response.ok) {
        throw new Error('Failed to load more news');
      }
      result = await response.json();
      data = result.news || [];
      
      // 更新总新闻数
      totalNews.value = result.total || totalNews.value;
      
      // 转换数据格式
      const formattedNews = data.map(news => ({
        id: news.id,
        title: news.title,
        content: news.summary,
        url: news.url || '', // 保留新闻的原始URL
        image: news.image || '',
        category: Array.isArray(news.category) ? news.category : [news.category],
        date: news.time,
        author: news.source
      }));
      
      // 将新新闻追加到现有列表 - 第一阶段：加载完整内容
      const newNews = formattedNews.map(news => ({
        ...news,
        extractedKeywords: [],
        keywordsLoaded: false
      }));
      newsList.value = [...newsList.value, ...newNews];
      
      // 第二阶段：异步提取新添加新闻的关键词
      newNews.forEach(news => {
        extractNewsKeywords(news.id, news.content);
      });
      
      // 增加当前页码，无论是否有数据返回
      currentPage.value = nextPage;
    }
  } catch (err) {
    error.value = `加载更多新闻失败：${err.message}`;
    console.error('Error loading more news:', err);
    // 在UI上显示错误消息，让用户知道加载失败
    alert(`加载更多新闻失败：${err.message}`);
  } finally {
    isLoadingMore.value = false;
  }
};

// 异步提取新闻关键词
const extractNewsKeywords = async (newsId, newsContent) => {
  try {
    // 调用关键词提取API
    const response = await fetch('http://localhost:3002/api/extract-keywords', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ newsSummary: newsContent })
    });
    
    if (!response.ok) {
      throw new Error('Failed to extract keywords');
    }
    
    const data = await response.json();
    
    // 更新对应新闻的关键词
    const newsIndex = newsList.value.findIndex(news => news.id === newsId);
    if (newsIndex !== -1) {
      newsList.value[newsIndex].extractedKeywords = data.keywords;
      newsList.value[newsIndex].keywordsLoaded = true;
    }
  } catch (error) {
    console.error(`Error extracting keywords for news ${newsId}:`, error);
  }
};

// 从后端API获取新闻数据
const fetchNews = async () => {
  try {
    console.log('Frontend: Starting to fetch news from backend API');
    const response = await fetch('http://localhost:3002/api/news?count=10&page=1');
    
    console.log('Frontend: Backend API response status:', response.status);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Frontend: Raw API response:', data);
    console.log('Frontend: Response type:', typeof data);
    console.log('Frontend: Response has news property:', 'news' in data);
    console.log('Frontend: Response has total property:', 'total' in data);
    
    // 更新totalNews（如果API返回了总数量）
    // 注意：这里假设API返回的是一个包含total字段的对象，或者直接返回新闻数组
    // 如果API返回的是对象，使用data.total；否则，假设总数量大于当前获取的数量
    if (data && typeof data === 'object' && 'total' in data) {
      totalNews.value = data.total;
      console.log('Frontend: Updated totalNews to:', totalNews.value);
    }
    
    // 获取新闻数组（如果API返回的是对象，使用data.news；否则，直接使用data）
    const newsArray = data && typeof data === 'object' && 'news' in data ? data.news : data;
    console.log('Frontend: Using newsArray with length:', newsArray.length);
    
    // 转换数据结构以适配组件 - 第一阶段：加载完整内容
    newsList.value = newsArray.map(news => ({
      id: news.id,
      title: news.title,
      content: news.summary,
      url: news.url || '', // 保留新闻的原始URL
      image: news.image || '', // 不使用占位图片，只使用实际存在的图片
      category: Array.isArray(news.category) ? news.category : [news.category],
      date: news.time,
      author: news.source,
      extractedKeywords: [], // 添加提取的关键词字段
      keywordsLoaded: false // 添加关键词加载状态
    }));
    
    // 第二阶段：异步提取关键词
    newsList.value.forEach(news => {
      extractNewsKeywords(news.id, news.content);
    });
  } catch (error) {
    console.error('Frontend: Error fetching news from backend API:', error);
    // 如果API请求失败，尝试从本地JSON文件获取数据
    try {
      console.log('Frontend: Trying to fetch news from crawled file as fallback');
      const response = await fetch('/crawled_news.json', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Frontend: Successfully fetched', data.length, 'news articles from crawled file as fallback');
        
        // 转换数据结构以适配组件
        newsList.value = data.map(news => ({
          id: news.id,
          title: news.title,
          content: news.summary,
          url: news.url || '', // 保留新闻的原始URL
          image: news.image || '', // 不使用占位图片，只使用实际存在的图片
          category: Array.isArray(news.category) ? news.category : [news.category],
          date: news.time,
          author: news.source,
          extractedKeywords: [],
          keywordsLoaded: false
        }));
        
        // 异步提取关键词
        newsList.value.forEach(news => {
          extractNewsKeywords(news.id, news.content);
        });
      }
    } catch (localError) {
      console.error('Frontend: Error fetching news from crawled file as fallback:', localError);
    }
  } finally {
    loading.value = false;
    console.log('Frontend: Fetch news process completed');
  }
};

// 监听搜索状态变化
watch(() => props.isSearching, (newVal) => {
  if (newVal) {
    // 当搜索状态变为true时，调用搜索API
    searchNews(props.searchKeyword);
  }
});

// 监听搜索关键词变化，重置分页状态
watch(() => props.searchKeyword, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    // 搜索关键词变化时，重置当前页码
    currentPage.value = 1;
  }
});

onMounted(() => {
  fetchNews();
});
</script>

<style scoped>
/* Add animation keyframes at the beginning of the style block */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Loading spinner */
.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--border-color);
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto var(--space-4);
}

.loading-spinner.small {
  width: 24px;
  height: 24px;
  margin-right: var(--space-2);
  margin-bottom: 0;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container, .error-message, .no-results {
  text-align: center;
  padding: var(--space-8);
  background-color: var(--bg-primary);
  border-radius: var(--border-radius-2xl);
  margin: var(--space-6) 0;
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.loading-container {
  color: var(--text-secondary);
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.error-message {
  color: #dc2626;
  background-color: #fef2f2;
  border: 1px solid #fee2e2;
  padding: var(--space-6);
}

.error-message p {
  margin: 0;
  font-weight: var(--font-medium);
}

/* Loading dots animation */
.loading-dots {
  display: inline-block;
  position: relative;
  width: 16px;
  height: 4px;
  margin-left: var(--space-1);
}

.loading-dots:after {
  content: ' ';
  display: block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--text-secondary);
  animation: loading-dots 1.4s infinite ease-in-out both;
}

@keyframes loading-dots {
  0%, 80%, 100% { 
    box-shadow: 0 0; 
    height: 4px; 
    width: 4px;
  } 
  40% { 
    box-shadow: 0 -6px 0 0 var(--text-secondary);
    height: 6px; 
    width: 4px;
  } 
}

/* News List Container */
.news-list-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-8);
  font-family: inherit;
}

/* News Title */
.news-list-container h2 {
  font-size: var(--text-3xl);
  font-weight: var(--font-extrabold);
  color: var(--text-primary);
  margin-bottom: var(--space-6);
  line-height: var(--line-height-tight);
}

/* Core Elements Styles */
.news-top-elements {
  margin: var(--space-4) 0;
  padding: var(--space-5);
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-xl);
  font-size: var(--text-base);
  border-left: 4px solid var(--primary-color);
}

.top-elements-label {
  font-weight: var(--font-bold);
  color: var(--primary-color);
  margin-bottom: var(--space-3);
  font-size: var(--text-lg);
}

.top-elements-content ul {
  list-style-type: disc;
  padding-left: var(--space-6);
  margin: 0;
}

.top-elements-content li {
  margin: var(--space-2) 0;
  color: var(--text-secondary);
  line-height: var(--line-height-relaxed);
  font-weight: var(--font-medium);
}

/* News Grid */
.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-6);
  margin-bottom: var(--space-8);
}

/* News Card */
.news-card {
  background-color: var(--bg-primary);
  border-radius: var(--border-radius-2xl);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
  cursor: pointer;
  border: 1px solid var(--border-color);
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.6s ease-out both;
  opacity: 0;
}

/* Add staggered animation delays for news cards */
.news-card:nth-child(1) { animation-delay: 0.1s; }
.news-card:nth-child(2) { animation-delay: 0.2s; }
.news-card:nth-child(3) { animation-delay: 0.3s; }
.news-card:nth-child(4) { animation-delay: 0.4s; }
.news-card:nth-child(5) { animation-delay: 0.5s; }
.news-card:nth-child(6) { animation-delay: 0.6s; }
.news-card:nth-child(7) { animation-delay: 0.7s; }
.news-card:nth-child(8) { animation-delay: 0.8s; }
.news-card:nth-child(9) { animation-delay: 0.9s; }
.news-card:nth-child(10) { animation-delay: 1s; }

/* Enhance hover effect */
.news-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-2xl);
  border-color: var(--primary-color);
  transition: all 0.3s ease-out;
}

/* Update image hover effect */
.news-card:hover .news-card-image img {
  transform: scale(1.1);
}

/* Add animation to news category tags */
.news-category {
  animation: fadeIn 0.4s ease-out forwards;
  opacity: 0;
  transform: translateY(10px);
}

.news-category:nth-child(1) { animation-delay: 0.2s; }
.news-category:nth-child(2) { animation-delay: 0.3s; }
.news-category:nth-child(3) { animation-delay: 0.4s; }
.news-category:nth-child(4) { animation-delay: 0.5s; }
.news-category:nth-child(5) { animation-delay: 0.6s; }

/* Enhance load more button animations */
.load-more-button {
  animation: fadeIn 0.8s ease-out 0.5s both;
}

.load-more-button:hover:not(:disabled) {
  background-color: var(--primary-hover);
  transform: translateY(-3px) scale(1.02);
  box-shadow: var(--shadow-xl);
}

.load-more-button:disabled {
  animation: pulse 1.5s infinite;
}

/* Add animation to core elements */
.news-top-elements {
  animation: slideUp 0.8s ease-out 0.3s both;
}

.top-elements-content li {
  animation: fadeIn 0.5s ease-out both;
}

.top-elements-content li:nth-child(1) { animation-delay: 0.4s; }
.top-elements-content li:nth-child(2) { animation-delay: 0.5s; }
.top-elements-content li:nth-child(3) { animation-delay: 0.6s; }
.top-elements-content li:nth-child(4) { animation-delay: 0.7s; }
.top-elements-content li:nth-child(5) { animation-delay: 0.8s; }

/* Add animation to title */
.news-list-container h2 {
  animation: fadeIn 0.8s ease-out 0.2s both;
}

/* Update loading container animation */
.loading-container {
  animation: fadeIn 0.6s ease-out;
}

.error-message {
  animation: fadeIn 0.6s ease-out;
}

.no-results {
  animation: fadeIn 0.8s ease-out both;
}

.no-results p {
  font-size: var(--text-lg);
  font-weight: var(--font-medium);
  margin: 0;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .news-list-container {
    padding: var(--space-4);
  }
  
  .news-list-container h2 {
    font-size: var(--text-2xl);
    margin-bottom: var(--space-4);
  }
  
  .news-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
  
  .news-card {
    border-radius: var(--border-radius-xl);
  }
  
  .news-card-content {
    padding: var(--space-4);
  }
  
  .news-card-content.no-image {
    padding: var(--space-5);
  }
  
  .news-card-image {
    height: 180px;
  }
  
  .news-card-title {
    font-size: var(--text-lg);
  }
}

@media (max-width: 480px) {
  .news-list-container {
    padding: var(--space-3);
  }
  
  .news-grid {
    gap: var(--space-3);
  }
  
  .load-more-button {
    padding: var(--space-3) var(--space-6);
    font-size: var(--text-sm);
  }
}
</style>