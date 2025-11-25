// 生成新闻数据脚本
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 生成更多的新闻数据
const generateNewsData = () => {
  const newsData = [];
  const categories = ["大模型发布", "技术整合", "国内动态", "开源动态", "行业应用", "研究进展", "国际动态"];
  const sources = ["OpenAI", "Anthropic", "Google DeepMind", "百度", "Meta", "微软", "阿里云", "腾讯", "华为"];
  const authors = ["AI科技评论", "深度学习技术前沿", "AI前线", "新智元", "机器之心", "量子位", "CSDN", "InfoQ"];
  
  // 生成20条新闻数据
  for (let i = 1; i <= 20; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const author = authors[Math.floor(Math.random() * authors.length)];
    
    newsData.push({
      id: i,
      title: `${source}发布新一代AI模型，在${category}领域取得重大突破`,
      summary: `${source}今日正式发布了新一代AI模型，该模型在${category}领域表现出显著提升，能够处理更长的上下文，并在多个基准测试中取得了优异成绩。这一发布标志着AI技术在${category}领域的又一次重大突破。`,
      url: `https://example.com/news/${i}`,
      source: source,
      timestamp: 1763950260 - (i * 3600), // 不同的时间戳
      time: `2025/11/${24 - Math.floor(i / 2)} ${10 + Math.floor(i % 12)}:${i % 60 < 10 ? '0' + (i % 60) : i % 60}:00`,
      keyword: "AI大模型",
      category: [category, "AI大模型", "技术创新"]
    });
  }
  
  return newsData;
};

// 生成新闻数据
const newsData = generateNewsData();

// 保存数据到本地文件
const newsFilePath = path.join(__dirname, 'newsData.json');
const crawledNewsPath = path.join(__dirname, 'public', 'crawled_news.json');

fs.writeFileSync(newsFilePath, JSON.stringify(newsData, null, 2), 'utf8');
fs.writeFileSync(crawledNewsPath, JSON.stringify(newsData, null, 2), 'utf8');
console.log(`Successfully generated ${newsData.length} news articles to ${newsFilePath}`);
console.log(`Successfully generated ${newsData.length} news articles to ${crawledNewsPath}`);
