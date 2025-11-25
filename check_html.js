// 检查网页HTML结构的脚本
import axios from 'axios';

const keyword = '高市早苗';
const searchUrl = `https://www.chinaso.com/newssearch/all/allResults?q=${encodeURIComponent(keyword)}`;

const checkHtml = async () => {
  try {
    console.log('正在获取网页HTML结构...');
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 10000
    });
    
    console.log(`请求成功，状态码: ${response.status}`);
    
    // 保存HTML到文件，方便查看
    const fs = await import('fs');
    const path = await import('path');
    
    const htmlFile = path.join(process.cwd(), 'chinaso.html');
    fs.writeFileSync(htmlFile, response.data, 'utf8');
    
    console.log(`HTML结构已保存到: ${htmlFile}`);
    console.log('请查看文件以了解正确的CSS选择器');
    
    // 简单分析HTML结构
    console.log('\nHTML结构预览:');
    console.log(response.data.substring(0, 500) + '...');
    
  } catch (error) {
    console.error('获取HTML结构时出现错误:', error.message);
  }
};

checkHtml();
