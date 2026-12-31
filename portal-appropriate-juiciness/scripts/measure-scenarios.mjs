/**
 * S1〜S5 互換計測 + S1-scroll + S6 分離計測。
 * 各シナリオを新規コンテキストで 5 回実行し、中央値を出す。
 *
 * S5 の計測区間:
 *   機能完了まで（read-label 可視 → 一覧 data-read → reload 維持 → 初期化）。
 *   記事詳細の 180ms 入室アニメ完了待ちは含めない。
 *   Playwright の toBeVisible はレイアウト上の表示時点で成立する。
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const EVIDENCE = path.join(ROOT, 'docs/evidence');
const SHOTS = path.join(EVIDENCE, 'screenshots');

const URGENT_ID = 'pa-2026-021';
const HEALTH_CHECK_ID = 'pa-2026-008';
const YEAR_END_TAX_ID = 'pa-2026-011';
const HR_LAST_WEEK_ID = 'pa-2026-014';
const RUNS = 5;

const VARIANTS = {
  appropriate: {
    baseURL: process.env.APPROPRIATE_URL ?? 'http://127.0.0.1:4178',
    storageKey: 'toyoseiki-portal-demo-appropriate',
    urgentSelector: '[data-testid="urgent-banner-link"]',
    shortcutSelector: '[data-testid="shortcut-tile-attendance"]',
    modalSelector: '[data-testid="shortcut-demo-modal"]',
    closeSelector: '[data-testid="shortcut-demo-close"]',
    resetSelector: '[data-testid="reset-demo-data"]',
    forceShortcut: false,
  },
  baseline: {
    baseURL: process.env.BASELINE_URL ?? 'http://127.0.0.1:4176',
    storageKey: 'toyoseiki-portal-demo-baseline',
    urgentSelector: '[data-testid="urgent-banner-link"]',
    shortcutSelector: '[data-testid="shortcut-tile-attendance"]',
    modalSelector: '[data-testid="shortcut-demo-modal"]',
    closeSelector: '[data-testid="shortcut-demo-close"]',
    resetSelector: '[data-testid="reset-demo-data"]',
    forceShortcut: false,
  },
  max: {
    baseURL: process.env.MAX_URL ?? 'http://127.0.0.1:4173',
    storageKey: 'toyoseiki-portal-demo-max',
    urgentSelector: '[data-testid="urgent-ticker-link"]',
    shortcutSelector: '[data-testid="shortcut-attendance"]',
    modalSelector: '[data-testid="demo-not-implemented-modal"]',
    closeSelector: '[data-testid="demo-modal-close"]',
    resetSelector: '[data-testid="reset-demo"]',
    forceShortcut: true,
  },
};

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

async function withPage(browser, variant, fn) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    colorScheme: 'dark',
    baseURL: variant.baseURL,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  await page.evaluate((key) => localStorage.removeItem(key), variant.storageKey);
  await page.reload();
  await page.getByTestId('article-list-page').waitFor({ state: 'visible' });
  try {
    const result = await fn(page);
    return { result, errors };
  } finally {
    await context.close();
  }
}

async function measure(browser, variant, name, fn) {
  const samples = [];
  const extras = [];
  for (let i = 0; i < RUNS; i += 1) {
    const started = Date.now();
    const { result, errors } = await withPage(browser, variant, fn);
    const elapsed = Date.now() - started;
    if (errors.length) {
      throw new Error(`${name} run ${i + 1} console/page errors: ${errors.join(' | ')}`);
    }
    samples.push(typeof result?.ms === 'number' ? result.ms : elapsed);
    extras.push(result ?? {});
  }
  return {
    name,
    samples,
    median: median(samples),
    extras,
  };
}

async function measureAppropriateExtras(browser, variant) {
  const shots = [];
  const { result } = await withPage(browser, variant, async (page) => {
    await mkdir(SHOTS, { recursive: true });
    const shot = async (name) => {
      const file = path.join(SHOTS, name);
      await page.screenshot({ path: file, fullPage: false });
      shots.push(`docs/evidence/screenshots/${name}`);
    };

    await shot('01-top-initial.png');

    await page.evaluate(() => window.scrollTo(0, 1200));
    const bannerBox = await page.getByTestId('urgent-banner').boundingBox();
    await shot('02-scroll-sticky-banner-urgent-row.png');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId('carousel-next').click();
    await page.getByTestId('carousel-slide-1').waitFor({ state: 'visible' });
    await shot('03-carousel-after-next.png');

    await page.getByTestId('shortcut-tile-attendance').click();
    await page.getByTestId('shortcut-loading-cut-in').waitFor({ state: 'visible' });
    await shot('04-shortcut-cut-in.png');
    await page.getByTestId('shortcut-demo-modal').waitFor({ state: 'visible' });
    await shot('05-shortcut-demo-modal.png');
    await page.getByTestId('shortcut-demo-close').click();

    await page.getByTestId('urgent-banner-link').click();
    await page.getByTestId('article-title').waitFor({ state: 'visible' });
    await shot('06-urgent-article-detail.png');
    await page.getByTestId('back-to-list').click();
    await page.getByTestId('urgent-banner').waitFor({ state: 'visible' });
    await shot('07-read-compact-banner.png');

    const infiniteTop = await page.evaluate(
      () =>
        document
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getComputedTiming().iterations === Infinity).length,
    );

    return {
      bannerAfterScroll: bannerBox,
      infiniteTop,
      shots,
    };
  });
  return result;
}

async function runVariant(browser, key) {
  const variant = VARIANTS[key];
  const scenarios = {};

  scenarios.init = await measure(browser, variant, 'Init', async (page) => {
    const t0 = Date.now();
    await page.goto('/');
    await page.getByTestId('article-list-page').waitFor({ state: 'visible' });
    return { ms: Date.now() - t0 };
  });

  scenarios.s1 = await measure(browser, variant, 'S1', async (page) => {
    const t0 = Date.now();
    await page.locator(variant.urgentSelector).click();
    await page.getByTestId('article-title').waitFor({ state: 'visible' });
    return { ms: Date.now() - t0 };
  });

  if (key === 'appropriate') {
    scenarios.s1scroll = await measure(browser, variant, 'S1-scroll', async (page) => {
      await page.evaluate(() => window.scrollTo(0, 1200));
      const box = await page.getByTestId('urgent-banner').boundingBox();
      const inView = Boolean(box && box.y >= 0 && box.y + box.height <= 800);
      const t0 = Date.now();
      await page.getByTestId('urgent-banner-link').click();
      await page.getByTestId('article-title').waitFor({ state: 'visible' });
      return { ms: Date.now() - t0, inView, box };
    });
  } else {
    scenarios.s1scroll = await measure(browser, variant, 'S1-scroll', async (page) => {
      await page.evaluate(() => window.scrollTo(0, 1200));
      const selector =
        key === 'max' ? '[data-testid="urgent-ticker"]' : '[data-testid="urgent-banner"]';
      const loc = page.locator(selector);
      const count = await loc.count();
      let inView = false;
      let box = null;
      if (count > 0) {
        box = await loc.boundingBox();
        inView = Boolean(box && box.y >= 0 && box.y + box.height <= 800);
      }
      return { ms: 0, inView, box, note: '比較用。到達クリックは S1 側で計測' };
    });
  }

  scenarios.s2 = await measure(browser, variant, 'S2', async (page) => {
    const t0 = Date.now();
    await page.getByTestId(`article-row-${URGENT_ID}`).scrollIntoViewIfNeeded();
    await page.getByTestId(`article-link-${URGENT_ID}`).click();
    await page.getByTestId('article-title').waitFor({ state: 'visible' });
    return { ms: Date.now() - t0 };
  });

  const s3Cases = [
    ['s3YearEnd', '年末調整', YEAR_END_TAX_ID],
    ['s3Health', '健康診断', HEALTH_CHECK_ID],
    ['s3Hr', '先週の人事連絡', HR_LAST_WEEK_ID],
  ];
  for (const [id, keyword, articleId] of s3Cases) {
    scenarios[id] = await measure(browser, variant, id, async (page) => {
      const t0 = Date.now();
      await page.getByTestId('filter-keyword').fill(keyword);
      await page.getByTestId(`article-link-${articleId}`).waitFor({ state: 'visible' });
      await page.getByTestId(`article-link-${articleId}`).click();
      await page.getByTestId('article-body').waitFor({ state: 'visible' });
      return { ms: Date.now() - t0 };
    });
  }

  scenarios.s4 = await measure(browser, variant, 'S4', async (page) => {
    const t0 = Date.now();
    await page.getByTestId('filter-category').selectOption('人事');
    await page.getByTestId('result-count').waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-testid="result-count"]');
      return el?.textContent?.includes('4 件を表示');
    });
    return { ms: Date.now() - t0 };
  });

  scenarios.s5 = await measure(browser, variant, 'S5', async (page) => {
    const t0 = Date.now();
    await page.getByTestId(`article-link-${HEALTH_CHECK_ID}`).click();
    await page.getByTestId('read-label').waitFor({ state: 'visible' });
    await page.getByTestId('back-to-list').click();
    await page.waitForFunction((id) => {
      const row = document.querySelector(`[data-testid="article-row-${id}"]`);
      const dot = document.querySelector(`[data-testid="unread-dot-${id}"]`);
      return row?.getAttribute('data-read') === 'true' && !dot;
    }, HEALTH_CHECK_ID);
    await page.reload();
    await page.waitForFunction((id) => {
      const row = document.querySelector(`[data-testid="article-row-${id}"]`);
      return row?.getAttribute('data-read') === 'true';
    }, HEALTH_CHECK_ID);
    page.once('dialog', (d) => d.accept());
    await page.locator(variant.resetSelector).click();
    await page.waitForURL('**/');
    await page.waitForFunction((id) => {
      const row = document.querySelector(`[data-testid="article-row-${id}"]`);
      return row?.getAttribute('data-read') === 'false';
    }, HEALTH_CHECK_ID);
    return {
      ms: Date.now() - t0,
      includesAnimationCompletion: false,
      note: 'S5 は機能完了まで。180ms 入室アニメの完了待ちは含めない。',
    };
  });

  scenarios.s6a = await measure(browser, variant, 'S6-A', async (page) => {
    const t0 = Date.now();
    const clickOpts = variant.forceShortcut ? { force: true } : {};
    await page.locator(variant.shortcutSelector).click(clickOpts);
    if (key === 'appropriate') {
      await page.getByTestId('shortcut-loading-cut-in').waitFor({ state: 'visible' });
      await page.getByTestId('shortcut-loading-label').waitFor({ state: 'visible' });
    } else if (key === 'max') {
      await page.getByTestId('shortcut-cut-in').waitFor({ state: 'visible' });
    } else {
      await page.locator(variant.modalSelector).waitFor({ state: 'visible' });
    }
    return { ms: Date.now() - t0, force: variant.forceShortcut };
  });

  scenarios.s6b = await measure(browser, variant, 'S6-B', async (page) => {
    const t0 = Date.now();
    const clickOpts = variant.forceShortcut ? { force: true } : {};
    await page.locator(variant.shortcutSelector).click(clickOpts);
    await page.locator(variant.modalSelector).waitFor({ state: 'visible' });
    const untilModal = Date.now() - t0;
    await page.locator(variant.closeSelector).click();
    await page.locator(variant.modalSelector).waitFor({ state: 'hidden' });
    return {
      ms: untilModal,
      closeMs: Date.now() - t0 - untilModal,
      intentionalDelayMs: key === 'appropriate' ? 350 : key === 'max' ? 900 : 0,
    };
  });

  if (key === 'appropriate') {
    scenarios.s6c = await measure(browser, variant, 'S6-C', async (page) => {
      await page.getByTestId('shortcut-tile-expense').click();
      await page.getByTestId('shortcut-loading-cut-in').waitFor({ state: 'visible' });
      const t0 = Date.now();
      await page.keyboard.press('Escape');
      await page.getByTestId('shortcut-loading-cut-in').waitFor({ state: 'hidden' });
      const cancelMs = Date.now() - t0;
      await page.waitForTimeout(500);
      const modalCount = await page.getByTestId('shortcut-demo-modal').count();
      return { ms: cancelMs, modalCount };
    });
  }

  let extras = null;
  if (key === 'appropriate') {
    extras = await measureAppropriateExtras(browser, variant);
  }

  return { variant: key, baseURL: variant.baseURL, scenarios, extras };
}

function summarize(report) {
  const lines = [];
  lines.push(`# 計測結果 (${report.generatedAt})`);
  lines.push('');
  lines.push('条件: Playwright Chromium headless / 1280×800 / colorScheme dark / 各5回中央値。');
  lines.push('');
  lines.push('S5 計測区間: 機能完了まで。記事詳細 180ms 入室アニメの完了待ちは含めない。');
  lines.push('カルーセル方向スライド: `translateX(16px)` に統一（8px は不採用）。');
  lines.push('');
  lines.push('| 指標 | baseline | appropriate | max |');
  lines.push('| --- | ---: | ---: | ---: |');

  const keys = [
    ['init', 'Init'],
    ['s1', 'S1'],
    ['s1scroll', 'S1-scroll 到達'],
    ['s2', 'S2'],
    ['s3YearEnd', 'S3 年末調整'],
    ['s3Health', 'S3 健康診断'],
    ['s3Hr', 'S3 先週の人事連絡'],
    ['s4', 'S4'],
    ['s5', 'S5'],
    ['s6a', 'S6-A'],
    ['s6b', 'S6-B'],
    ['s6c', 'S6-C'],
  ];

  for (const [key, label] of keys) {
    const cell = (variant) => {
      const item = report.variants[variant]?.scenarios?.[key];
      if (!item) return '—';
      if (key === 's1scroll' && variant !== 'appropriate') {
        const inView = item.extras?.[0]?.inView;
        return inView ? `${item.median}ms / 画面内` : '画面外';
      }
      return `${item.median}ms`;
    };
    lines.push(`| ${label} | ${cell('baseline')} | ${cell('appropriate')} | ${cell('max')} |`);
  }

  lines.push('');
  lines.push('## 生データ');
  lines.push('');
  lines.push('```json');
  lines.push(JSON.stringify(report, null, 2));
  lines.push('```');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const requested = (process.env.MEASURE_VARIANTS ?? 'appropriate,baseline,max')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  await mkdir(EVIDENCE, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const variants = {};
  try {
    for (const key of requested) {
      process.stdout.write(`measuring ${key}...\n`);
      variants[key] = await runVariant(browser, key);
    }
  } finally {
    await browser.close();
  }

  const report = {
    generatedAt: new Date().toISOString(),
    conditions: {
      viewport: { width: 1280, height: 800 },
      colorScheme: 'dark',
      runs: RUNS,
      s5IncludesAnimationCompletion: false,
      carouselTranslateX: '16px',
    },
    variants,
  };

  await writeFile(path.join(EVIDENCE, 'measurements.json'), `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(path.join(EVIDENCE, 'measurements.md'), `${summarize(report)}\n`);
  process.stdout.write(`wrote ${path.join(EVIDENCE, 'measurements.md')}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
