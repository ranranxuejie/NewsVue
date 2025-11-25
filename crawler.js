// 爬虫脚本：从chinaso.com抓取新闻信息
import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 要搜索的关键词
const keyword = '高市早苗';
// 搜索URL
const searchUrl = `https://www.chinaso.com/newssearch/all/allResults?q=${encodeURIComponent(keyword)}`;

// 创建data文件夹
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`Created data directory: ${dataDir}`);
}

// 抓取新闻信息
const fetchNews = async () => {
  try {
    console.log(`开始抓取关键词 "${keyword}" 的新闻信息...`);
    
    // 发送请求获取HTML
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 10000
    });
    
    console.log(`请求成功，状态码: ${response.status}`);
    
    // 使用cheerio解析HTML
    const $ = cheerio.load(response.data);
    
    // 提取新闻列表
    const newsList = [];
    
    // 根据实际HTML结构选择新闻元素
    // 注意：这里需要根据实际网页结构调整选择器
    $('div.result-item').each((index, element) => {
      const news = {
        id: index + 1,
        title: $(element).find('h3 a').text().trim(),
        url: $(element).find('h3 a').attr('href'),
        summary: $(element).find('p').text().trim(),
        source: $(element).find('.source').text().trim(),
        date: $(element).find('.date').text().trim()
      };
      
      // 只添加有标题的新闻
      if (news.title) {
        newsList.push(news);
      }
    });
    
    console.log(`共抓取到 ${newsList.length} 条新闻`);
    
    // 保存为JSON文件
    const outputFile = path.join(dataDir, `${keyword}_news.json`);
    fs.writeFileSync(outputFile, JSON.stringify(newsList, null, 2), 'utf8');
    
    console.log(`新闻信息已保存到: ${outputFile}`);
    console.log('抓取完成！');
    
    return newsList;
  } catch (error) {
    console.error('抓取过程中出现错误:', error.message);
    console.error('完整错误信息:', error);
    return [];
  }
};

// 执行抓取
fetchNews();
