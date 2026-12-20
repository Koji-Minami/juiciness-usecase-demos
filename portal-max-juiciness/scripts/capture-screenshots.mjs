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
await page.waitForSelector('[data-testid="article-list"]');

await page.screenshot({
  path: '/opt/cursor/artifacts/portal-max-juiciness-list-urgent-position.png',
  fullPage: true,
});

await page.getByTestId('article-link-pa-2026-021').click();
await page.waitForSelector('[data-testid="article-detail"]');
await sleep(500);
await page.screenshot({
  path: '/opt/cursor/artifacts/portal-max-juiciness-detail-urgent-system-outage.png',
  fullPage: true,
});

await browser.close();
preview.kill();
process.exit(0);