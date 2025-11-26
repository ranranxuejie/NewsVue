// 通用中国搜索API爬虫脚本
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 从中国搜索API爬取新闻数据
 * @param {string} keyword - 搜索关键词
 * @param {number} pageSize - 每页结果数量
 * @param {number} pageNum - 页码
 * @returns {Array} - 新闻数据数组
 */
async function crawlChinasoNews(keyword, pageSize = 15, pageNum = 1) {
    try {
        console.log(`正在搜索关键词：${keyword}`);
        
        // API URL
        const encodedKeyword = encodeURIComponent(keyword);
        // 添加新参数：stime=1w（一周内）、cate=CENTRAL（官方报道）、order=time（按时间排序）、force=0
        const apiUrl = `https://www.chinaso.com/v5/general/v1/web/search?q=${encodedKeyword}&pn=${pageNum}&ps=${pageSize}&bid=1976425244489483&stime=1w&cate=CENTRAL&order=time&force=0`;
        
        // 请求头部
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        };
        
        // 发送请求
        const response = await axios.get(apiUrl, {
            headers: headers,
            timeout: 10000
        });
        
        console.log('请求成功！状态码:', response.status);
        
        // 解析响应数据
        const data = response.data;
        const newsList = [];
        
        if (data.status === 0 && data.data && data.data.data) {
            console.log(`\n找到 ${data.data.data.length} 条结果：`);
            
            data.data.data.forEach((item, index) => {
                // 提取所需字段并格式化
                const newsItem = {
                    id: (pageNum - 1) * pageSize + index + 1,
                    title: item.title ? item.title.replace(/<em>|<\/em>/g, '') : 'N/A',
                    url: item.url || 'N/A',
                    summary: item.snippet ? item.snippet.replace(/<em>|<\/em>/g, '') : 'N/A',
                    source: item.source || 'N/A',
                    timestamp: item.timestamp || 0,
                    time: item.timestamp ? new Date(item.timestamp * 1000).toLocaleString() : 'N/A',
                    keyword: keyword
                };
                
                newsList.push(newsItem);
                
                // 打印新闻信息
                console.log(`\n第${newsItem.id}条结果：`);
                console.log(`标题: ${newsItem.title}`);
                console.log(`URL: ${newsItem.url}`);
                console.log(`摘要: ${newsItem.summary}`);
                console.log(`来源: ${newsItem.source}`);
                console.log(`时间: ${newsItem.time}`);
            });
        } else {
            console.log('未找到新闻数据或API返回错误');
            console.log('API响应:', JSON.stringify(data, null, 2));
        }
        
        return newsList;
        
    } catch (error) {
        console.error('爬虫执行过程中出现错误:', error.message);
        if (error.response) {
            console.error('响应状态码:', error.response.status);
            console.error('响应数据:', error.response.data);
        } else if (error.request) {
            console.error('未收到响应:', error.request);
        }
        return [];
    }
}

/**
 * 调用后端API提取关键词
 * @param {string} newsSummary - 新闻摘要
 * @returns {Promise<Array>} - 关键词数组
 */
async function callExtractKeywordsAPI(newsSummary) {
    try {
        const response = await axios.post('http://localhost:3002/api/extract-keywords', {
            newsSummary: newsSummary
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.status === 200 && response.data.keywords) {
            return response.data.keywords;
        } else {
            console.error('关键词提取API返回错误:', response.data);
            return [];
        }
    } catch (error) {
        console.error('调用关键词提取API时出现错误:', error.message);
        return [];
    }
}

/**
 * 保存新闻数据到JSON文件
 * @param {Array} newsList - 新闻数据数组
 * @param {string} keyword - 搜索关键词
 * @param {number} pageNum - 当前页码，用于判断是否追加
 */
async function saveNewsToFile(newsList, keyword, pageNum = 1) {
    try {
        // 确保data目录存在
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
            console.log('创建了data目录');
        }
        
        // 确保public目录存在
        const publicDir = path.join(process.cwd(), 'public');
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
            console.log('创建了public目录');
        }
        
        // 获取当天日期，格式为YYYY-MM-DD
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateFolder = `${year}-${month}-${day}`;
        
        // 创建当天日期的子文件夹
        const todayDataDir = path.join(dataDir, dateFolder);
        
        if (!fs.existsSync(todayDataDir)) {
            fs.mkdirSync(todayDataDir, { recursive: true });
        }
        
        // 为每条新闻提取关键词，替换分类字段
        const newsWithKeywords = [];
        for (const news of newsList) {
            // 使用摘要或标题作为关键词提取的输入
            const summary = news.summary || news.title;
            // 调用关键词提取API
            let keywords = [];
            try {
                keywords = await callExtractKeywordsAPI(summary);
            } catch (error) {
                console.error(`提取新闻ID ${news.id} 的关键词时出错:`, error.message);
                // 提取关键词失败时，使用搜索关键词作为默认值
                keywords = [keyword];
            }
            
            // 创建新的新闻对象，使用关键词替换分类
            const updatedNews = {
                ...news,
                category: keywords.length > 0 ? keywords : [keyword] // 如果没有提取到关键词，使用搜索关键词作为默认值
            };
            
            newsWithKeywords.push(updatedNews);
        }
        
        // 生成文件名
        const filename = `${keyword}_news.json`;
        const filePath = path.join(todayDataDir, filename);
        
        let allNews = [];
        let shouldReset = false;
        
        // 检查文件是否存在，以及其中的检索词是否与当前检索词相同
        if (fs.existsSync(filePath)) {
            try {
                const existingData = fs.readFileSync(filePath, 'utf8');
                const existingNews = JSON.parse(existingData);
                
                // 检查是否有现有数据，以及现有数据的检索词是否与当前检索词相同
                if (existingNews.length > 0) {
                    const existingKeyword = existingNews[0].keyword;
                    // 如果检索词不同，标记为需要重置
                    if (existingKeyword !== keyword) {
                        console.log(`检测到检索词变化：从 "${existingKeyword}" 变为 "${keyword}"，将清空现有数据`);
                        shouldReset = true;
                    }
                }
            } catch (error) {
                console.error('读取现有文件时出错:', error.message);
                // 读取出错时，重置文件
                shouldReset = true;
            }
        }
        
        // 如果是第1页或者检测到检索词变化，直接保存新数据
        if (pageNum === 1 || shouldReset) {
            allNews = newsWithKeywords;
        } else {
            // 读取当天日期子文件夹中已有的新闻数据
            if (fs.existsSync(filePath)) {
                const existingData = fs.readFileSync(filePath, 'utf8');
                allNews = JSON.parse(existingData);
            }
            
            // 添加新新闻到现有数据后面
            newsWithKeywords.forEach(news => {
                // 确保ID唯一
                news.id = allNews.length + 1;
                allNews.push(news);
            });
        }
        
        // 保存到当天日期的子文件夹中（保留原始数据）
        fs.writeFileSync(filePath, JSON.stringify(allNews, null, 2), 'utf8');
        console.log(`\n新闻数据已保存到: ${filePath}`);
        console.log(`共保存 ${allNews.length} 条新闻`);
        
        // 保存到public目录，供前端直接使用
        // 每次搜索都直接替换public/crawled_news.json文件的内容，确保文件内容与当前搜索词匹配
        const publicFilePath = path.join(publicDir, 'crawled_news.json');
        
        // 保存所有已爬取的新闻到public目录，而不是只保存当前页
        fs.writeFileSync(publicFilePath, JSON.stringify(allNews, null, 2), 'utf8');
        console.log(`新闻数据也已保存到: ${publicFilePath} (供前端使用)`);
        console.log(`public目录中共保存 ${allNews.length} 条新闻`);
        
    } catch (error) {
        console.error('保存文件时出现错误:', error.message);
        console.error('错误堆栈:', error.stack);
    }
}

/**
 * 主函数
 */
async function main() {
    // 从命令行参数获取关键词
    const args = process.argv.slice(2);
    let keyword = '高市早苗'; // 默认关键词
    let pageSize = 15;
    let pageNum = 1;
    
    if (args.length > 0) {
        keyword = args[0];
    }
    
    if (args.length > 1) {
        pageSize = parseInt(args[1]) || 15;
    }
    
    if (args.length > 2) {
        pageNum = parseInt(args[2]) || 1;
    }
    
    console.log(`=== 中国搜索API爬虫 ===`);
    console.log(`关键词: ${keyword}`);
    console.log(`每页结果数: ${pageSize}`);
    console.log(`页码: ${pageNum}`);
    console.log(`======================`);
    
    // 爬取新闻
    const newsList = await crawlChinasoNews(keyword, pageSize, pageNum);
    
    // 保存到文件
    if (newsList.length > 0) {
        await saveNewsToFile(newsList, keyword, pageNum);
    } else {
        console.log('未获取到新闻数据，无法保存');
    }
}

// 执行主函数
main().catch(error => {
    console.error('主函数执行出错:', error);
    process.exit(1);
});
