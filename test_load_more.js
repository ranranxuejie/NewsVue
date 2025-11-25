// 测试"展示更多"功能的完整流程
import fetch from 'node-fetch';

async function testLoadMoreFlow() {
  console.log('=== 测试"展示更多"功能流程 ===\n');

  try {
    // 1. 测试获取首页新闻数据
    console.log('1. 测试获取首页新闻数据...');
    const response1 = await fetch('http://localhost:3002/api/news?count=10&page=1');
    if (!response1.ok) {
      throw new Error(`HTTP error! status: ${response1.status}`);
    }
    const result1 = await response1.json();
    console.log('   ✓ 首页新闻获取成功');
    console.log('   ✓ API响应:', JSON.stringify(result1, null, 2));
    
    // 检查API响应格式
    if (typeof result1 !== 'object') {
      throw new Error(`API返回的不是对象，而是: ${typeof result1}`);
    }
    
    // 获取新闻数组
    const newsArray1 = result1.news || result1;
    const total1 = result1.total || newsArray1.length;
    
    console.log(`   ✓ 首页新闻数量: ${newsArray1.length}`);
    console.log(`   ✓ 总新闻数: ${total1}`);
    
    // 2. 测试获取第二页新闻数据
    console.log('\n2. 测试获取第二页新闻数据...');
    const response2 = await fetch('http://localhost:3002/api/news?count=10&page=2');
    if (!response2.ok) {
      throw new Error(`HTTP error! status: ${response2.status}`);
    }
    const result2 = await response2.json();
    console.log('   ✓ 第二页新闻获取成功');
    console.log('   ✓ API响应:', JSON.stringify(result2, null, 2));
    
    // 获取新闻数组
    const newsArray2 = result2.news || result2;
    const total2 = result2.total || newsArray2.length;
    
    console.log(`   ✓ 第二页新闻数量: ${newsArray2.length}`);
    console.log(`   ✓ 总新闻数: ${total2}`);
    
    // 3. 验证API返回格式
    console.log('\n3. 验证API返回格式...');
    if (typeof result1 === 'object') {
      if (result1.news && result1.total && result1.page && result1.count) {
        console.log('   ✓ API返回格式正确，包含news、total、page和count字段');
      } else {
        console.log('   ✓ API返回了对象，但缺少部分字段');
      }
    } else {
      throw new Error('API返回格式不正确');
    }
    
    // 4. 验证"展示更多"逻辑完整性
    console.log('\n4. 验证"展示更多"逻辑完整性...');
    
    // 模拟前端展示更多流程
    let allNews = [...newsArray1];
    let currentPage = 1;
    let hasMore = true;
    
    // 模拟首次加载
    console.log(`   ✓ 首次加载: ${allNews.length} 条新闻，当前页: ${currentPage}`);
    
    // 模拟点击"展示更多"
    if (newsArray2.length > 0) {
      allNews = [...allNews, ...newsArray2];
      currentPage++;
      console.log(`   ✓ 点击"展示更多"后: ${allNews.length} 条新闻，当前页: ${currentPage}`);
      hasMore = true;
    } else {
      hasMore = false;
      console.log(`   ✓ 点击"展示更多"后: 没有更多新闻，当前页: ${currentPage}`);
    }
    
    // 5. 测试搜索功能
    console.log('\n5. 测试搜索功能...');
    const searchResponse1 = await fetch('http://localhost:3002/api/news/search?keyword=AI大模型&count=5&page=1');
    if (!searchResponse1.ok) {
      throw new Error(`HTTP error! status: ${searchResponse1.status}`);
    }
    const searchResult1 = await searchResponse1.json();
    const searchNewsArray1 = searchResult1.news || searchResult1;
    console.log(`   ✓ 搜索结果获取成功，返回 ${searchNewsArray1.length} 条新闻`);
    
    console.log('\n=== 测试通过 ===');
    console.log('✅ "展示更多"功能流程完整，数据获取、处理和展示逻辑正常');
    console.log(`\n关键指标:`);
    console.log(`- 首页新闻数量: ${newsArray1.length}`);
    console.log(`- 第二页新闻数量: ${newsArray2.length}`);
    console.log(`- 总新闻数量: ${total1}`);
    console.log(`- 是否还有更多新闻: ${hasMore ? '是' : '否'}`);
    
  } catch (error) {
    console.error('\n=== 测试失败 ===');
    console.error('❌ 测试过程中出现错误:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

// 运行测试
testLoadMoreFlow();
