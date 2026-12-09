import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const OUT = '/opt/cursor/artifacts/mobile-before';
const VIEWPORT = { width: 375, height: 812 };
const BASE = 'http://localhost:3000';

fs.mkdirSync(OUT, { recursive: true });

const overflowReport = async (page) => {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const scrollW = Math.max(doc.scrollWidth, body.scrollWidth);
    const clientW = doc.clientWidth;
    const overflowing = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const sticksOut = r.right > clientW + 0.5 || r.left < -0.5;
      if (!sticksOut) continue;
      const style = window.getComputedStyle(el);
      overflowing.push({
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        className: (el.className && String(el.className).slice(0, 200)) || '',
        text: (el.innerText || '').slice(0, 100).replace(/\s+/g, ' '),
        right: Math.round(r.right * 10) / 10,
        left: Math.round(r.left * 10) / 10,
        width: Math.round(r.width * 10) / 10,
        overflowX: style.overflowX,
        whiteSpace: style.whiteSpace,
        display: style.display,
        flexWrap: style.flexWrap,
        minWidth: style.minWidth,
        boxSizing: style.boxSizing,
        paddingRight: style.paddingRight,
        marginRight: style.marginRight,
      });
    }
    overflowing.sort((a, b) => b.right - a.right);

    // Also find wide intrinsic content: scrollWidth > clientWidth on containers
    const wideContainers = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      if (el.scrollWidth > el.clientWidth + 1) {
        wideContainers.push({
          tag: el.tagName.toLowerCase(),
          className: (el.className && String(el.className).slice(0, 200)) || '',
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          text: (el.innerText || '').slice(0, 60).replace(/\s+/g, ' '),
        });
      }
    }
    wideContainers.sort((a, b) => b.scrollWidth - a.scrollWidth);

    return {
      scrollWidth: scrollW,
      clientWidth: clientW,
      overflowPx: scrollW - clientW,
      bodyOverflowX: getComputedStyle(body).overflowX,
      htmlOverflowX: getComputedStyle(doc).overflowX,
      top: overflowing.slice(0, 50),
      wideContainers: wideContainers.slice(0, 30),
    };
  });
};

const login = async (page, email, password) => {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await Promise.all([
    page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
};

const clickTabByText = async (page, label) => {
  const btn = page.locator('nav button').filter({ hasText: new RegExp(label) }).first();
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(600);
    return true;
  }
  return false;
};

const capture = async (page, name) => {
  const shot = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  const report = await overflowReport(page);
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(report, null, 2));
  console.log(`\n=== ${name} === url=${page.url()}`);
  console.log(
    `scrollWidth=${report.scrollWidth} clientWidth=${report.clientWidth} overflow=${report.overflowPx}px bodyOX=${report.bodyOverflowX}`
  );
  console.log(`clipped elements: ${report.top.length}, wide containers: ${report.wideContainers.length}`);
  for (const item of report.top.slice(0, 10)) {
    console.log(
      `  CLIP right=${item.right} left=${item.left} w=${item.width} <${item.tag} class="${item.className}"> "${item.text}"`
    );
  }
  for (const item of report.wideContainers.slice(0, 8)) {
    console.log(
      `  WIDE sw=${item.scrollWidth} cw=${item.clientWidth} <${item.tag} class="${item.className}"> "${item.text}"`
    );
  }
  return report;
};

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});

const summary = {};
const page = await context.newPage();
await login(page, 'admin@smekta.test', 'Admin123!');
await page.goto(`${BASE}/admin/clients/1`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);

const adminTabs = [
  ['admin-overview', null],
  ['admin-tz', 'ТЗ'],
  ['admin-estimate', 'Смета'],
  ['admin-receipts', 'Чеки'],
  ['admin-acts', 'Акты'],
  ['admin-extra', 'Дополнительные'],
  ['admin-finance', 'Финансы'],
  ['admin-photos', 'Фото'],
];
for (const [name, label] of adminTabs) {
  if (label) await clickTabByText(page, label);
  // wait for loading to finish on photos
  if (name === 'admin-photos') {
    await page.waitForTimeout(2000);
  }
  summary[name] = await capture(page, name);
}

// Also check clients list and stats
await page.goto(`${BASE}/admin/clients`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
summary['admin-clients-list'] = await capture(page, 'admin-clients-list');
await page.goto(`${BASE}/admin/stats`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
summary['admin-stats'] = await capture(page, 'admin-stats');

// Client
await context.clearCookies();
const page2 = await context.newPage();
await login(page2, 'client1@smekta.test', 'Client123!');
await page2.goto(`${BASE}/client`, { waitUntil: 'networkidle' });
await page2.waitForTimeout(1000);

const clientTabs = [
  ['client-home', null],
  ['client-tz', 'ТЗ'],
  ['client-estimate', 'Смета'],
  ['client-receipts', 'Чеки'],
  ['client-acts', 'Акты'],
  ['client-extra', 'Дополнительные'],
  ['client-finance', 'Финансы'],
  ['client-photos', 'Фото'],
];
for (const [name, label] of clientTabs) {
  if (label) await clickTabByText(page2, label);
  if (name === 'client-photos') await page2.waitForTimeout(1500);
  summary[name] = await capture(page2, name);
}

fs.writeFileSync(
  path.join(OUT, 'summary.json'),
  JSON.stringify(
    Object.fromEntries(
      Object.entries(summary).map(([k, v]) => [
        k,
        {
          overflowPx: v.overflowPx,
          clipped: v.top.length,
          wide: v.wideContainers.length,
          topClasses: v.top.slice(0, 5).map((t) => t.className),
          wideClasses: v.wideContainers.slice(0, 5).map((t) => t.className),
        },
      ])
    ),
    null,
    2
  )
);

await browser.close();
console.log('\nDone.');
