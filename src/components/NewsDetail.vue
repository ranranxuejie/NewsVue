<template>
  <div class="news-detail-container">
    <div class="news-detail-header">
      <button class="back-button" @click="goBack">← 返回列表</button>
    </div>
    
    <div class="news-detail-content">
      <div class="news-detail-image">
        <img :src="currentNews.image" :alt="currentNews.title" />
      </div>
      
      <div class="news-detail-meta">
          <!-- 仅显示动态提取的关键词 -->
          <div class="news-keywords">
            <span 
              v-for="(keyword, index) in extractedKeywords" 
              :key="'extracted-' + index" 
              class="news-category extracted-keyword"
            >
              {{ keyword }}
            </span>
            <!-- 显示关键词加载状态 -->
            <span v-if="!keywordsLoaded" class="loading-keywords">
              <span class="loading-dots"></span>
            </span>
          </div>
          <!-- 日期单独一行加粗显示 -->
          <div class="news-date-container">
            <strong class="news-date">{{ formatDate(currentNews.date, true) }}</strong>
          </div>
        </div>
      
      <h1 class="news-detail-title">{{ currentNews.title }}</h1>
      
      <div class="news-detail-author">{{ currentNews.author }}</div>
      
      <!-- AI 核心要点 -->
      <div v-if="currentNews.topElements && currentNews.topElements.length > 0" class="news-top-elements">
        <h3>核心要点</h3>
        <ul>
          <li v-for="(element, index) in currentNews.topElements" :key="index" v-if="element">
            {{ element }}
          </li>
        </ul>
      </div>
      
      <!-- AI 总结部分 -->
      <div class="news-summary-section">
        <button 
          class="summary-button" 
          @click="summarizeNews" 
          :disabled="summaryLoading"
        >
          <span v-if="summaryLoading">生成中...</span>
          <span v-else>{{ hasSummary ? '重新生成总结' : '生成AI总结' }}</span>
        </button>
        
        <div v-if="summary" class="news-summary">
          <h3>AI总结</h3>
          <p>{{ summary }}</p>
        </div>
      </div>
      
      <div class="news-detail-body">
        <p>{{ currentNews.content }}</p>
        <!-- 这里可以添加更多新闻内容，比如相关链接、引用等 -->
      </div>
      
      <div class="news-detail-footer">
        <div class="news-tags">
          <span class="tag">AI大模型</span>
          <span class="tag">GPT-4</span>
          <span class="tag">多模态</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// 新闻数据
const currentNews = ref({});
const isLoading = ref(false);
const error = ref(null);
const summary = ref('');
const summaryLoading = ref(false);
const hasSummary = ref(false);

// 提取的关键词
const extractedKeywords = ref([]);
const keywordsLoaded = ref(false);
// 关键词检测定时器
const keywordCheckInterval = ref(null);
// 检测间隔（毫秒），可配置
const CHECK_INTERVAL = 3000; // 3秒

// 格式化日期函数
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

const goBack = () => {
  // 这里可以添加路由返回逻辑，暂时使用alert
  alert('返回新闻列表');
};

// 异步提取新闻关键词
const extractNewsKeywords = async () => {
  try {
    // 调用关键词提取API
    const response = await fetch('http://localhost:3002/api/extract-keywords', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ newsSummary: currentNews.value.content })
    });
    
    if (!response.ok) {
      throw new Error('Failed to extract keywords');
    }
    
    const data = await response.json();
    extractedKeywords.value = data.keywords;
    keywordsLoaded.value = true;
    // 关键词加载完成，停止检测
    stopKeywordCheck();
  } catch (error) {
    console.error('Error extracting keywords:', error);
    // 出错时也标记为已加载，避免一直显示加载状态
    keywordsLoaded.value = true;
    // 关键词加载完成（出错），停止检测
    stopKeywordCheck();
  }
};

// 检查关键词是否已加载完成
const checkKeywordsLoaded = () => {
  // 检查关键词是否已加载完成
  if (keywordsLoaded.value) {
    // 关键词已加载完成，停止检测
    stopKeywordCheck();
    console.log('关键词已生成完成，刷新页面...');
    // 使用location.reload()刷新页面，确保所有数据都已更新
    // 为了避免页面闪烁，我们可以使用window.location.reload()，但会导致页面刷新
    // 或者，我们可以考虑使用更平滑的刷新方式，比如重新获取新闻数据
    // 这里我们选择重新获取新闻数据，这样可以避免页面闪烁
    fetchNewsDetail();
  }
};

// 开始关键词检测
const startKeywordCheck = () => {
  // 先停止现有的检测
  stopKeywordCheck();
  // 启动新的检测定时器
  keywordCheckInterval.value = setInterval(checkKeywordsLoaded, CHECK_INTERVAL);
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
// 获取新闻详情
const fetchNewsDetail = async () => {
  // 假设从路由获取id，这里使用默认id=1
  const id = 1;
  isLoading.value = true;
  error.value = null;
  
  // 重置关键词状态
  extractedKeywords.value = [];
  keywordsLoaded.value = false;

  try {
    // 调用后端API获取新闻详情
    const response = await fetch(`http://localhost:3002/api/news/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch news detail');
    }
    
    const data = await response.json();
    currentNews.value = data;
    
    // 提取关键词
    extractNewsKeywords();
    
    // 启动关键词检测
    startKeywordCheck();
  } catch (error) {
    error.value = error.message;
    console.error('Error fetching news detail:', error);
    // 出错时也标记关键词为已加载，避免一直显示加载状态
    keywordsLoaded.value = true;
    // 停止检测
    stopKeywordCheck();
  } finally {
    isLoading.value = false;
  }
};

// 调用后端API生成新闻总结
const summarizeNews = async () => {
  summaryLoading.value = true;
  try {
    const response = await fetch('http://localhost:3001/api/summarize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        newsContent: currentNews.value.content
      })
    });
    
    const data = await response.json();
    summary.value = data.summary;
    hasSummary.value = true;
  } catch (error) {
    console.error('Error summarizing news:', error);
    summary.value = '生成总结失败，请稍后重试';
  } finally {
    summaryLoading.value = false;
  }
};

onMounted(() => {
  fetchNewsDetail();
});

// 组件销毁时停止检测
onUnmounted(() => {
  stopKeywordCheck();
});
</script>

<style scoped>
.news-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.news-detail-header {
  margin-bottom: 2rem;
}

.back-button {
  background: #3182ce;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-button:hover {
  background: #2b6cb0;
  transform: translateY(-1px);
}

.news-detail-content {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 2rem;
}

.news-detail-image {
  width: 100%;
  height: 400px;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.news-detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.news-detail-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin: 1rem 0;
  font-size: 0.875rem;
  color: #64748b;
}

.news-date-container {
  margin-top: 0.25rem;
  width: 100%;
}

.news-keywords {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.news-category {
  background: #3182ce;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.extracted-keyword {
  background: #48bb78;
  animation: fadeIn 0.5s ease-in;
}

/* 关键词加载状态样式 */
.loading-keywords {
  display: inline-block;
  margin-left: 0.5rem;
  vertical-align: middle;
}

.loading-dots {
  display: inline-block;
  width: 20px;
  height: 8px;
  background-image: radial-gradient(circle, #cbd5e0 1px, transparent 1px);
  background-size: 6px 6px;
  background-repeat: no-repeat;
  background-position: center;
  animation: loadingDots 1.5s infinite;
}

@keyframes loadingDots {
  0% { background-image: radial-gradient(circle, #cbd5e0 1px, transparent 1px), radial-gradient(circle, transparent 1px, transparent 1px), radial-gradient(circle, transparent 1px, transparent 1px); }
  33% { background-image: radial-gradient(circle, #94a3b8 1px, transparent 1px), radial-gradient(circle, #cbd5e0 1px, transparent 1px), radial-gradient(circle, transparent 1px, transparent 1px); }
  66% { background-image: radial-gradient(circle, #94a3b8 1px, transparent 1px), radial-gradient(circle, #94a3b8 1px, transparent 1px), radial-gradient(circle, #cbd5e0 1px, transparent 1px); }
  100% { background-image: radial-gradient(circle, #64748b 1px, transparent 1px), radial-gradient(circle, #64748b 1px, transparent 1px), radial-gradient(circle, #64748b 1px, transparent 1px); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.news-date {
  color: #718096;
}

.news-detail-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1a202c;
  margin-bottom: 1rem;
  line-height: 1.2;
}

.news-detail-author {
  color: #718096;
  font-size: 0.875rem;
  font-style: italic;
  margin-bottom: 2rem;
}

.news-detail-body {
  color: #4a5568;
  line-height: 1.8;
  font-size: 1.125rem;
  margin-bottom: 2rem;
}

.news-detail-body p {
  margin-bottom: 1.5rem;
}

.news-detail-footer {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.news-tags {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.tag {
  background: #edf2f7;
  color: #4a5568;
  padding: 0.375rem 0.875rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
}

/* 核心要点样式 */
.news-top-elements {
  background-color: #f8f9fa;
  border-left: 4px solid #007bff;
  padding: 15px;
  margin: 20px 0;
  border-radius: 4px;
}

.news-top-elements h3 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2em;
}

.news-top-elements ul {
  margin: 10px 0 0 0;
  padding-left: 25px;
}

.news-top-elements li {
  margin: 8px 0;
  line-height: 1.6;
  color: #4a5568;
}

/* AI 总结部分样式 */
.news-summary-section {
  margin: 2rem 0;
  padding: 1.5rem;
  background-color: #f7fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.summary-button {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  margin-bottom: 20px;
  transition: background-color 0.3s ease;
}

.summary-button:hover {
  background-color: #45a049;
}

.summary-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.news-summary {
  margin-top: 1.5rem;
  padding: 1.5rem;
  background-color: white;
  border-radius: 6px;
  border-left: 4px solid #3182ce;
}

.news-summary h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 1rem;
}

.news-summary p {
  color: #4a5568;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .news-detail-container {
    padding: 1rem;
  }
  
  .news-detail-content {
    padding: 1.5rem;
  }
  
  .news-detail-image {
    height: 250px;
  }
  
  .news-detail-title {
    font-size: 1.8rem;
  }
  
  .news-detail-body {
    font-size: 1rem;
  }
}
</style>