import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = process.argv[2] || '/opt/cursor/artifacts/parts-order-max';
mkdirSync(out, { recursive: true });
const base = 'http://127.0.0.1:4173';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.addInitScript(() => localStorage.clear());

await page.goto(base + '/');
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/01-order-list.png`, fullPage: true });

await page.getByRole('link', { name: '新規発注申請' }).click();
await page.waitForSelector('[data-testid="wizard-page"]');
await page.screenshot({ path: `${out}/02-wizard-step1.png`, fullPage: true });

await page.getByTestId('field-title').fill('デモ撮影用 部品発注');
await page.getByTestId('field-mfg-code').fill('MFG-DEMO-01');
await page.getByTestId('field-delivery-date').fill('2027-06-01');
await page.getByTestId('wizard-next').click();
await page.waitForSelector('[data-testid="wizard-step-2"]');
await page.getByTestId('line-item-name').fill('デモ用モジュール');
await page.getByTestId('line-item-qty').fill('2');
await page.getByTestId('line-item-price').fill('12000');
await page.waitForTimeout(350);
await page.screenshot({ path: `${out}/03-wizard-step2.png`, fullPage: true });

await page.getByTestId('wizard-next').click();
await page.waitForSelector('[data-testid="wizard-step-3"]');
await page.getByTestId('attach-sample-quote').click();
await page.waitForSelector('[data-testid="wizard-step-3"]');
await page.waitForTimeout(350);
await page.screenshot({ path: `${out}/04-wizard-step3.png`, fullPage: true });

await page.getByTestId('wizard-next').click();
await page.waitForSelector('[data-testid="wizard-step-4"]');
await page.screenshot({ path: `${out}/05-wizard-step4.png`, fullPage: true });

await page.getByTestId('wizard-next').click();
await page.waitForSelector('[data-testid="wizard-step-5"]');
await page.screenshot({ path: `${out}/06-wizard-step5.png`, fullPage: true });

await page.getByTestId('submit-order').click();
await page.waitForSelector('[data-testid="approver-simulation"]');
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/07-submit-success.png`, fullPage: true });

await page.goto(base + '/');
await page.getByRole('link', { name: 'PO-2026-0142' }).click();
await page.waitForSelector('[data-testid="approver-simulation"]', { timeout: 5000 }).catch(() => {});
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/08-approval-timeline.png`, fullPage: true });

await page.goto(base + '/inspection');
await page.waitForSelector('[data-testid="inspection-list-page"]');
await page.screenshot({ path: `${out}/09-inspection-list.png`, fullPage: true });

await browser.close();
console.log('Saved screenshots to', out);