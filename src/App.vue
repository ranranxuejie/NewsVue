<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">新闻搜索平台</h1>
      <div class="search-container">
        <input
          type="text"
          v-model="searchKeyword"
          @keyup.enter="handleSearch"
          placeholder="输入关键词搜索新闻..."
          class="search-input"
        />
        <button @click="handleSearch" class="search-button">
          搜索
        </button>
      </div>
    </header>
    <main class="app-main">
      <NewsList
        :search-keyword="searchKeyword"
        :search-results="searchResults"
        :is-searching="isSearching"
        @search-completed="handleSearchCompleted"
        @load-more="handleLoadMore"
      />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import NewsList from './components/NewsList.vue';

const searchKeyword = ref('');
const searchResults = ref([]);
const isSearching = ref(false);

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    alert('请输入搜索关键词');
    return;
  }
  
  // 重新搜索时清空当前结果
  searchResults.value = [];
  // 先设置为false，再设置为true，确保触发watch监听
  isSearching.value = false;
  // 使用nextTick确保状态更新后再触发搜索
  setTimeout(() => {
    isSearching.value = true;
  }, 0);
};

const handleSearchCompleted = (results) => {
  searchResults.value = results;
  isSearching.value = false;
};

const handleLoadMore = (newResults) => {
  // 将新的搜索结果追加到现有结果中
  searchResults.value = [...searchResults.value, ...newResults];
};
</script>

<style scoped>
.app {
  min-height: 100vh;
  background-color: var(--bg-secondary);
  font-family: inherit;
  background-image: linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%);
}

.app-header {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
  padding: var(--space-6) var(--space-8);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  position: sticky;
  top: 0;
  z-index: 100;
  transition: all var(--transition-normal);
}

.app-title {
  margin: 0;
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: font-size var(--transition-fast);
  text-align: center;
}

.search-container {
  display: flex;
  width: 100%;
  max-width: 650px;
  gap: var(--space-3);
  background: rgba(255, 255, 255, 0.2);
  padding: var(--space-2);
  border-radius: var(--border-radius-full);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all var(--transition-normal);
}

.search-input {
  flex: 1;
  padding: var(--space-4) var(--space-5);
  border: none;
  border-radius: var(--border-radius-full);
  font-size: var(--text-base);
  background: white;
  color: var(--text-primary);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.search-input::placeholder {
  color: var(--text-tertiary);
}

.search-input:focus {
  outline: none;
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.search-button {
  padding: var(--space-4) var(--space-10);
  background-color: white;
  color: var(--primary-color);
  border: none;
  border-radius: var(--border-radius-full);
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
  white-space: nowrap;
  flex-shrink: 0;
}

.search-button:hover {
  background-color: var(--primary-light);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.search-button:active {
  transform: translateY(0);
}

.app-main {
  padding: var(--space-8);
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* Responsive layout adjustments */
@media (min-width: 768px) {
  .app-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding-left: var(--space-10);
    padding-right: var(--space-10);
  }
  
  .app-title {
    text-align: left;
  }
}

@media (max-width: 768px) {
  .app-header {
    padding: var(--space-5) var(--space-4);
  }
  
  .app-title {
    font-size: var(--text-3xl);
  }
  
  .app-main {
    padding: var(--space-5);
  }
}

@media (max-width: 640px) {
  .app-header {
    padding: var(--space-4) var(--space-3);
    gap: var(--space-4);
  }
  
  .app-title {
    font-size: var(--text-2xl);
  }
  
  .search-container {
    flex-direction: column;
    gap: var(--space-2);
    background: transparent;
    backdrop-filter: none;
    border: none;
    padding: 0;
  }
  
  .search-input,
  .search-button {
    width: 100%;
    border-radius: var(--border-radius-xl);
  }
  
  .search-input {
    padding: var(--space-3) var(--space-4);
    font-size: var(--text-sm);
  }
  
  .search-button {
    padding: var(--space-3) var(--space-6);
    font-size: var(--text-sm);
  }
  
  .app-main {
    padding: var(--space-3);
  }
}

@media (max-width: 360px) {
  .app-title {
    font-size: var(--text-xl);
  }
  
  .search-input {
    padding: var(--space-2) var(--space-3);
    font-size: var(--text-xs);
  }
  
  .search-button {
    padding: var(--space-2) var(--space-5);
    font-size: var(--text-xs);
  }
  
  .app-main {
    padding: var(--space-2);
  }
}
</style>
