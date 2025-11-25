// 智能提示处理服务 - 优先考虑质量而非简单截断
const fs = require('fs');
const path = require('path');

// 定义重要性判断标准：
// 1. 句子包含核心关键词（如主题词、专业术语）
// 2. 句子位于段落开头（通常包含主题句）
// 3. 句子长度适中且包含完整信息
// 4. 句子包含数字、日期或重要事实

// 提取新闻内容中的前3个最重要元素
const extractTopElements = (content) => {
  if (!content || typeof content !== 'string') {
    return ['', '', ''];
  }

  // 清理内容，去除多余空格和换行符
  let cleanedContent = content.trim().replace(/\s+/g, ' ');
  
  // 如果内容过短，直接返回完整内容
  if (cleanedContent.length < 100) {
    return [cleanedContent, '', ''];
  }

  // 将内容分割为句子（基于中文标点符号）
  const sentences = cleanedContent.split(/[。！？]/).filter(sentence => sentence.trim().length > 0);
  
  if (sentences.length === 0) {
    return ['', '', ''];
  }

  // 计算每个句子的重要性分数
  const scoredSentences = sentences.map((sentence, index) => {
    let score = 0;
    
    // 1. 句子长度适中（10-100字符）
    const length = sentence.length;
    if (length >= 10 && length <= 100) {
      score += 2;
    } else if (length > 100 && length <= 200) {
      score += 1;
    }
    
    // 2. 句子位置（越靠前越重要）
    if (index === 0) {
      score += 3; // 首句最重要
    } else if (index === 1) {
      score += 2;
    } else if (index === 2) {
      score += 1;
    }
    
    // 3. 包含数字或日期
    if (/\d/.test(sentence)) {
      score += 2;
    }
    
    // 4. 包含核心关键词
    const coreKeywords = ['AI', '大模型', '智能', '技术', '创新', '发展', '中国', '台湾', '新闻', '研究', '发布', '系统', '平台'];
    const sentenceLower = sentence.toLowerCase();
    coreKeywords.forEach(keyword => {
      if (sentenceLower.includes(keyword.toLowerCase())) {
        score += 1;
      }
    });
    
    // 5. 包含专业术语
    const techTerms = ['GPT', 'OpenAI', '深度学习', '机器学习', '算法', '数据', '算力', '芯片', '软件', '硬件'];
    techTerms.forEach(term => {
      if (sentence.includes(term)) {
        score += 1;
      }
    });
    
    return { sentence, score, index };
  });

  // 按分数降序排序，选择前3个最重要的句子
  const topSentences = scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    // 按原顺序排列，保持内容连贯性
    .sort((a, b) => a.index - b.index)
    .map(item => item.sentence.trim());

  // 确保返回3个元素
  while (topSentences.length < 3) {
    topSentences.push('');
  }

  return topSentences;
};

// 智能处理新闻内容，生成高质量的摘要元素
const processNewsPrompt = (newsItem) => {
  if (!newsItem || !newsItem.summary) {
    return {
      ...newsItem,
      topElements: ['', '', '']
    };
  }

  // 提取前3个最重要的元素
  const topElements = extractTopElements(newsItem.summary);

  return {
    ...newsItem,
    topElements
  };
};

// 批量处理新闻内容
const batchProcessNewsPrompts = (newsList) => {
  return newsList.map(newsItem => processNewsPrompt(newsItem));
};

module.exports = {
  extractTopElements,
  processNewsPrompt,
  batchProcessNewsPrompts
};
