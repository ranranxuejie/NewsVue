// 后端服务器入口文件
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const newsController = require('./controllers/newsController');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// API路由
app.get('/api/news', newsController.fetchNews);
app.get('/api/news/search', newsController.searchNews);
app.post('/api/summarize', newsController.summarizeNews);
app.post('/api/extract-keywords', newsController.extractKeywords);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});