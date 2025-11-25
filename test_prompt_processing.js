// Test script for intelligent prompt processing mechanism
import promptProcessingService from './backend/services/promptProcessingService.js';

// Sample news content for testing
const sampleNews = `
2024年6月15日，在上海市浦东新区，同济大学与上海市卫生健康委员会共同签署了一项战略合作协议，旨在推动AI大模型在医疗领域的应用与发展。

据了解，此次合作将聚焦于智能医疗诊断、医疗数据安全、AI辅助手术等多个前沿领域。同济大学将发挥其在计算机科学和人工智能领域的优势，上海市卫生健康委员会则将提供丰富的医疗数据资源和临床应用场景。

双方表示，将共同构建一个开放、共享的AI医疗创新平台，吸引更多国内外优秀科研团队和企业参与，推动AI大模型技术在医疗领域的落地应用，为人民群众提供更加高效、精准的医疗服务。

此外，合作还将包括人才培养、标准制定等方面，旨在打造国内领先、国际一流的AI医疗创新生态系统，助力上海市建设成为全球科技创新中心。
`;

// Test the extractTopElements function
console.log('Testing intelligent prompt processing...');
console.log('========================================');
console.log('Sample News Content:');
console.log(sampleNews);
console.log('========================================');

const topElements = promptProcessingService.extractTopElements(sampleNews);
console.log('Top 3 Most Important Elements:');
topElements.forEach((element, index) => {
  console.log(`${index + 1}. ${element}`);
});

console.log('========================================');
console.log('Test completed successfully!');
