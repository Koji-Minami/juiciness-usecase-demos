import { chromium } from '@playwright/test';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const out = '/opt/cursor/artifacts/parts-order-max';
mkdirSync(out, { recursive: true });
const base = 'http://127.0.0.1:4173';

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1400, height: 900 },
  recordVideo: { dir: out, size: { width: 1400, height: 900 } },
});
const page = await context.newPage();
await page.addInitScript(() => localStorage.clear());

await page.goto(base + '/');
await page.waitForTimeout(600);

await page.getByRole('link', { name: '新規発注申請' }).click();
await page.getByTestId('field-title').fill('動画デモ用発注');
await page.getByTestId('field-mfg-code').fill('MFG-VID-01');
await page.getByTestId('field-delivery-date').fill('2027-08-01');
await page.getByTestId('wizard-next').click();
await page.getByTestId('line-item-name').fill('デモモジュール');
await page.getByTestId('line-item-qty').fill('3');
await page.getByTestId('line-item-price').fill('15000');
await page.waitForTimeout(400);
await page.getByTestId('wizard-next').click();
await page.getByTestId('attach-sample-quote').click();
await page.waitForTimeout(400);
await page.getByTestId('wizard-next').click();
await page.waitForTimeout(400);
await page.getByTestId('wizard-next').click();
await page.waitForTimeout(400);
await page.getByTestId('submit-order').click();
await page.waitForTimeout(1200);

await context.close();
await browser.close();

const video = page.video();
if (video) {
  const raw = await video.path();
  const dest = join(out, 'max-juiciness-wizard-submit-demo.webm');
  renameSync(raw, dest);
  console.log('Saved video to', dest);
}