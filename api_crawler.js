// 使用API调用方式获取中国搜索新闻
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const keyword = '高市早苗';
const encodedKeyword = encodeURIComponent(keyword);

// 使用提供的API URL
const apiUrl = `https://www.chinaso.com/v5/general/v1/web/search?q=${encodedKeyword}&pn=1&ps=15&bid=1976425244489483`;

// 添加User-Agent等头部信息，模拟浏览器请求
const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

const crawlNews = async () => {
    try {
        console.log('正在发送API请求...');
        
        // 发送请求
        const response = await axios.get(apiUrl, {
            headers: headers,
            timeout: 10000
        });
        
        console.log('请求成功！状态码:', response.status);
        
        // 解析响应数据
        const data = response.data;
        
        // 打印响应结构
        console.log('响应数据结构:', JSON.stringify(data, null, 2));
        
        // 提取新闻数据
        const newsList = [];
        
        if (data.status === 0 && data.data && data.data.data) {
            console.log(`\n找到 ${data.data.data.length} 条结果：`);
            
            data.data.data.forEach((item, index) => {
                // 提取所需字段
                const newsItem = {
                    id: index + 1,
                    title: item.title ? item.title.replace(/<em>|<\/em>/g, '') : 'N/A', // 移除em标签
                    url: item.url || 'N/A',
                    summary: item.snippet ? item.snippet.replace(/<em>|<\/em>/g, '') : 'N/A', // 移除em标签
                    source: item.source || 'N/A',
                    time: item.timestamp ? new Date(item.timestamp * 1000).toLocaleString() : 'N/A',
                    keyword: keyword
                };
                
                newsList.push(newsItem);
                
                // 打印新闻信息
                console.log(`\n第${index + 1}条结果：`);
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
        
        // 保存到JSON文件
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
            console.log('创建了data目录');
        }
        
        const jsonFile = path.join(dataDir, `${keyword}_news.json`);
        fs.writeFileSync(jsonFile, JSON.stringify(newsList, null, 2), 'utf8');
        
        console.log(`\n新闻数据已保存到: ${jsonFile}`);
        console.log(`共保存 ${newsList.length} 条新闻`);
        
    } catch (error) {
        console.error('爬虫执行过程中出现错误:', error.message);
        if (error.response) {
            console.error('响应状态码:', error.response.status);
            console.error('响应数据:', error.response.data);
        } else if (error.request) {
            console.error('未收到响应:', error.request);
        }
    }
};

// 执行爬虫
crawlNews();
