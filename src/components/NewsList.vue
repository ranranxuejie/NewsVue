<template>
  <div class="news-list-container">
    <!-- 侧边栏 -->
    <aside class="news-sidebar">
      <div class="sidebar-section">
        <h3>新闻统计</h3>
        <div class="stats-item">
          <span class="stats-label">已加载新闻：</span>
          <span class="stats-value">{{ displayNews.length }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">总新闻数：</span>
          <span class="stats-value">{{ totalNews > 0 ? totalNews : '未知' }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">当前页码：</span>
          <span class="stats-value">{{ currentPage }}</span>
        </div>
        <div class="stats-item">
          <span class="stats-label">每页数量：</span>
          <span class="stats-value">{{ pageSize }}</span>
        </div>
      </div>
      <div class="sidebar-section">
        <h3>操作指南</h3>
        <ul class="guide-list">
          <li>点击新闻卡片查看详情</li>
          <li>点击"展示更多"加载下一页</li>
          <li>搜索关键词获取相关新闻</li>
        </ul>
      </div>
    </aside>
    
    <!-- 主内容区 -->
    <main class="news-main-content">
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
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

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
const pageSize = ref(15);
const totalNews = ref(0);
// 关键词检测定时器
const keywordCheckInterval = ref(null);
// 检测间隔（毫秒），可配置
const CHECK_INTERVAL = 3000; // 3秒
const displayTitle = computed(() => {
  return props.searchKeyword ? `${props.searchKeyword} 新闻搜索结果` : newsTitle.value;
});

// 计算要显示的新闻数据
const displayNews = computed(() => {
  // 当有搜索结果时，始终显示搜索结果，无论是否正在搜索
  // 这样在搜索过程中可以显示之前的结果，搜索完成后显示新结果
  return props.searchResults.length > 0 ? props.searchResults : (props.isSearching ? [] : newsList.value);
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
    
    // 启动关键词检测
    startKeywordCheck();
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
      response = await fetch(`http://localhost:3002/api/news/search?keyword=${encodeURIComponent(props.searchKeyword)}&count=15&page=${nextPage}`);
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
      response = await fetch(`http://localhost:3002/api/news?count=15&page=${nextPage}`);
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
    // 出错时也标记为已加载，避免一直显示加载状态
    const newsIndex = newsList.value.findIndex(news => news.id === newsId);
    if (newsIndex !== -1) {
      newsList.value[newsIndex].keywordsLoaded = true;
    }
  }
};

// 检查所有关键词是否已加载完成
const checkAllKeywordsLoaded = () => {
  // 检查所有新闻的关键词是否已加载完成
  const allLoaded = displayNews.value.every(news => news.keywordsLoaded);
  
  if (allLoaded) {
    // 所有关键词已加载完成，停止检测
    stopKeywordCheck();
    console.log('所有关键词已生成完成，刷新页面...');
    // 使用location.reload()刷新页面，确保所有数据都已更新
    // 为了避免页面闪烁，我们可以使用window.location.reload()，但会导致页面刷新
    // 或者，我们可以考虑使用更平滑的刷新方式，比如重新获取新闻数据
    // 这里我们选择重新获取新闻数据，这样可以避免页面闪烁
    fetchNews();
  }
};

// 开始关键词检测
const startKeywordCheck = () => {
  // 先停止现有的检测
  stopKeywordCheck();
  // 启动新的检测定时器
  keywordCheckInterval.value = setInterval(checkAllKeywordsLoaded, CHECK_INTERVAL);
  console.log(`关键词检测已启动，每隔${CHECK_INTERVAL/1000}秒检查一次`);
};

// 停止关键词检测
const stopKeywordCheck = () => {
  if (keywordCheckInterval.value) {
    clearInterval(keywordCheckInterval.value);
    keywordCheckInterval.value = null;
    console.log('关键词检测已停止');
  }
};

// 从后端API获取新闻数据
const fetchNews = async () => {
  try {
    console.log('Frontend: Starting to fetch news from backend API');
    const response = await fetch('http://localhost:3002/api/news?count=15&page=1');
    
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

// 监听搜索关键词变化，当关键词变化且isSearching为true时，重新调用搜索API
watch(() => props.searchKeyword, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    // 搜索关键词变化时，重置当前页码
    currentPage.value = 1;
    // 如果当前正在搜索，立即重新调用搜索API
    if (props.isSearching) {
      searchNews(newVal);
    }
  }
});

// 监听搜索结果变化
watch(() => props.searchResults, (newResults) => {
  if (newResults.length > 0) {
    // 搜索结果变化，启动关键词检测
    startKeywordCheck();
  }
}, { deep: true });

onMounted(() => {
  fetchNews();
  // 启动关键词检测
  startKeywordCheck();
});

// 组件销毁时停止检测
onUnmounted(() => {
  stopKeywordCheck();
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
  display: flex;
  gap: var(--space-6);
}

/* 侧边栏样式 */
.news-sidebar {
  width: 250px;
  background: var(--bg-primary);
  border-radius: var(--border-radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-md);
  height: fit-content;
  position: sticky;
  top: var(--space-8);
}

/* 主内容区样式 */
.news-main-content {
  flex: 1;
}

.sidebar-section {
  margin-bottom: var(--space-6);
}

.sidebar-section h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--border-color);
}

.stats-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--bg-secondary);
}

.stats-item:last-child {
  border-bottom: none;
}

.stats-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-weight: var(--font-medium);
}

.stats-value {
  font-size: var(--text-sm);
  color: var(--text-primary);
  font-weight: var(--font-bold);
  background: var(--bg-secondary);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--border-radius-full);
}

.guide-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.guide-list li {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding: var(--space-2) 0;
  position: relative;
  padding-left: var(--space-6);
  line-height: var(--line-height-relaxed);
}

.guide-list li::before {
  content: '•';
  color: var(--primary-color);
  font-weight: bold;
  position: absolute;
  left: 0;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .news-list-container {
    flex-direction: column;
    gap: var(--space-5);
  }
  
  .news-sidebar {
    width: 100%;
    position: static;
  }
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
  transition: all var(--transition-normal);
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

/* News Card Content */
.news-card-content {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

/* News Card Content without image */
.news-card-content.no-image {
  padding-top: var(--space-6);
}

/* News Meta */
.news-meta {
  margin-bottom: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* News Keywords */
.news-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

/* News Category/Keyword Tag */
.news-category {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: var(--border-radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  transition: all var(--transition-normal);
  border: 1px solid var(--border-color);
}

/* Extracted Keyword Tag */
.news-category.extracted-keyword {
  background-color: #e0f2fe;
  color: #0369a1;
  border-color: #bae6fd;
}

/* News Category Hover Effect */
.news-category:hover {
  background-color: var(--primary-light);
  color: var(--primary-color);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

/* News Date Container */
.news-date-container {
  margin-top: var(--space-2);
}

/* News Date */
.news-date {
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

/* News Card Title */
.news-card-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: var(--space-4) 0;
  line-height: var(--line-height-tight);
  transition: color var(--transition-normal);
}

/* News Card Excerpt */
.news-card-excerpt {
  color: var(--text-secondary);
  font-size: var(--text-base);
  line-height: var(--line-height-relaxed);
  margin-bottom: var(--space-5);
  flex-grow: 1;
}

/* News Author */
.news-author {
  color: var(--text-tertiary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  margin-top: var(--space-4);
  padding-top: var(--space-3);
  border-top: 1px solid var(--border-color);
}

/* Loading Keywords */
.loading-keywords {
  display: flex;
  align-items: center;
  padding: var(--space-1) var(--space-3);
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-full);
  border: 1px solid var(--border-color);
}

/* Load More Container */
.load-more-container {
  display: flex;
  justify-content: center;
  margin: var(--space-8) 0;
}

/* Load More Button */
.load-more-button {
  padding: var(--space-3) var(--space-8);
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius-full);
  font-size: var(--text-base);
  font-weight: var(--font-bold);
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

/* News Card Image */
.news-card-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
  background-color: var(--bg-secondary);
}

/* News Card Image */
.news-card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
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

/* Core Elements Responsive */
.news-top-elements {
  margin: var(--space-4) 0;
  padding: var(--space-5);
}

.top-elements-content ul {
  padding-left: var(--space-6);
}

/* Responsive adjustments */
@media (min-width: 1200px) {
  .news-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-7);
  }
}

@media (min-width: 992px) and (max-width: 1199px) {
  .news-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 768px) and (max-width: 991px) {
  .news-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-5);
  }
  
  .news-card-content {
    padding: var(--space-5);
  }
}

@media (max-width: 767px) {
  .news-list-container {
    padding: var(--space-5);
  }
  
  .news-list-container h2 {
    font-size: var(--text-2xl);
    margin-bottom: var(--space-4);
    text-align: center;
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
  
  /* Core Elements Mobile */
  .news-top-elements {
    margin: var(--space-3) 0;
    padding: var(--space-4);
  }
  
  .top-elements-label {
    font-size: var(--text-base);
    margin-bottom: var(--space-2);
  }
  
  .top-elements-content ul {
    padding-left: var(--space-5);
  }
  
  .top-elements-content li {
    font-size: var(--text-sm);
    margin: var(--space-1) 0;
  }
  
  /* Keywords Mobile */
  .news-keywords {
    gap: var(--space-1);
  }
  
  .news-category {
    padding: 0.25rem 0.625rem;
    font-size: var(--text-xs);
  }
}

@media (max-width: 480px) {
  .news-list-container {
    padding: var(--space-3);
  }
  
  .news-grid {
    gap: var(--space-3);
  }
  
  .news-card-image {
    height: 150px;
  }
  
  .news-card-title {
    font-size: var(--text-base);
  }
  
  .news-card-excerpt {
    font-size: var(--text-sm);
  }
  
  .load-more-button {
    padding: var(--space-3) var(--space-6);
    font-size: var(--text-sm);
    width: 100%;
    border-radius: var(--border-radius-xl);
  }
}

@media (max-width: 360px) {
  .news-list-container {
    padding: var(--space-2);
  }
  
  .news-card-content {
    padding: var(--space-3);
  }
  
  .news-card-image {
    height: 120px;
  }
  
  .news-card-title {
    font-size: var(--text-sm);
    line-height: var(--line-height-snug);
  }
  
  .news-card-excerpt {
    font-size: var(--text-xs);
    line-height: var(--line-height-relaxed);
  }
  
  .load-more-button {
    padding: var(--space-2) var(--space-5);
    font-size: var(--text-xs);
  }
  
  /* Loading Container Mobile */
  .loading-container,
  .error-message,
  .no-results {
    padding: var(--space-4);
    margin: var(--space-3) 0;
  }
  
  .loading-container p {
    font-size: var(--text-sm);
  }
}
</style>