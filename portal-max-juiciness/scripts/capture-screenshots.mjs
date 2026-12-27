import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { createConnection } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 4178;

function waitForPort(port, timeoutMs = 30_000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const socket = createConnection({ port, host: '127.0.0.1' }, () => {
        socket.end();
        resolve();
      });
      socket.on('error', () => {
        socket.destroy();
        if (Date.now() - start > timeoutMs) reject(new Error('preview timeout'));
        else setTimeout(tick, 250);
      });
    };
    tick();
  });
}

const preview = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(PORT)], {
  cwd: root,
  stdio: 'pipe',
});

await waitForPort(PORT);

const browser = await chromium.launch();
const page = await browser.newPage({ colorScheme: 'dark' });
await page.goto(`http://127.0.0.1:${PORT}/`);
await page.evaluate(() => localStorage.removeItem('toyoseiki-portal-demo-max'));
await page.reload();
await page.waitForSelector('[data-testid="hero-carousel"]');
await sleep(1200);

await page.screenshot({
  path: '/opt/cursor/artifacts/portal-max-home-full.png',
  fullPage: true,
});

await page.getByTestId('carousel-dot-0').click();
await sleep(400);
await page.screenshot({
  path: '/opt/cursor/artifacts/portal-max-carousel-slide-0.png',
  fullPage: false,
});

await page.getByTestId('carousel-next').click();
await page.getByTestId('carousel-next').click();
await sleep(500);
await page.screenshot({
  path: '/opt/cursor/artifacts/portal-max-carousel-slide-advanced.png',
  fullPage: false,
});

await browser.close();
preview.kill();
process.exit(0);