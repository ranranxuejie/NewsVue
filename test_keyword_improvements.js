// Test script to verify the improved keyword extraction functionality
import fetch from 'node-fetch';

// Test case 1: Verify keyword extraction API returns properly formatted keywords
async function testKeywordExtraction() {
  console.log('\n=== Test 1: Keyword Extraction API ===');
  
  const testNews = {
    newsSummary: "OpenAI今日正式发布了GPT-4o多模态模型，该模型能够实时理解图像和视频内容，在视觉理解和语言生成方面表现出显著提升。GPT-4o支持100多种语言，能够处理更长的上下文，并在多个基准测试中取得了SOTA成绩。"
  };
  
  try {
    const response = await fetch('http://localhost:3002/api/extract-keywords', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testNews)
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✓ API request successful');
    
    // Verify response structure
    if (!data || !Array.isArray(data.keywords)) {
      throw new Error('Invalid response format: keywords array not found');
    }
    console.log('✓ Response contains valid keywords array');
    
    // Verify keyword count is between 3-5
    if (data.keywords.length >= 3 && data.keywords.length <= 5) {
      console.log(`✓ Keyword count is within expected range: ${data.keywords.length}`);
    } else {
      console.log(`⚠ Keyword count is outside expected range: ${data.keywords.length} (expected 3-5)`);
    }
    
    // Verify keywords are strings
    const allStrings = data.keywords.every(keyword => typeof keyword === 'string' && keyword.trim() !== '');
    if (allStrings) {
      console.log('✓ All keywords are non-empty strings');
    } else {
      throw new Error('Some keywords are not valid non-empty strings');
    }
    
    console.log('✓ Extracted keywords:', data.keywords);
    return true;
  } catch (error) {
    console.error('✗ Test 1 failed:', error.message);
    return false;
  }
}

// Test case 2: Verify Chinese comma handling and filtering
async function testChineseCommaHandling() {
  console.log('\n=== Test 2: Chinese Comma Handling ===');
  
  // This test simulates a response with Chinese commas that should be properly handled
  // by the improved extraction logic
  
  const testNews = {
    newsSummary: "阿里巴巴集团今日宣布，将在未来五年内投入1000亿元人民币用于数字经济基础设施建设，包括云计算、人工智能和物联网等领域。这一投资计划旨在加强阿里巴巴在全球数字经济领域的领先地位。"
  };
  
  try {
    const response = await fetch('http://localhost:3002/api/extract-keywords', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testNews)
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✓ API request successful');
    console.log('✓ Extracted keywords:', data.keywords);
    
    // Verify no empty keywords (which would indicate improper splitting)
    const hasEmptyKeywords = data.keywords.some(keyword => keyword.trim() === '');
    if (!hasEmptyKeywords) {
      console.log('✓ No empty keywords found (proper comma handling)');
    } else {
      console.log('✗ Empty keywords found (improper comma handling)');
      return false;
    }
    
    // Verify keywords are relevant
    const relevantKeywords = ['阿里巴巴', '数字经济', '云计算', '人工智能', '物联网'];
    const foundRelevantKeywords = data.keywords.filter(keyword => 
      relevantKeywords.includes(keyword)
    );
    
    if (foundRelevantKeywords.length > 0) {
      console.log(`✓ Found relevant keywords: ${foundRelevantKeywords.join(', ')}`);
    } else {
      console.log('⚠ No clearly relevant keywords found in:', data.keywords);
    }
    
    return true;
  } catch (error) {
    console.error('✗ Test 2 failed:', error.message);
    return false;
  }
}

// Test case 3: Verify filtering of irrelevant keywords
async function testKeywordFiltering() {
  console.log('\n=== Test 3: Keyword Filtering ===');
  
  const testNews = {
    newsSummary: "今天天气晴朗，小明和小红一起去公园玩耍。他们看到了许多美丽的花朵，还遇到了一只可爱的小狗。公园里的人们都很开心，享受着美好的周末时光。"
  };
  
  try {
    const response = await fetch('http://localhost:3002/api/extract-keywords', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testNews)
    });
    
    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✓ API request successful');
    console.log('✓ Extracted keywords:', data.keywords);
    
    // Verify no generic/common words that should be filtered out
    const genericWords = ['今天', '一起', '看到', '许多', '遇到', '人们', '都很', '享受'];
    const foundGenericWords = data.keywords.filter(keyword => 
      genericWords.includes(keyword)
    );
    
    if (foundGenericWords.length === 0) {
      console.log('✓ No generic/common words found (proper filtering)');
    } else {
      console.log(`⚠ Found generic words that should be filtered: ${foundGenericWords.join(', ')}`);
    }
    
    // Verify keyword count is appropriate
    if (data.keywords.length >= 3 && data.keywords.length <= 5) {
      console.log(`✓ Keyword count is within expected range: ${data.keywords.length}`);
    } else {
      console.log(`⚠ Keyword count is outside expected range: ${data.keywords.length} (expected 3-5)`);
    }
    
    return true;
  } catch (error) {
    console.error('✗ Test 3 failed:', error.message);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('Running Keyword Extraction Improvement Tests...');
  
  const test1Result = await testKeywordExtraction();
  const test2Result = await testChineseCommaHandling();
  const test3Result = await testKeywordFiltering();
  
  console.log('\n=== Test Results Summary ===');
  console.log(`Test 1 (Keyword Extraction): ${test1Result ? 'PASSED' : 'FAILED'}`);
  console.log(`Test 2 (Chinese Comma Handling): ${test2Result ? 'PASSED' : 'FAILED'}`);
  console.log(`Test 3 (Keyword Filtering): ${test3Result ? 'PASSED' : 'FAILED'}`);
  
  const allTestsPassed = test1Result && test2Result && test3Result;
  console.log(`\nOverall Result: ${allTestsPassed ? 'ALL TESTS PASSED ✅' : 'SOME TESTS FAILED ❌'}`);
  
  return allTestsPassed;
}

// Execute the tests
runAllTests().catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});