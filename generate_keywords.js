import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径（ES模块方式）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取新闻数据
const crawledNewsPath = path.join(__dirname, 'public/crawled_news.json');
let newsData = [];

try {
  // 读取文件内容
  const fileContent = fs.readFileSync(crawledNewsPath, 'utf8');
  // 解析JSON数据
  newsData = JSON.parse(fileContent);
  console.log(`成功读取 ${newsData.length} 条新闻数据`);
} catch (error) {
  console.error('读取或解析文件失败:', error.message);
  process.exit(1);
}

// 改进的关键词生成函数，确保生成3个2-6字的准确关键词
function generateKeywords(title, summary) {
  // 定义一些常见的科技相关关键词（确保都是2-6字）
  const techKeywords = ['科技', '创新', '智能', '未来', '发展', '技术', '数字', 'AI', '大模型', '算法', '数据', '机器人', '芯片', '软件', '硬件', '应用', '平台', '系统', '服务'];
  
  // 合并标题和摘要，并清理乱码
  let text = `${title} ${summary}`;
  // 移除非中文字符和数字，只保留中文
  text = text.replace(/[^\u4e00-\u9fa5]/g, '');
  
  // 从文本中提取可能的关键词
  const possibleKeywords = [];
  
  // 1. 首先添加所有包含的科技关键词
  for (const techKeyword of techKeywords) {
    if (text.includes(techKeyword)) {
      possibleKeywords.push(techKeyword);
    }
  }
  
  // 2. 然后从文本中提取2-6字的中文词语
  const regex = /[\u4e00-\u9fa5]{2,6}/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const keyword = match[0];
    // 确保关键词长度在2-6字之间
    if (keyword.length >= 2 && keyword.length <= 6) {
      possibleKeywords.push(keyword);
    }
  }
  
  // 3. 去重
  const uniqueKeywords = [...new Set(possibleKeywords)];
  
  // 4. 优先选择科技相关的关键词
  const techRelatedKeywords = uniqueKeywords.filter(keyword => techKeywords.includes(keyword));
  const otherKeywords = uniqueKeywords.filter(keyword => !techKeywords.includes(keyword));
  
  // 5. 组合关键词，优先使用科技相关关键词
  const selectedKeywords = [];
  
  // 先添加科技相关关键词
  for (const keyword of techRelatedKeywords) {
    if (selectedKeywords.length < 3) {
      // 再次检查长度，确保万无一失
      if (keyword.length >= 2 && keyword.length <= 6) {
        selectedKeywords.push(keyword);
      }
    } else {
      break;
    }
  }
  
  // 如果不够，添加其他关键词
  for (const keyword of otherKeywords) {
    if (selectedKeywords.length < 3) {
      // 再次检查长度，确保万无一失
      if (keyword.length >= 2 && keyword.length <= 6) {
        selectedKeywords.push(keyword);
      }
    } else {
      break;
    }
  }
  
  // 6. 如果仍然不够3个，使用默认科技关键词补充
  while (selectedKeywords.length < 3) {
    for (const defaultKeyword of techKeywords) {
      // 确保默认关键词长度符合要求且不重复
      if (!selectedKeywords.includes(defaultKeyword) && defaultKeyword.length >= 2 && defaultKeyword.length <= 6) {
        selectedKeywords.push(defaultKeyword);
        break;
      }
    }
  }
  
  // 7. 最终检查，确保所有关键词都符合要求
  const finalKeywords = selectedKeywords.slice(0, 3).filter(keyword => {
    return keyword.length >= 2 && keyword.length <= 6;
  });
  
  // 如果经过最终检查后还是不够3个，直接使用默认关键词
  while (finalKeywords.length < 3) {
    const defaultKeywords = ['科技', '创新', '智能'];
    for (const defaultKeyword of defaultKeywords) {
      if (!finalKeywords.includes(defaultKeyword)) {
        finalKeywords.push(defaultKeyword);
        break;
      }
    }
  }
  
  return finalKeywords;
}

// 遍历每条新闻，为所有新闻生成3个7字以下的关键词
let updatedCount = 0;
// 按照id顺序排序新闻
const sortedNewsData = newsData.sort((a, b) => a.id - b.id);

for (const news of sortedNewsData) {
  // 为每条新闻生成关键词
  const keywords = generateKeywords(news.title, news.summary);
  news.keyword = keywords.join(',');
  updatedCount++;
  console.log(`为新闻ID ${news.id} 生成关键词: ${news.keyword}`);
}

// 保存更新后的新闻数据
try {
  fs.writeFileSync(crawledNewsPath, JSON.stringify(newsData, null, 2), 'utf8');
  console.log(`成功更新 ${updatedCount} 条新闻的关键词，保存到 ${crawledNewsPath}`);
} catch (error) {
  console.error('保存文件失败:', error.message);
  process.exit(1);
}
