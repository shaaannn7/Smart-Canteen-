const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  console.log("Starting puppeteer...");
  const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  
  if (!fs.existsSync('screenshots')) {
      fs.mkdirSync('screenshots');
  }

  try {
      console.log('Navigating to landing page...');
      await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
      // Wait a bit for animations
      await new Promise(r => setTimeout(r, 2000));
      await page.screenshot({ path: 'screenshots/hero-preview.png', fullPage: false });
      console.log('Saved hero-preview.png');

      console.log('Navigating to menu...');
      await page.goto('http://localhost:3000/menu', { waitUntil: 'networkidle0', timeout: 30000 });
      await new Promise(r => setTimeout(r, 2000));
      await page.screenshot({ path: 'screenshots/menu.png', fullPage: true });
      console.log('Saved menu.png');

      console.log('Navigating to tracking...');
      await page.goto('http://localhost:3000/history', { waitUntil: 'networkidle0', timeout: 30000 }); // Assuming history or map is tracking
      await new Promise(r => setTimeout(r, 2000));
      await page.screenshot({ path: 'screenshots/tracking.png', fullPage: true });
      console.log('Saved tracking.png');
      
  } catch (error) {
      console.error('Error taking screenshots:', error);
  }
  
  await browser.close();
  console.log('Done.');
})();
