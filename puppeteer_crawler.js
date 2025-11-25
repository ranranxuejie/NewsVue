// 使用Puppeteer抓取动态网页的新闻信息
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const keyword = '高市早苗';
const searchUrl = `https://www.chinaso.com/newssearch/all/allResults?q=${encodeURIComponent(keyword)}`;

const crawlNews = async () => {
  try {
    console.log('正在启动浏览器...');
    
    // 启动浏览器
    const browser = await puppeteer.launch({
      headless: false, // 开发阶段可设置为false以便查看浏览器操作
      defaultViewport: {
        width: 1920,
        height: 1080
      },
      args: ['--start-maximized']
    });
    
    // 创建新页面
    const page = await browser.newPage();
    
    // 设置User-Agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    console.log(`正在访问搜索页面: ${searchUrl}`);
    
    // 访问搜索页面
    await page.goto(searchUrl, {
      waitUntil: 'networkidle2', // 等待网络空闲
      timeout: 30000
    });
    
    // 等待页面加载完成，特别是动态内容
    await page.waitForTimeout(5000); // 等待5秒，确保内容加载
    
    // 尝试获取新闻列表
    console.log('正在提取新闻信息...');
    
    const newsList = await page.evaluate(() => {
      const newsItems = [];
      
      // 查找新闻卡片元素，根据页面实际结构调整选择器
      const cards = document.querySelectorAll('div[class*="news-item"]');
      
      console.log(`找到 ${cards.length} 个新闻卡片`);
      
      cards.forEach((card, index) => {
        try {
          // 提取标题
          const titleElement = card.querySelector('h3 a');
          const title = titleElement ? titleElement.textContent.trim() : '';
          const url = titleElement ? titleElement.href : '';
          
          // 提取摘要
          const summaryElement = card.querySelector('p');
          const summary = summaryElement ? summaryElement.textContent.trim() : '';
          
          // 提取来源和时间
          const sourceTimeElement = card.querySelector('div[class*="source-time"]');
          let source = '';
          let time = '';
          
          if (sourceTimeElement) {
            const sourceTimeText = sourceTimeElement.textContent.trim();
            const parts = sourceTimeText.split(' ');
            if (parts.length >= 2) {
              source = parts[0];
              time = parts.slice(1).join(' ');
            } else {
              source = sourceTimeText;
            }
          }
          
          // 只有当标题和URL都存在时才添加
          if (title && url) {
            newsItems.push({
              id: index + 1,
              title,
              url,
              summary,
              source,
              time,
              keyword: '高市早苗'
            });
          }
        } catch (error) {
          console.error(`处理第 ${index + 1} 个新闻卡片时出错: ${error.message}`);
        }
      });
      
      return newsItems;
    });
    
    console.log(`成功提取 ${newsList.length} 条新闻`);
    
    // 关闭浏览器
    await browser.close();
    
    // 保存到JSON文件
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log('创建了data目录');
    }
    
    const jsonFile = path.join(dataDir, `${keyword}_news.json`);
    fs.writeFileSync(jsonFile, JSON.stringify(newsList, null, 2), 'utf8');
    
    console.log(`新闻数据已保存到: ${jsonFile}`);
    
  } catch (error) {
    console.error('爬虫执行过程中出现错误:', error.message);
    console.error('错误堆栈:', error.stack);
  }
};

// 执行爬虫
crawlNews();
