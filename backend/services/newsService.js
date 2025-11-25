// 新闻服务 - 使用 NewsAPI.org 获取 AI 大模型相关新闻
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const promptProcessingService = require('./promptProcessingService');

// 从本地JSON文件获取新闻数据
const fetchNewsFromSources = async (count = 10, page = 1) => {
  try {
    console.log('Starting to fetch news from local JSON file');
    
    // 读取爬取的新闻数据
    const crawledNewsPath = path.join(__dirname, '../../public/crawled_news.json');
    let allNewsData = [];
    
    if (fs.existsSync(crawledNewsPath)) {
      allNewsData = JSON.parse(fs.readFileSync(crawledNewsPath, 'utf8'));
    } else {
      // 如果本地文件不存在，返回空数组
      console.log('No crawled news file found, returning empty array');
      return [];
    }
    
    // 根据page和count参数返回对应的数据
    const startIndex = (page - 1) * count;
    const endIndex = startIndex + count;
    const paginatedNews = allNewsData.slice(startIndex, endIndex);
    
    // 智能处理新闻内容，提取前3个最重要元素
    const processedNews = promptProcessingService.batchProcessNewsPrompts(paginatedNews);
    
    console.log(`Successfully fetched and processed ${processedNews.length} news articles from local JSON file`);
    return processedNews;
  } catch (error) {
    console.error('Error details:', {
      message: error.message,
      stack: error.stack
    });
    
    // 直接抛出错误
    throw new Error('Failed to fetch news from local JSON file');
  }
};

// 搜索新闻 - 调用通用爬虫脚本
const searchNewsByKeyword = async (keyword, count = 10, page = 1) => {
  try {
    console.log(`Starting to search news with keyword: ${keyword}, count: ${count}, page: ${page}`);
    
    // 构建执行命令 - 调用通用爬虫脚本，添加page参数
    const crawlerPath = path.join(__dirname, '../../general_crawler.js');
    
    // 执行爬虫脚本 - 由于项目已设置type=module，直接使用node命令执行
    // 设置工作目录为项目根目录，确保文件保存到正确的位置
    await new Promise((resolve, reject) => {
      const command = `node "${crawlerPath}" "${keyword}" ${count} ${page}`;
      // 项目根目录是backend目录的父目录
      const projectRoot = path.join(__dirname, '../..');
      exec(command, { cwd: projectRoot }, (error, stdout, stderr) => {
        if (error) {
          console.error('Error executing crawler script:', error);
          console.error('Stderr:', stderr);
          reject(new Error(`Failed to execute crawler: ${error.message}`));
          return;
        }
        if (stderr) {
          console.error('Crawler script stderr:', stderr);
        }
        console.log('Crawler script stdout:', stdout);
        resolve(stdout);
      });
    });
    
    // 读取爬取的新闻数据
    const crawledNewsPath = path.join(__dirname, '../../public/crawled_news.json');
    const allNewsData = JSON.parse(fs.readFileSync(crawledNewsPath, 'utf8'));

    // 根据page参数返回对应的数据，而不是所有数据
    // 计算起始和结束索引
    const startIndex = (page - 1) * count;
    const endIndex = startIndex + count;
    const newsData = allNewsData.slice(startIndex, endIndex);
    
    // 智能处理新闻内容，提取前3个最重要元素
    const processedNews = promptProcessingService.batchProcessNewsPrompts(newsData);
    
    console.log(`Successfully read and processed ${allNewsData.length} total news items, returning page ${page} with ${processedNews.length} items`);
    
    return processedNews;
  } catch (error) {
    console.error('Error searching news:', error);
    throw new Error(`Failed to search news: ${error.message}`);
  }
};

module.exports = {
  fetchNewsFromSources,
  searchNewsByKeyword
};