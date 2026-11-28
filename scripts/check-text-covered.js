const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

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
  const port = 3459;
  console.log(`Starting static verification server on port ${port}...`);
  const server = await createStaticServer(buildDir, port);

  console.log('Launching browser for text-covered verification...');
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
    { width: 1920, height: 1080, name: '1920 Wide' },
    { width: 1440, height: 900, name: '1440 Desktop' },
    { width: 1024, height: 768, name: '1024 Tablet Landscape' },
    { width: 768, height: 1024, name: '768 Tablet Portrait' },
    { width: 390, height: 844, name: '390 Mobile' },
  ];

  let totalFindings = 0;

  try {
    for (const vp of viewports) {
      console.log(`\n=== Checking text coverage at ${vp.name} (${vp.width}x${vp.height}) ===`);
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

      // Scroll through the page so any IntersectionObserver / whileInView elements become visible
      const docHeight = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= docHeight; y += Math.max(300, Math.floor(vp.height * 0.7))) {
        await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
        await page.waitForTimeout(80);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);

      // Inject * { pointer-events: auto !important } so decorative layers can be hit-tested
      await page.addStyleTag({
        content: `* { pointer-events: auto !important; }`,
      });

      const findings = await page.evaluate(() => {
        const results = [];
        const musicBar = document.querySelector('.comic-fixed-music-bar');
        const musicBarHeight = musicBar ? musicBar.getBoundingClientRect().height : 56;

        function getSelector(el) {
          if (!el || el.nodeType !== 1) return '';
          let sel = el.tagName.toLowerCase();
          if (el.id) sel += `#${el.id}`;
          if (el.className && typeof el.className === 'string') {
            const classes = el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3);
            if (classes.length) sel += '.' + classes.join('.');
          }
          return sel;
        }

        function getSectionName(el) {
          const sec = el.closest('section, header, footer, aside, nav');
          if (!sec) return 'root';
          if (sec.id) return `${sec.tagName.toLowerCase()}#${sec.id}`;
          return getSelector(sec);
        }

        function isVisible(el) {
          let cur = el;
          while (cur && cur.nodeType === 1) {
            const style = window.getComputedStyle(cur);
            if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
              return false;
            }
            cur = cur.parentElement;
          }
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        }

        // Collect all elements that directly contain non-whitespace text nodes
        const allElements = Array.from(document.querySelectorAll('body *'));
        const textElements = allElements.filter((el) => {
          const tag = el.tagName.toLowerCase();
          if (['script', 'style', 'noscript', 'svg', 'path', 'circle', 'rect', 'polygon', 'line'].includes(tag)) {
            return false;
          }
          // Skip hidden flipbook frames or offscreen ticker duplicates
          const hasDirectText = Array.from(el.childNodes).some(
            (n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim().length > 0
          );
          if (!hasDirectText) return false;
          return isVisible(el);
        });

        for (const el of textElements) {
          const isInMusicBar = Boolean(el.closest('.comic-fixed-music-bar'));
          const isTicker = Boolean(el.closest('.comic-ticker-container, .comic-ticker-wrap'));

          // Scroll into view below the fixed music bar
          if (!isInMusicBar) {
            el.scrollIntoView({ block: 'center', inline: 'nearest' });
            const afterRect = el.getBoundingClientRect();
            if (afterRect.top < musicBarHeight + 8) {
              window.scrollBy(0, afterRect.top - (musicBarHeight + 16));
            }
          }

          // Find first text node with non-whitespace content
          const textNode = Array.from(el.childNodes).find(
            (n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim().length > 0
          );
          if (!textNode) continue;

          const range = document.createRange();
          range.selectNodeContents(textNode);
          const clientRects = Array.from(range.getClientRects()).filter(
            (r) => r.width > 1 && r.height > 1
          );
          if (!clientRects.length) continue;

          const firstLine = clientRects[0];
          const snippet = textNode.nodeValue.trim().slice(0, 40);
          const section = getSectionName(el);
          const selector = getSelector(el);

          // Check if text box extends past the edge of a clipped container
          if (!isTicker) {
            let parent = el.parentElement;
            while (parent && parent !== document.body) {
              const pStyle = window.getComputedStyle(parent);
              if (pStyle.clipPath && pStyle.clipPath !== 'none') {
                const pRect = parent.getBoundingClientRect();
                for (const r of clientRects) {
                  if (
                    r.left < pRect.left - 1 ||
                    r.right > pRect.right + 1 ||
                    r.top < pRect.top - 1 ||
                    r.bottom > pRect.bottom + 1
                  ) {
                    results.push({
                      type: 'CLIPPED_OVERFLOW',
                      section,
                      selector,
                      snippet,
                      covering: `clipped ancestor ${getSelector(parent)}`,
                      point: `text(${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}) vs parent(${Math.round(pRect.left)},${Math.round(pRect.top)},${Math.round(pRect.right)},${Math.round(pRect.bottom)})`,
                    });
                    break;
                  }
                }
              }
              parent = parent.parentElement;
            }
          }

          // Sample 3 points (left, center, right) at mid-height of the first line
          const midY = firstLine.top + firstLine.height / 2;
          if (midY < 0 || midY > window.innerHeight) continue;

          const inset = Math.min(4, firstLine.width * 0.2);
          const samplePoints = [
            { label: 'left', x: firstLine.left + inset, y: midY },
            { label: 'center', x: firstLine.left + firstLine.width / 2, y: midY },
            { label: 'right', x: firstLine.right - inset, y: midY },
          ];

          for (const pt of samplePoints) {
            if (pt.x < 0 || pt.x > window.innerWidth) continue;
            const hit = document.elementFromPoint(pt.x, pt.y);
            if (!hit) continue;

            const isSelfOrDescendant = hit === el || el.contains(hit);
            if (!isSelfOrDescendant) {
              results.push({
                type: 'COVERED_TEXT',
                section,
                selector,
                snippet,
                point: pt.label,
                covering: getSelector(hit),
              });
              break; // Report once per element per viewport
            }
          }
        }

        return results;
      });

      if (findings.length === 0) {
        console.log(`PASS: 0 text-coverage or clipped-overflow issues at ${vp.name}`);
      } else {
        console.error(`FAIL: ${findings.length} issue(s) at ${vp.name}:`);
        findings.forEach((f, idx) => {
          console.error(
            `  [${idx + 1}] ${f.type} | section=${f.section} | el=${f.selector} | "${f.snippet}" | point=${f.point} | covered/clipped by=${f.covering}`
          );
        });
        totalFindings += findings.length;
      }

      await context.close();
    }
  } finally {
    try {
      await Promise.race([
        browser.close(),
        new Promise((r) => setTimeout(r, 2000)),
      ]);
    } catch (e) {}
    if (server.closeAllConnections) server.closeAllConnections();
    server.close();
  }

  console.log(`\nTotal text coverage findings across all 5 viewports: ${totalFindings}`);
  if (totalFindings > 0) {
    process.exit(1);
  }
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
