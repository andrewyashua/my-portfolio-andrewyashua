const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

// Simple static server for build/ directory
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
        res.writeHead(404);
        res.end('Not Found: ' + req.url);
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

async function run() {
  const buildDir = path.resolve(__dirname, '..', 'build');
  const port = 3458;
  console.log(`Starting static verification server on port ${port}...`);
  const server = await createStaticServer(buildDir, port);

  console.log('Launching browser for overlap verification...');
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

  const viewports = [
    { width: 1440, height: 900, name: '1440 Desktop' },
    { width: 1280, height: 800, name: '1280 Laptop' },
    { width: 1024, height: 768, name: '1024 Tablet' },
    { width: 390, height: 844, name: '390 Mobile' },
  ];

  let totalViolations = 0;

  try {
    for (const vp of viewports) {
      console.log(`\n--- Checking overlaps at ${vp.name} (${vp.width}x${vp.height}) ---`);
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        isMobile: vp.width <= 500,
        hasTouch: vp.width <= 500,
      });

      const page = await context.newPage();
      await page.addInitScript(() => {
        sessionStorage.setItem('portfolio_loader_seen', 'true');
      });

      await page.goto(`http://localhost:${port}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);

      const violations = await page.evaluate(() => {
        const issues = [];
        const TOLERANCE = 12; // 12px tolerance for panel borders

        // Collect top-level overlays only (avoid selecting both .comic-sticker AND its inner img.sticker-img)
        // Also ignore internal flipbook panel decorations (which are isolated in the stop-motion canvas panel)
        const overlaySelectors = [
          '.comic-sticker',
          'img.die-cut-sticker:not(.sticker-img):not(.flipbook-frame)',
          '.bubble:not(.flipbook-bubble)',
          '.burst:not(.flipbook-burst)',
        ];

        const overlayEls = [];
        overlaySelectors.forEach((sel) => {
          document.querySelectorAll(sel).forEach((el) => {
            const style = window.getComputedStyle(el);
            if (
              el.offsetParent !== null &&
              style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              parseFloat(style.opacity || '1') > 0
            ) {
              overlayEls.push(el);
            }
          });
        });

        // Collect all protected target elements
        const protectedSelectors = [
          'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
          'p',
          'button', 'a.btn', 'a.nav', 'input', 'textarea',
          '.comic-fixed-music-bar',
          '[data-no-cover="true"]',
        ];

        const protectedEls = [];
        protectedSelectors.forEach((sel) => {
          document.querySelectorAll(sel).forEach((el) => {
            const style = window.getComputedStyle(el);
            if (
              el.offsetParent !== null &&
              style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              parseFloat(style.opacity || '1') > 0
            ) {
              protectedEls.push(el);
            }
          });
        });

        function getDesc(el) {
          const tag = el.tagName.toLowerCase();
          const cls = (el.className && typeof el.className === 'string')
            ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.')
            : '';
          const text = (el.innerText || el.alt || '').slice(0, 25).trim();
          return `<${tag}${cls}> "${text}"`;
        }

        // 1. Check overlays vs protected targets
        for (const overlay of overlayEls) {
          const rA = overlay.getBoundingClientRect();
          if (rA.width <= 0 || rA.height <= 0) continue;

          for (const target of protectedEls) {
            // Ignore if parent/child relationship
            if (overlay === target || overlay.contains(target) || target.contains(overlay)) {
              continue;
            }

            // Ignore if target is the tail inside a speech bubble or burst inner container
            if (target.classList.contains('tail') || target.classList.contains('burst-in')) {
              continue;
            }

            const rB = target.getBoundingClientRect();
            if (rB.width <= 0 || rB.height <= 0) continue;

            // Check rules according to specification:
            // - Bubbles and bursts must NEVER cover any text (h1-h6, p), buttons, or data-no-cover regions
            // - Stickers must not cover headings, buttons, or data-no-cover regions (card corners overlap paper corners by design)
            const isBubbleOrBurst = overlay.classList.contains('bubble') || overlay.classList.contains('burst');
            const isTargetParagraph = target.tagName.toLowerCase() === 'p';
            if (!isBubbleOrBurst && isTargetParagraph) {
              continue; // Card corner stickers overlapping corner of cards is intentional
            }

            // Check bounding intersection with 12px tolerance
            const intersects = (
              rA.left < rB.right - TOLERANCE &&
              rA.right > rB.left + TOLERANCE &&
              rA.top < rB.bottom - TOLERANCE &&
              rA.bottom > rB.top + TOLERANCE
            );

            if (intersects) {
              issues.push({
                type: 'Overlay vs Protected Content',
                overlay: getDesc(overlay),
                target: getDesc(target),
                overlapArea: `${Math.round(rA.width)}x${Math.round(rA.height)} vs ${Math.round(rB.width)}x${Math.round(rB.height)}`,
              });
            }
          }
        }

        function isIntentionalOverlap(elA, elB) {
          const classesA = (elA.className && typeof elA.className === 'string') ? elA.className : '';
          const classesB = (elB.className && typeof elB.className === 'string') ? elB.className : '';
          const hasA = (cls) => classesA.includes(cls);
          const hasB = (cls) => classesB.includes(cls);

          // Hero: hands meeting around HI! burst
          const heroItems = ['comic-hero-hand-human', 'comic-hero-hand-robot', 'comic-hero-burst'];
          if (heroItems.some(hasA) && heroItems.some(hasB)) return true;

          // Work: hands meeting around ZAP! burst
          const workItems = ['comic-work-header-hand-human', 'comic-work-header-hand-robot', 'comic-work-header-burst'];
          if (workItems.some(hasA) && workItems.some(hasB)) return true;

          return false;
        }

        // 2. Check overlays vs other overlays
        for (let i = 0; i < overlayEls.length; i++) {
          const elA = overlayEls[i];
          const rA = elA.getBoundingClientRect();
          if (rA.width <= 0 || rA.height <= 0) continue;

          for (let j = i + 1; j < overlayEls.length; j++) {
            const elB = overlayEls[j];
            if (elA === elB || elA.contains(elB) || elB.contains(elA)) continue;

            // Check if this is an intentional mockup layered design on desktop
            if (window.innerWidth > 500 && isIntentionalOverlap(elA, elB)) {
              continue;
            }

            const rB = elB.getBoundingClientRect();
            if (rB.width <= 0 || rB.height <= 0) continue;

            const intersects = (
              rA.left < rB.right - TOLERANCE &&
              rA.right > rB.left + TOLERANCE &&
              rA.top < rB.bottom - TOLERANCE &&
              rA.bottom > rB.top + TOLERANCE
            );

            if (intersects) {
              issues.push({
                type: 'Overlay vs Overlay Collision',
                overlay: getDesc(elA),
                target: getDesc(elB),
                overlapArea: `${Math.round(rA.width)}x${Math.round(rA.height)} vs ${Math.round(rB.width)}x${Math.round(rB.height)}`,
              });
            }
          }
        }

        return issues;
      });

      if (violations.length > 0) {
        console.warn(`FOUND ${violations.length} overlap issue(s) at ${vp.name}:`);
        violations.forEach((v, idx) => {
          console.warn(`  [${idx + 1}] ${v.type}: ${v.overlay} intersects with ${v.target}`);
        });
        totalViolations += violations.length;
      } else {
        console.log(`PASS: Zero overlaps detected at ${vp.name}.`);
      }

      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (totalViolations > 0) {
    console.error(`\nFAILED: Found ${totalViolations} total overlap violation(s).`);
    process.exit(1);
  } else {
    console.log('\nSUCCESS: All viewports passed with 0 overlaps!');
    process.exit(0);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
