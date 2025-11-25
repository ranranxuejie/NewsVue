<template>
  <header class="header">
    <!-- 顶部导航栏 -->
    <div class="top-nav">
      <div class="container">
        <div class="top-nav-content">
          <div class="logo-section">
            <h1 class="logo">AI News Hub</h1>
            <p class="logo-subtitle">全球AI大模型资讯平台</p>
          </div>
          <div class="top-actions">
            <button class="search-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>搜索</span>
            </button>
            <button class="theme-toggle">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 主导航栏 -->
    <nav class="main-nav">
      <div class="container">
        <div class="main-nav-content">
          <!-- 主导航链接 -->
          <ul class="nav-links">
            <li class="nav-item">
              <a href="#" class="nav-link active">首页</a>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="nav-link dropdown-toggle">
                大模型
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </a>
              <div class="dropdown-menu">
                <h4 class="dropdown-title">大模型分类</h4>
                <div class="dropdown-grid">
                  <div class="dropdown-column">
                    <h5 class="column-title">基础模型</h5>
                    <a href="#" class="dropdown-link">GPT系列</a>
                    <a href="#" class="dropdown-link">Claude系列</a>
                    <a href="#" class="dropdown-link">Llama系列</a>
                    <a href="#" class="dropdown-link">Gemini系列</a>
                  </div>
                  <div class="dropdown-column">
                    <h5 class="column-title">国内模型</h5>
                    <a href="#" class="dropdown-link">文心一言</a>
                    <a href="#" class="dropdown-link">通义千问</a>
                    <a href="#" class="dropdown-link">讯飞星火</a>
                    <a href="#" class="dropdown-link">商汤日日新</a>
                  </div>
                  <div class="dropdown-column">
                    <h5 class="column-title">多模态模型</h5>
                    <a href="#" class="dropdown-link">图像生成</a>
                    <a href="#" class="dropdown-link">视频生成</a>
                    <a href="#" class="dropdown-link">音频生成</a>
                    <a href="#" class="dropdown-link">3D生成</a>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item dropdown">
              <a href="#" class="nav-link dropdown-toggle">
                技术领域
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </a>
              <div class="dropdown-menu">
                <h4 class="dropdown-title">技术分类</h4>
                <div class="dropdown-grid">
                  <div class="dropdown-column">
                    <h5 class="column-title">核心技术</h5>
                    <a href="#" class="dropdown-link">大语言模型</a>
                    <a href="#" class="dropdown-link">计算机视觉</a>
                    <a href="#" class="dropdown-link">语音识别</a>
                    <a href="#" class="dropdown-link">强化学习</a>
                  </div>
                  <div class="dropdown-column">
                    <h5 class="column-title">应用领域</h5>
                    <a href="#" class="dropdown-link">AI生成内容</a>
                    <a href="#" class="dropdown-link">智能搜索</a>
                    <a href="#" class="dropdown-link">自动驾驶</a>
                    <a href="#" class="dropdown-link">医疗AI</a>
                  </div>
                  <div class="dropdown-column">
                    <h5 class="column-title">开发工具</h5>
                    <a href="#" class="dropdown-link">模型训练框架</a>
                    <a href="#" class="dropdown-link">部署工具</a>
                    <a href="#" class="dropdown-link">监控平台</a>
                    <a href="#" class="dropdown-link">微调工具</a>
                  </div>
                </div>
              </div>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link">行业动态</a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link">企业资讯</a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link">AI总结</a>
            </li>
          </ul>

          <!-- 移动端菜单按钮 -->
          <button class="mobile-menu-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>

    <!-- 分类标签 -->
    <div class="category-tags">
      <div class="container">
        <div class="tags-content">
          <h3 class="tags-title">热门分类</h3>
          <div class="tags-list">
            <a href="#" class="tag-item">全部</a>
            <a href="#" class="tag-item">大模型发布</a>
            <a href="#" class="tag-item">技术突破</a>
            <a href="#" class="tag-item">行业应用</a>
            <a href="#" class="tag-item">开源动态</a>
            <a href="#" class="tag-item">国内动态</a>
            <a href="#" class="tag-item">技术整合</a>
            <a href="#" class="tag-item">模型评测</a>
            <a href="#" class="tag-item">研究进展</a>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* 基础容器样式 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* 顶部导航栏 */
.top-nav {
  background: #1a202c;
  color: white;
  padding: 1rem 0;
}

.top-nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.logo-section {
  display: flex;
  flex-direction: column;
}

.logo {
  font-size: 1.75rem;
  font-weight: 800;
  color: white;
  margin: 0;
  line-height: 1.2;
}

.logo-subtitle {
  font-size: 0.875rem;
  color: #a0aec0;
  margin: 0;
}

.top-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #2d3748;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover {
  background: #4a5568;
  transform: translateY(-1px);
}

.theme-toggle {
  background: #2d3748;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.theme-toggle:hover {
  background: #4a5568;
  transform: rotate(180deg);
}

/* 主导航栏 */
.main-nav {
  background: white;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 100;
}

.main-nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.nav-links {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 0.5rem;
}

.nav-item {
  position: relative;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #2d3748;
  font-weight: 500;
  padding: 1.25rem 1rem;
  text-decoration: none;
  transition: all 0.2s ease;
  border-bottom: 3px solid transparent;
}

.nav-link:hover {
  color: #3182ce;
  background: #f7fafc;
}

.nav-link.active {
  color: #3182ce;
  border-bottom-color: #3182ce;
  background: #ebf8ff;
}

/* 下拉菜单 */
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-radius: 0.5rem;
  padding: 1.5rem;
  min-width: 480px;
  z-index: 1000;
  display: none;
  opacity: 0;
  transform: translateY(-10px);
  transition: all 0.2s ease;
}

.dropdown:hover .dropdown-menu {
  display: block;
  opacity: 1;
  transform: translateY(0);
}

.dropdown-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.dropdown-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.dropdown-column {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.column-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0 0 0.5rem 0;
}

.dropdown-link {
  color: #2d3748;
  text-decoration: none;
  padding: 0.5rem 0;
  transition: all 0.2s ease;
  font-size: 0.875rem;
}

.dropdown-link:hover {
  color: #3182ce;
  padding-left: 0.5rem;
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
  background: none;
  border: none;
  color: #2d3748;
  cursor: pointer;
  padding: 0.5rem;
  display: none;
}

/* 分类标签 */
.category-tags {
  background: #ebf8ff;
  padding: 1rem 0;
  border-bottom: 1px solid #bee3f8;
}

.tags-content {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.tags-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #2b6cb0;
  margin: 0;
  white-space: nowrap;
}

.tags-list {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.tag-item {
  color: #3182ce;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  background: white;
  transition: all 0.2s ease;
  border: 1px solid #bee3f8;
}

.tag-item:hover {
  background: #3182ce;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .dropdown-menu {
    min-width: 360px;
  }
  
  .dropdown-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .top-nav-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .logo {
    font-size: 1.5rem;
  }
  
  .nav-links {
    display: none;
  }
  
  .mobile-menu-btn {
    display: block;
  }
  
  .tags-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .tags-list {
    width: 100%;
    justify-content: flex-start;
  }
  
  .tag-item {
    flex: 1;
    min-width: fit-content;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 0 1rem;
  }
  
  .logo {
    font-size: 1.25rem;
  }
  
  .top-actions {
    gap: 0.5rem;
  }
  
  .search-btn span {
    display: none;
  }
  
  .tags-list {
    gap: 0.5rem;
  }
  
  .tag-item {
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
  }
}
</style>