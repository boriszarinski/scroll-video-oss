// Scrolls the built page to set points and saves screenshots, checking that the video time follows the scroll.
import { chromium } from 'playwright-core';
const out = process.argv[2];
const exe = process.env.CHROME || '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] });
for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  await page.goto('http://localhost:5792/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.getElementById('video').readyState >= 2);
  const points = name === 'desktop' ? [0, 0.12, 0.4, 0.66, 0.92] : [0.4];
  for (const p of points) {
    await page.evaluate((p) => {
      const s = document.getElementById('scrub');
      const top = s.offsetTop + p * (s.offsetHeight - innerHeight);
      scrollTo(0, p === 0 ? 0 : top);
    }, p);
    await page.waitForTimeout(1500);
    const t = await page.evaluate(() => document.getElementById('video').currentTime.toFixed(2));
    const file = `${out}/${name}-${String(Math.round(p * 100)).padStart(3, '0')}.png`;
    await page.screenshot({ path: file });
    console.log(`${name} p=${p} video=${t}s ${file}`);
  }
  await page.close();
}
await browser.close();
