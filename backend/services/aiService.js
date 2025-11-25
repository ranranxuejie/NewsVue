// AI服务 - 使用SiliconFlow API处理新闻
const fetch = require('node-fetch');
require('dotenv').config();
const promptProcessingService = require('./promptProcessingService');

// 使用SiliconFlow API总结新闻
const summarizeNews = async (newsContent) => {
  try {
    const url = 'https://api.siliconflow.cn/v1/chat/completions';
    
    // 从环境变量获取API Token
    const apiToken = process.env.SILICONFLOW_API_TOKEN;
    if (!apiToken) {
      throw new Error('SILICONFLOW_API_TOKEN is not set in .env file');
    }
    
    // 智能提取新闻中最重要的3个元素，优先质量而非简单截断
    const [top1, top2, top3] = promptProcessingService.extractTopElements(newsContent);
    
    // 构建高质量的提示，包含最重要的元素
    let promptContent = '请总结以下新闻内容，保持简洁明了，不超过200字：\n\n';
    
    if (top1) promptContent += `${top1}。\n`;
    if (top2) promptContent += `${top2}。\n`;
    if (top3) promptContent += `${top3}。\n`;
    
    // 如果提取的元素不足以形成完整内容，补充原始内容的开头部分
    if (!top1 || !top2 || !top3) {
      promptContent += newsContent.substring(0, 200) + '\n';
    }
    
    const options = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen3-8B',
        messages: [{
          role: 'user',
          content: promptContent
        }]
      })
    };
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      return data.choices[0].message.content;
    } else {
      throw new Error('No summary returned from AI API');
    }
  } catch (error) {
    console.error('Error calling AI API for summarization:', error);
    throw error;
  }
};

// 使用SiliconFlow API提取关键词
const extractKeywords = async (newsSummary) => {
  try {
    const url = 'https://api.siliconflow.cn/v1/chat/completions';
    
    // 从环境变量获取API Token
    const apiToken = process.env.SILICONFLOW_API_TOKEN;
    if (!apiToken) {
      throw new Error('SILICONFLOW_API_TOKEN is not set in .env file');
    }
    
    // 智能提取新闻摘要中最重要的3个元素，优先质量而非简单截断
    const [top1, top2, top3] = promptProcessingService.extractTopElements(newsSummary);
    
    // 构建高质量的提示，包含最重要的元素
    let promptContent = '请从以下新闻摘要中提取3-5个最核心的关键词，用中文逗号分隔，不要添加任何解释或其他内容：\n\n';
    
    if (top1) promptContent += `${top1}。\n`;
    if (top2) promptContent += `${top2}。\n`;
    if (top3) promptContent += `${top3}。\n`;
    
    // 如果提取的元素不足以形成完整内容，补充原始摘要
    if (!top1 || !top2 || !top3) {
      promptContent += newsSummary.substring(0, 150) + '\n';
    }
    
    const options = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen3-8B',
        messages: [{
          role: 'system',
          content: '你是一个专业的关键词提取工具，请严格按照要求从新闻摘要中提取最核心、最相关的关键词，避免提取过于宽泛或无关的词汇。'
        }, {
          role: 'user',
          content: promptContent
        }]
      })
    };
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      // 获取关键词并去除多余空格
      let keywords = data.choices[0].message.content.trim();
      
      // 优化1: 处理中文逗号和可能的其他分隔符
      keywords = keywords.replace(/[,，、；;]/g, ',');
      
      // 优化2: 分割关键词并进行过滤和验证
      let keywordArray = keywords.split(',')
        .map(keyword => {
          // 去除前后空格
          let trimmedKeyword = keyword.trim();
          // 去除可能的引号
          trimmedKeyword = trimmedKeyword.replace(/^["'‘’“”]+|["'‘’“”]+$/g, '');
          return trimmedKeyword;
        })
        .filter(keyword => {
          // 过滤空字符串
          if (!keyword || keyword.length === 0) return false;
          // 过滤单个字符（除非是非常重要的术语）
          if (keyword.length === 1 && !['AI', '大', '新', '热'].includes(keyword)) return false;
          // 过滤过于宽泛的词汇
          const broadKeywords = ['新闻', '报道', '消息', '事件', '发展', '研究', '探讨', '分析', '情况', '现状'];
          if (broadKeywords.includes(keyword)) return false;
          return true;
        });
      
      // 优化3: 确保关键词数量在合理范围内
      keywordArray = keywordArray.slice(0, 5);
      
      return keywordArray;
    } else {
      throw new Error('No keywords returned from AI API');
    }
  } catch (error) {
    console.error('Error calling AI API for keyword extraction:', error);
    throw error;
  }
};

module.exports = {
  summarizeNews,
  extractKeywords
};