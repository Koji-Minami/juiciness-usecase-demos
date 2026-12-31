import { expect, test } from '@playwright/test';

test.describe('製造業 部品発注システム', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear();
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        throw new Error(`Console error: ${msg.text()}`);
      }
    });
  });

  test('一覧表示・5ステップ申請・承認シミュレーション', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: '申請済み発注の承認状況' })).toBeVisible();

    const table = page.getByTestId('order-list-table');
    await expect(table).toBeVisible();
    await expect(table.getByRole('link', { name: 'PO-2026-0142' })).toBeVisible();

    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toMatch(/rgb\(248, 250, 252\)|rgb\(255, 255, 255\)/);

    await page.getByRole('link', { name: '新規発注申請' }).click();
    await expect(page.getByTestId('wizard-page')).toBeVisible();

    await page.getByTestId('field-title').fill('E2E検証用 高額部品発注');
    await page.getByTestId('field-mfg-code').fill('MFG-2026-E2E-01');
    await page.getByTestId('field-delivery-date').fill('2027-03-01');
    await page.getByTestId('wizard-next').click();

    await expect(page.getByTestId('wizard-step-2')).toBeVisible();
    await page.getByTestId('line-item-name').fill('検証用大型モジュール');
    await page.getByTestId('line-item-qty').fill('10');
    await page.getByTestId('line-item-price').fill('60000');
    await expect(page.getByTestId('high-amount-note')).toBeVisible();
    await page.getByTestId('wizard-next').click();

    await expect(page.getByTestId('wizard-step-3')).toBeVisible();
    await page.getByTestId('attach-sample-quote').click();
    await page.getByTestId('attach-sample-competitive').click();
    await page.getByTestId('wizard-next').click();

    await expect(page.getByTestId('wizard-step-4')).toBeVisible();
    await expect(page.getByTestId('approval-route-list')).toContainText('部長');
    await expect(page.getByTestId('approval-route-list')).toContainText('購買部');
    await page.getByTestId('wizard-next').click();

    await expect(page.getByTestId('wizard-step-5')).toBeVisible();
    await page.getByTestId('submit-order').click();

    await expect(page.getByTestId('approver-simulation')).toBeVisible();
    await expect(page.getByText('承認待ち', { exact: true }).first()).toBeVisible();

    await page.getByTestId('simulate-approve').click();
    await expect(page.getByTestId('approver-simulation')).toBeVisible();

    let safety = 0;
    while ((await page.getByTestId('approver-simulation').count()) > 0 && safety < 6) {
      await page.getByTestId('simulate-approve').click();
      safety += 1;
    }

    await expect(page.getByText('検収待ち').first()).toBeVisible();
    await expect(page.getByTestId('inspection-pending-banner')).toBeVisible();

    await page.getByRole('link', { name: '検収画面を開く' }).click();
    await expect(page.getByTestId('inspection-detail-page')).toBeVisible();
    await page.getByTestId('inspection-complete').click();
    await expect(page.getByTestId('inspection-list-page')).toBeVisible();

    await page.goto('/');
    await expect(page.getByText('承認済・発注済').first()).toBeVisible();
  });

  test('検収待ち一覧から検収確定', async ({ page }) => {
    await page.goto('/inspection');
    await expect(page.getByTestId('inspection-table')).toBeVisible();
    await page.getByTestId('open-inspection-PO-2026-0118').click();
    await page.getByTestId('inspection-complete').click();
    await expect(page.getByTestId('inspection-list-page')).toBeVisible();
    await expect(page.getByText('検収待ちの発注はありません。')).toBeVisible();
  });

  test('差し戻しシミュレーション', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'PO-2026-0168' }).click();
    await expect(page.getByTestId('approver-simulation')).toBeVisible();
    await page.getByPlaceholder('差し戻しの理由を入力').fill('見積の有効期限を記載してください');
    await page.getByTestId('simulate-reject').click();
    await expect(page.getByTestId('rejection-banner')).toBeVisible();
    await expect(page.getByTestId('edit-resubmit-button')).toBeVisible();
  });
});