const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// Simple static file server for build/ directory
function createStaticServer(dir, port) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    let filePath = path.join(dir, reqPath);

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(dir, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        console.error('Server 404/500:', req.url, '->', filePath);
        res.writeHead(404);
        res.end('Not Found: ' + req.url);
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => {
      resolve(server);
    });
  });
}

async function run() {
  const buildDir = path.resolve(__dirname, '..', 'build');
  const port = 3456;
  console.log(`Starting static server on port ${port}...`);
  const server = await createStaticServer(buildDir, port);

  console.log('Launching browser (msedge or chrome)...');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch (e2) {
      browser = await chromium.launch({ headless: true });
    }
  }

  try {
    // 1. Desktop 1440x900
    console.log('Testing Desktop 1440x900...');
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    // Set localStorage / sessionStorage to bypass loader for direct visual inspection
    await page.addInitScript(() => {
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    });

    await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);

    // Full page screenshot
    await page.screenshot({ path: 'portfolio_1440.png', fullPage: true });
    console.log('Captured portfolio_1440.png');

    // Section specific screenshots
    const heroEl = await page.$('.comic-hero-section');
    if (heroEl) {
      await heroEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await heroEl.screenshot({ path: 'test_hero_1440.png' });
      console.log('Captured test_hero_1440.png');
    }

    const workEl = await page.$('#work');
    if (workEl) {
      await workEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await workEl.screenshot({ path: 'test_work_1440.png' });
      console.log('Captured test_work_1440.png');
    }

    const flipbookEl = await page.$('.flipbook-section');
    if (flipbookEl) {
      await flipbookEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await flipbookEl.screenshot({ path: 'test_flipbook_1440_t1.png' });
      console.log('Captured test_flipbook_1440_t1.png');
      await page.waitForTimeout(1000);
      await flipbookEl.screenshot({ path: 'test_flipbook_1440_t2.png' });
      console.log('Captured test_flipbook_1440_t2.png');
    }

    const aboutEl = await page.$('#about');
    if (aboutEl) {
      await aboutEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await aboutEl.screenshot({ path: 'test_about_1440.png' });
      console.log('Captured test_about_1440.png');
    }

    const journalEl = await page.$('#journal');
    if (journalEl) {
      await journalEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await journalEl.screenshot({ path: 'test_journal_1440.png' });
      console.log('Captured test_journal_1440.png');
    }

    const footerEl = await page.$('#footer');
    if (footerEl) {
      await footerEl.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await footerEl.screenshot({ path: 'test_footer_1440.png' });
      console.log('Captured test_footer_1440.png');
    }

    // Fixed Music Bar while scrolled screenshot
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'test_musicbar_scrolled_1440.png',
      clip: { x: 0, y: 0, width: 1440, height: 160 },
    });
    console.log('Captured test_musicbar_scrolled_1440.png');

    // 2. Mobile 390x844
    console.log('Testing Mobile 390x844...');
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.addInitScript(() => {
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    });

    await mobilePage.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
    await mobilePage.waitForTimeout(1200);

    await mobilePage.screenshot({ path: 'portfolio_390.png', fullPage: true });
    console.log('Captured portfolio_390.png');

    const mHero = await mobilePage.$('.comic-hero-section');
    if (mHero) {
      await mHero.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(400);
      await mHero.screenshot({ path: 'test_hero_390.png' });
      console.log('Captured test_hero_390.png');
    }

    const mWork = await mobilePage.$('#work');
    if (mWork) {
      await mWork.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(400);
      await mWork.screenshot({ path: 'test_work_390.png' });
      console.log('Captured test_work_390.png');
    }

    const mobileFlipbookEl = await mobilePage.$('.flipbook-section');
    if (mobileFlipbookEl) {
      await mobileFlipbookEl.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(600);
      await mobileFlipbookEl.screenshot({ path: 'test_flipbook_390_t1.png' });
      console.log('Captured test_flipbook_390_t1.png');
      await mobilePage.waitForTimeout(1000);
      await mobileFlipbookEl.screenshot({ path: 'test_flipbook_390_t2.png' });
      console.log('Captured test_flipbook_390_t2.png');
    }

    const mAbout = await mobilePage.$('#about');
    if (mAbout) {
      await mAbout.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(400);
      await mAbout.screenshot({ path: 'test_about_390.png' });
      console.log('Captured test_about_390.png');
    }

    const mJournal = await mobilePage.$('#journal');
    if (mJournal) {
      await mJournal.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(400);
      await mJournal.screenshot({ path: 'test_journal_390.png' });
      console.log('Captured test_journal_390.png');
    }

    const mFooter = await mobilePage.$('#footer');
    if (mFooter) {
      await mFooter.scrollIntoViewIfNeeded();
      await mobilePage.waitForTimeout(400);
      await mFooter.screenshot({ path: 'test_footer_390.png' });
      console.log('Captured test_footer_390.png');
    }

    // Scrolled Music Bar on Mobile
    await mobilePage.evaluate(() => window.scrollTo(0, 600));
    await mobilePage.waitForTimeout(400);
    await mobilePage.screenshot({
      path: 'test_musicbar_scrolled_390.png',
      clip: { x: 0, y: 0, width: 390, height: 160 },
    });
    console.log('Captured test_musicbar_scrolled_390.png');

    const scrollWidth = await mobilePage.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await mobilePage.evaluate(() => document.documentElement.clientWidth);
    console.log(`Mobile Viewport check: clientWidth=${clientWidth}, scrollWidth=${scrollWidth}`);

    if (scrollWidth > clientWidth) {
      console.warn(`WARNING: Horizontal scroll detected on mobile! scrollWidth (${scrollWidth}) > clientWidth (${clientWidth})`);
    } else {
      console.log('PASS: No horizontal scroll on mobile 390px.');
    }

    await context.close();
    await mobileContext.close();
  } finally {
    await browser.close();
    server.close();
    process.exit(0);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
