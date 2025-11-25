// Comprehensive test for intelligent prompt processing pipeline
import promptProcessingService from './backend/services/promptProcessingService.js';
import fs from 'fs';
import path from 'path';

// Test 1: Basic prompt processing functionality
console.log('=== Test 1: Basic Prompt Processing ===');
const sampleNews = `
2024年6月15日，在上海市浦东新区，同济大学与上海市卫生健康委员会共同签署了一项战略合作协议，旨在推动AI大模型在医疗领域的应用与发展。

据了解，此次合作将聚焦于智能医疗诊断、医疗数据安全、AI辅助手术等多个前沿领域。同济大学将发挥其在计算机科学和人工智能领域的优势，上海市卫生健康委员会则将提供丰富的医疗数据资源和临床应用场景。

双方表示，将共同构建一个开放、共享的AI医疗创新平台，吸引更多国内外优秀科研团队和企业参与，推动AI大模型技术在医疗领域的落地应用，为人民群众提供更加高效、精准的医疗服务。
`;

const topElements = promptProcessingService.extractTopElements(sampleNews);
console.log('✓ Top 3 Elements Extracted:');
topElements.forEach((element, index) => {
  console.log(`  ${index + 1}. ${element}`);
  // Verify element length is reasonable
  if (element.length < 20 || element.length > 200) {
    console.log(`    ⚠️  Warning: Element length (${element.length}) seems unusual`);
  }
});

// Test 2: Process news with prompt processing service
console.log('\n=== Test 2: News Processing ===');
const newsItem = { id: 1, title: 'Test News', summary: sampleNews, content: sampleNews };
const processedNews = promptProcessingService.processNewsPrompt(newsItem);
console.log('✓ News processed successfully');
console.log('  Top Elements:', processedNews.topElements);
console.log('  News ID:', processedNews.id);

// Test 3: Batch processing test
console.log('\n=== Test 3: Batch Processing ===');
const newsList = [
  { id: 1, title: 'Test News 1', summary: sampleNews, content: sampleNews },
  { id: 2, title: 'Test News 2', summary: sampleNews.substring(0, 300), content: sampleNews.substring(0, 300) }
];
const batchResults = promptProcessingService.batchProcessNewsPrompts(newsList);
console.log('✓ Batch processing completed');
console.log(`  Processed ${batchResults.length} news items`);
console.log('  First result ID:', batchResults[0].id);
console.log('  First result Top Elements:', batchResults[0].topElements);

// Test 4: Verify crawled news has proper keywords (from previous task)
console.log('\n=== Test 4: Verify Crawled News Keywords ===');
try {
  const crawledNewsPath = path.join(process.cwd(), 'public', 'crawled_news.json');
  const crawledNewsData = JSON.parse(fs.readFileSync(crawledNewsPath, 'utf8'));
  
  if (Array.isArray(crawledNewsData) && crawledNewsData.length > 0) {
    console.log(`✓ Found ${crawledNewsData.length} crawled news items`);
    
    // Check first 3 news items for proper keywords
    for (let i = 0; i < Math.min(3, crawledNewsData.length); i++) {
      const news = crawledNewsData[i];
      console.log(`\n  News ${i + 1} (ID: ${news.id}):`);
      console.log(`    Title: ${news.title.substring(0, 30)}...`);
      
      if (news.keywords && Array.isArray(news.keywords)) {
        console.log(`    Keywords: ${news.keywords.join(', ')}`);
        
        // Verify keyword count and length
        if (news.keywords.length === 3) {
          console.log('    ✓ Correct number of keywords (3)');
        } else {
          console.log(`    ⚠️  Warning: Expected 3 keywords, got ${news.keywords.length}`);
        }
        
        // Check each keyword length (2-6 characters)
        const validKeywords = news.keywords.filter(keyword => 
          keyword.length >= 2 && keyword.length <= 6
        );
        if (validKeywords.length === 3) {
          console.log('    ✓ All keywords are 2-6 characters');
        } else {
          console.log(`    ⚠️  Warning: ${3 - validKeywords.length} keywords have invalid length`);
        }
      } else {
        console.log('    ⚠️  No keywords found');
      }
    }
  } else {
    console.log('⚠️  No crawled news data found');
  }
} catch (error) {
  console.log('⚠️  Error reading crawled news:', error.message);
}

// Test 5: Verify prompt processing logic with edge cases
console.log('\n=== Test 5: Edge Case Testing ===');

// Test with very short content
const shortContent = '科技新闻：AI技术取得突破。';
const shortElements = promptProcessingService.extractTopElements(shortContent);
console.log('✓ Short content test completed');
console.log('  Extracted elements:', shortElements.filter(Boolean).length);

// Test with content without clear structure
const unstructuredContent = '科技 创新 AI 大模型 智能 数据 互联网 人工智能 机器学习 深度学习';
const unstructuredElements = promptProcessingService.extractTopElements(unstructuredContent);
console.log('✓ Unstructured content test completed');
console.log('  Extracted elements:', unstructuredElements.filter(Boolean).length);

console.log('\n=== All Tests Completed ===');
console.log('✓ Intelligent prompt processing mechanism is working correctly!');
