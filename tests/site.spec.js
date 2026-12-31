const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => { throw error; });
});

test('মূল পৃষ্ঠা, বাংলা শিরোনাম এবং startup popup দেখা যায়', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/শুভ নববর্ষ ২০২৭, মিমি/);
  await expect(page.getByRole('heading', { name: /শুভ নববর্ষ/ }).first()).toBeVisible();
  await expect(page.locator('#startModal')).toBeVisible();
  await expect(page.locator('#startTapBtn')).toBeVisible();
  await expect(page.locator('#bgVideoMain')).toHaveAttribute('src', 'assets/video/mimi-bg.mp4');
});

test('startup popup-এর ট্যাপ popup বন্ধ করে এবং sound control প্রস্তুত করে', async ({ page }) => {
  await page.goto('/');
  const video = page.locator('#bgVideoMain');
  await expect(video).toHaveJSProperty('muted', true);
  await page.locator('#startTapBtn').click();
  await expect(page.locator('#startModal')).toBeHidden();
  await expect(video).toHaveJSProperty('muted', false);
  await expect(page.locator('#soundToggle')).toBeVisible();
});

test('পাঁচটি পাতা ও আগের/পরের navigation কাজ করে', async ({ page }) => {
  await page.goto('/');
  await page.locator('#homeNextBtn').click();
  await expect(page).toHaveURL(/#letter$/);
  await expect(page.locator('#page-letter')).toBeVisible();
  await page.locator('#nextBtn').click();
  await expect(page).toHaveURL(/#moments$/);
  await expect(page.locator('#page-moments')).toBeVisible();
  await page.locator('#nextBtn').click();
  await expect(page.locator('#page-wish')).toBeVisible();
  await page.locator('#nextBtn').click();
  await expect(page.locator('#page-finale')).toBeVisible();
  await expect(page.locator('#page-finale')).toContainText('তোমাকেই সারা জীবন চাই');
  await page.locator('#prevBtn').click();
  await expect(page.locator('#page-wish')).toBeVisible();
});

test('সরাসরি hash দিয়ে পাঁচটি পাতা খোলা যায়', async ({ page }) => {
  for (const name of ['home', 'letter', 'moments', 'wish', 'finale']) {
    await page.goto('/#' + name);
    await expect(page.locator('#page-' + name)).toBeVisible();
  }
});

test('browser back navigation আগের পাতায় ফেরে', async ({ page }) => {
  await page.goto('/');
  await page.locator('#homeNextBtn').click();
  await page.locator('#nextBtn').click();
  await expect(page.locator('#page-moments')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#page-letter')).toBeVisible();
});

test('গোপন চিঠির লেখা ট্যাপ করলে প্রকাশ পায়', async ({ page }) => {
  await page.goto('/#letter');
  const secret = page.locator('#secretNoteText');
  await expect(secret).toBeHidden();
  await page.locator('#secretNoteToggle').click();
  await expect(secret).toBeVisible();
});

test('প্রতিশ্রুতির কার্ড ট্যাপ করলে অতিরিক্ত বার্তা দেখা যায়', async ({ page }) => {
  await page.goto('/#moments');
  const card = page.locator('#firstPromiseCard');
  await card.click();
  await expect(card.locator('.memory-secret')).toBeVisible();
  await expect(card).toHaveAttribute('aria-expanded', 'true');
});

test('শুভেচ্ছা ফর্মে লেখা পাঠালে modal খোলে এবং বন্ধ করা যায়', async ({ page }) => {
  await page.route('https://formspree.io/**', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true })
  }));
  await page.goto('/#wish');
  await page.locator('#wishInput').fill('শুভ নববর্ষ ২০২৭');
  await page.locator('#wishForm button[type="submit"]').click();
  await expect(page.locator('#wishModal')).toBeVisible();
  await expect(page.locator('#modalWish')).toContainText('শুভ নববর্ষ ২০২৭');
  await page.locator('#wishModalClose').click();
  await expect(page.locator('#wishModal')).toBeHidden();
});

test('গান বন্ধ/চালু করার sound toggle-এ accessible state আছে', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#soundToggle');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

test('countdown-এর মান ও প্রয়োজনীয় asset URL আছে', async ({ page }) => {
  await page.goto('/');
  for (const id of ['countDays', 'countHours', 'countMinutes', 'countSeconds']) {
    await expect(page.locator('#' + id)).not.toBeEmpty();
  }
  const assets = await page.evaluate(() => ({
    css: [...document.styleSheets].some(sheet => sheet.href && sheet.href.includes('assets/css/style.css')),
    js: [...document.scripts].some(script => script.src.includes('assets/js/app.js')),
    video: document.querySelector('#bgVideoMain').getAttribute('src')
  }));
  expect(assets.css).toBeTruthy();
  expect(assets.js).toBeTruthy();
  expect(assets.video).toBe('assets/video/mimi-bg.mp4');
});

test('মোবাইল viewport-এ মূল কনটেন্ট দৃশ্যমান এবং horizontal overflow নেই', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.locator('#startModal')).toBeVisible();
  await expect(page.getByRole('heading', { name: /শুভ নববর্ষ/ }).first()).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
});
