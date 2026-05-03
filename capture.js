const puppeteer = require('puppeteer');
const fs = require('fs');

async function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

async function takeScreenshots() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  console.log('Taking landing page screenshot...');
  await page.goto('http://localhost:3000/');
  await delay(2000); // Wait for preloader
  await page.screenshot({ path: './screenshots/landing_page_v3.png' });

  console.log('Taking menu page screenshot...');
  await page.goto('http://localhost:3000/menu');
  await delay(3000); // Wait for items
  await page.screenshot({ path: './screenshots/menu_page_v3.png' });

  console.log('Taking cart page screenshot...');
  // Add item to cart first via localstorage
  await page.evaluate(() => {
    localStorage.setItem('cart', JSON.stringify({"64a1f5...": 1})); // Mock
  });
  await page.goto('http://localhost:3000/cart');
  await delay(2000);
  await page.screenshot({ path: './screenshots/cart_page_v3.png' });

  console.log('Taking admin login screenshot...');
  await page.goto('http://localhost:3000/admin');
  await delay(2000);
  await page.screenshot({ path: './screenshots/admin_login_v3.png' });

  console.log('Logging in to admin...');
  await page.type('input[type="password"]', 'canteen123');
  await page.click('button');
  await delay(2000);
  
  console.log('Taking admin orders screenshot...');
  await page.screenshot({ path: './screenshots/admin_orders_v3.png' });

  console.log('Taking admin inventory screenshot...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const invBtn = buttons.find(b => b.textContent.includes('Inventory') || b.textContent.includes('INVENTORY'));
    if (invBtn) invBtn.click();
  });
  await delay(2000);
  await page.screenshot({ path: './screenshots/admin_menu_v3.png' });

  console.log('Taking admin sales screenshot...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const salesBtn = buttons.find(b => b.textContent.includes('Sales') || b.textContent.includes('SALES'));
    if (salesBtn) salesBtn.click();
  });
  await delay(3000); // Wait for charts
  await page.screenshot({ path: './screenshots/admin_sales_v3.png' });

  await browser.close();
  console.log('Done.');
}

takeScreenshots().catch(console.error);
