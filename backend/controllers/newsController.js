// 新闻控制器
const newsService = require('../services/newsService');
const aiService = require('../services/aiService');
const fs = require('fs');
const path = require('path');

// 抓取新闻
const fetchNews = async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 10;
    const page = parseInt(req.query.page) || 1;
    
    console.log(`Received request to fetch news, count: ${count}, page: ${page}`);
    
    // 获取全部新闻数据以计算总数
    const crawledNewsPath = path.join(__dirname, '../../public/crawled_news.json');
    let allNewsData = [];
    
    if (fs.existsSync(crawledNewsPath)) {
      allNewsData = JSON.parse(fs.readFileSync(crawledNewsPath, 'utf8'));
    }
    
    const news = await newsService.fetchNewsFromSources(count, page);
    
    console.log('Fetched news successfully, count:', news.length);
    // 返回包含total信息的分页数据
    res.status(200).json({
      news: news,
      total: allNewsData.length,
      page: page,
      count: count
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
};

// 搜索新闻
const searchNews = async (req, res) => {
  try {
    const keyword = req.query.keyword;
    const count = parseInt(req.query.count) || 10;
    const page = parseInt(req.query.page) || 1;
    
    if (!keyword) {
      return res.status(400).json({ error: 'Keyword is required' });
    }
    
    console.log(`Received request to search news with keyword: ${keyword}, count: ${count}, page: ${page}`);
    
    // 获取全部新闻数据以计算总数
    const crawledNewsPath = path.join(__dirname, '../../public/crawled_news.json');
    let allNewsData = [];
    
    if (fs.existsSync(crawledNewsPath)) {
      allNewsData = JSON.parse(fs.readFileSync(crawledNewsPath, 'utf8'));
    }
    
    const news = await newsService.searchNewsByKeyword(keyword, count, page);
    
    console.log('Searched news successfully, count:', news.length);
    // 返回包含total信息的分页数据
    res.status(200).json({
      news: news,
      total: allNewsData.length,
      page: page,
      count: count
    });
  } catch (error) {
    console.error('Error searching news:', error);
    res.status(500).json({ error: 'Failed to search news' });
  }
};

// 总结新闻
const summarizeNews = async (req, res) => {
  try {
    const { newsContent } = req.body;
    if (!newsContent) {
      return res.status(400).json({ error: 'News content is required' });
    }
    
    const summary = await aiService.summarizeNews(newsContent);
    res.status(200).json({ summary });
  } catch (error) {
    console.error('Error summarizing news:', error);
    res.status(500).json({ error: 'Failed to summarize news' });
  }
};

// 提取关键词
const extractKeywords = async (req, res) => {
  try {
    const { newsSummary } = req.body;
    if (!newsSummary) {
      return res.status(400).json({ error: 'News summary is required' });
    }
    
    const keywords = await aiService.extractKeywords(newsSummary);
    res.status(200).json({ keywords });
  } catch (error) {
    console.error('Error extracting keywords:', error);
    res.status(500).json({ error: 'Failed to extract keywords' });
  }
};

module.exports = {
  fetchNews,
  searchNews,
  summarizeNews,
  extractKeywords
};