import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.MEASURE_BASE_URL ?? 'http://127.0.0.1:4175';
const outDir = path.resolve('docs/evidence');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  locale: 'ja-JP',
  colorScheme: 'dark',
  viewport: { width: 1280, height: 800 },
});
await page.addInitScript(() => localStorage.clear());

await page.goto(`${baseURL}/`);
await page.getByTestId('order-list-table').waitFor();
await page.screenshot({ path: path.join(outDir, '01-order-list.png'), fullPage: true });

await page.goto(`${baseURL}/orders/new`);
await page.getByTestId('wizard-next').hover();
await page.getByTestId('nudge-summary-hint').waitFor();
await page.screenshot({ path: path.join(outDir, '02-wizard-nudge.png'), fullPage: true });

await page.goto(`${baseURL}/orders/ord-003`);
await page.getByTestId('simulate-approve').click();
await page.getByTestId('now-loading-cutin').waitFor();
await page.screenshot({ path: path.join(outDir, '03-now-loading-cutin.png'), fullPage: true });
await page.getByTestId('inline-completion-banner').waitFor();
await page.screenshot({ path: path.join(outDir, '04-detail-timeline-completion.png'), fullPage: true });

await page.goto(`${baseURL}/orders/ord-003`);
await page.getByTestId('simulate-reject').click();
await page.getByRole('alert').waitFor();
await page.screenshot({ path: path.join(outDir, '05-reject-reason-alert.png'), fullPage: true });

await browser.close();
console.log('screenshots written to', outDir);
