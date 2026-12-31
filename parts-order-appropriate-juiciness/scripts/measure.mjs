import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.MEASURE_BASE_URL ?? 'http://127.0.0.1:4175';
const outFile = process.env.MEASURE_OUT ?? 'docs/evidence/metrics.json';
const outDir = path.dirname(path.resolve(outFile));

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

async function infiniteCount(page) {
  return page.evaluate(
    () => document.getAnimations().filter((animation) => animation.effect?.getTiming().iterations === Infinity).length,
  );
}

async function clickAndMeasure(page, click, readySelector, visibleSelector) {
  await page.evaluate((selector) => {
    window.__measureStart = 0;
    const el = document.querySelector(selector);
    el?.addEventListener(
      'click',
      () => {
        window.__measureStart = performance.now();
      },
      { once: true, capture: true },
    );
  }, click.selector);
  await click.locator.click();
  await page.waitForSelector(readySelector, { state: 'attached' });
  const attached = await page.evaluate(() => performance.now() - window.__measureStart);
  await page.waitForSelector(visibleSelector ?? readySelector, { state: 'visible' });
  const visible = await page.evaluate(() => performance.now() - window.__measureStart);
  return { attached, visible };
}

async function measureOnce(page) {
  await page.addInitScript(() => localStorage.clear());
  await page.goto(`${baseURL}/`);
  await page.getByTestId('order-list-table').waitFor();
  const listInfinite = await infiniteCount(page);

  const listLink = page.getByRole('link', { name: 'PO-2026-0168' });
  const listTiming = await clickAndMeasure(
    page,
    { locator: listLink, selector: 'a[href="/orders/ord-003"]' },
    '[data-testid="approver-simulation"]',
  );
  await page.waitForTimeout(180);
  const detailInfinite = await infiniteCount(page);

  await page.goto(`${baseURL}/orders/new`);
  await page.getByTestId('wizard-page').waitFor();
  await page.getByTestId('field-title').fill('計測用');
  await page.getByTestId('field-mfg-code').fill('MFG-MEASURE');
  await page.getByTestId('field-delivery-date').fill('2027-03-01');
  const stepTiming = await clickAndMeasure(
    page,
    { locator: page.getByTestId('wizard-next'), selector: '[data-testid="wizard-next"]' },
    '[data-testid="wizard-step-2"]',
  );
  const wizardInfinite = await infiniteCount(page);

  await page.goto(`${baseURL}/orders/ord-003`);
  await page.getByTestId('approver-simulation').waitFor();
  await page.evaluate(() => {
    window.__measureStart = 0;
    document.querySelector('[data-testid="simulate-approve"]')?.addEventListener(
      'click',
      () => {
        window.__measureStart = performance.now();
      },
      { once: true, capture: true },
    );
  });
  await page.getByTestId('simulate-approve').click();
  const cutin = page.getByTestId('now-loading-cutin');
  if (await cutin.count()) {
    await cutin.waitFor();
  }
  const cutinVisible = await page.evaluate(() =>
    window.__measureStart ? performance.now() - window.__measureStart : null,
  );
  const cutinInfinite = await infiniteCount(page);
  const banner = page.getByTestId('inline-completion-banner');
  if (await banner.count()) {
    await banner.waitFor();
  } else {
    await page.getByTestId('inspection-pending-banner').waitFor();
  }
  const approveDone = await page.evaluate(() =>
    window.__measureStart ? performance.now() - window.__measureStart : null,
  );

  await page.goto(`${baseURL}/inspection/ord-005`);
  await page.getByTestId('inspection-detail-page').waitFor();
  const inspectionInfinite = await infiniteCount(page);

  return {
    listToDetailDom: Math.round(listTiming.attached),
    listToDetailVisible: Math.round(listTiming.visible),
    step1to2Dom: Math.round(stepTiming.attached),
    step1to2Visible: Math.round(stepTiming.visible),
    cutinVisible: cutinVisible == null ? null : Math.round(cutinVisible),
    approveDone: approveDone == null ? null : Math.round(approveDone),
    infinite: {
      list: listInfinite,
      detail: detailInfinite,
      wizard: wizardInfinite,
      cutin: cutinInfinite,
      inspection: inspectionInfinite,
    },
  };
}

const browser = await chromium.launch();
const runs = [];
for (let i = 0; i < 5; i += 1) {
  const page = await browser.newPage({
    locale: 'ja-JP',
    colorScheme: 'dark',
    viewport: { width: 1280, height: 800 },
  });
  runs.push(await measureOnce(page));
  await page.close();
}
await browser.close();

const numeric = (key) => runs.map((r) => r[key]).filter((v) => typeof v === 'number');
const summary = {
  measuredAt: new Date().toISOString(),
  baseURL,
  viewport: '1280x800',
  locale: 'ja-JP',
  colorScheme: 'dark',
  method: 'click capture performance.now() から対象ノード attached / visible まで',
  runs,
  median: {
    listToDetailDom: median(numeric('listToDetailDom')),
    listToDetailVisible: median(numeric('listToDetailVisible')),
    step1to2Dom: median(numeric('step1to2Dom')),
    step1to2Visible: median(numeric('step1to2Visible')),
    cutinVisible: median(numeric('cutinVisible')),
    approveDone: median(numeric('approveDone')),
  },
};

await mkdir(outDir, { recursive: true });
await writeFile(path.resolve(outFile), `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
