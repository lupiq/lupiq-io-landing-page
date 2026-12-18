import {expect, test} from '@playwright/test';
test('playground', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Tools we build.');
  const sitemap = await (await page.request.get('/sitemap-0.xml')).text();
  const hasPosts = sitemap.includes('https://lupiq.io/blog/');
  await expect(page.locator('nav a[href="/blog/"]')).toHaveCount(hasPosts ? 1 : 0);
  if (hasPosts) await expect(page.locator('.notes .post').first()).toBeVisible();
  await page.locator('.intro a').click();
  await expect(page.locator('#our-work')).toBeFocused({timeout: 8500});
  await expect(page.locator('#version')).toBeInViewport();
  const commit = page.getByRole('button', {name: 'Commit to main'});
  const message = page.getByLabel('Commit message');
  const merge = page.getByRole('button', {name: 'Merge & view changelog'});
  const version = page.locator('#version');
  const comparison = page.locator('#comparison svg');
  await expect(comparison).toBeHidden();
  await expect(merge).toBeDisabled();
  await expect(version).toHaveText('v1.2.3');
  await commit.click();
  await expect(comparison).toBeVisible();
  await expect(version).toHaveText('v1.2.4');
  await expect(page.locator('#state')).toHaveText('Open !1');
  await message.fill('feat(api): Add search filters\n\nSearch by author.');
  await expect(version).toHaveText('v1.2.4');
  await commit.click();
  await expect(page.locator('#state')).toHaveText('Open !1');
  await expect(version).toHaveText('v1.3.0');
  await expect(page.locator('#changes li')).toHaveCount(2);
  await merge.click();
  await expect(comparison).toBeHidden();
  await expect(merge).toBeHidden();
  await expect(page.locator('#state')).toContainText('Merged !1');
  await expect(page.locator('#changelog h4')).toHaveText(['Features', 'Bug fixes']);
  await expect(page.locator('#changelog')).toContainText('api: Add search filters');
  await expect(page.locator('#changelog')).toContainText('Search by author.');
  await expect(page.locator('#changelog')).toContainText('Handle empty searches');
  await message.fill('fix: Show missing dates');
  await commit.click();
  await expect(version).toHaveText('v1.3.1');
  await expect(page.locator('#state')).toHaveText('Open !2');
  await expect(page.locator('#changes li')).toHaveCount(1);
  await page.getByRole('button', {name: 'Reset', exact: true}).click();
  await expect(comparison).toBeHidden();
  await expect(version).toHaveText('v1.2.3');
  await expect(merge).toBeDisabled();
  await expect(message).toHaveValue('fix: Handle empty searches');
});

test('validate, hold docs and merge a breaking change on mobile', async ({page}) => {
  await page.setViewportSize({width: 375, height: 750});
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/#demo');
  const message = page.getByLabel('Commit message');
  const commit = page.getByRole('button', {name: 'Commit to main'});
  await message.fill('Missing type');
  await commit.click();
  await expect(message).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('alert')).toContainText('fix:');
  await message.fill('docs: Describe <em>HTML</em>');
  await commit.click();
  await expect(page.locator('#merge')).toBeDisabled();
  await expect(page.locator('#changes')).toContainText('<em>HTML</em>');
  await page.getByRole('button', {name: 'feat!:', exact: true}).click();
  await commit.click();
  await expect(page.locator('#version')).toHaveText('v2.0.0');
  await page.locator('#merge').click();
  await expect(page.locator('#changelog h4')).toHaveText(['Breaking changes', 'Documentation']);
  await expect(page.locator('#changelog em')).toHaveCount(0);
  await expect(page.locator('#changelog')).toContainText('<em>HTML</em>');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
test('system theme and saved preference', async ({page}) => {
  await page.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
  await page.goto('/');
  await expect(page.locator('#theme')).toHaveAccessibleName('Switch to light mode');
  await expect(page.locator('#theme .sun')).toBeVisible();
  await expect(page.locator('#theme .moon')).toBeHidden();
  await page.emulateMedia({colorScheme: 'light'});
  await expect(page.locator('#theme')).toHaveAccessibleName('Switch to dark mode');
  await expect(page.locator('#theme .moon')).toBeVisible();
  await expect(page.locator('#theme .sun')).toBeHidden();
  await page.locator('#theme').click();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 800});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.goto('/privacy/');
  await expect(page.locator('html')).toHaveAttribute('data-active', 'dark');
  await page.getByRole('link', {name: 'Back to home', exact: true}).click();
  await expect(page).toHaveURL('/');
});
test('static links', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled: false, baseURL: 'http://127.0.0.1:4338'});
  await page.goto('/');
  await expect(page.locator('a').filter({hasText: '↗'})).toHaveCount(0);
  const github = page.locator('nav').getByRole('link', {name: 'GitHub', exact: true});
  await expect(github.locator('svg[aria-hidden="true"]')).toBeVisible();
  await expect(page.locator('a[href="https://relwolf.lupiq.io"]')).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://lupiq.io/');
  await expect(page.getByRole('link', {name: /Contact us/})).toHaveAttribute('href', 'https://lupiq.com/en#contact');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  for (const path of ['/', '/imprint/', '/privacy/']) {
    if (path !== '/') await page.goto(path);
    const links = await page
      .locator('a[href]')
      .evaluateAll(anchors =>
        anchors.map(a => [a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')]),
      );
    for (const [href, target, rel] of links) {
      const url = new URL(href!, 'https://lupiq.io');
      if (['http:', 'https:'].includes(url.protocol) && url.origin !== 'https://lupiq.io') {
        expect(target, href!).toBe('_blank');
        expect(rel?.split(' '), href!).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
      } else {
        expect(target, href!).toBeNull();
      }
    }
  }
  await page.close();
});
test('Explore plays the opening sequence on mobile before reaching the playground', async ({page, browserName}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');
  const explore = page.getByRole('link', {name: 'Explore the playground', exact: true});
  await expect(page.locator('.opening a[href="#our-work"]')).toHaveCount(1);
  await expect(explore.locator('svg[aria-hidden="true"]')).toBeVisible();
  await explore.click();
  for (const index of [0, 1, 2]) {
    await page.waitForFunction(
      i => getComputedStyle(document.querySelectorAll('.beats span')[i]).opacity === '1',
      index,
      {
        timeout: 4000,
      },
    );
  }
  if (browserName === 'chromium') {
    const film = page.locator('video');
    await expect(film).toHaveAttribute('src', '/media/mobile.mp4');
    expect(await film.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(2);
  }
  await expect(page.locator('#our-work')).toBeFocused();
  await expect(page).toHaveURL(/#our-work$/);
  await expect(page.locator('#our-work h2').first()).toBeInViewport();
});

test('manual input stops the journey and reduced motion uses the direct link', async ({page}) => {
  await page.goto('/');
  const explore = page.getByRole('link', {name: 'Explore the playground', exact: true});
  await explore.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30);
  await page.keyboard.press('Escape');
  const stopped = await page.evaluate(() => scrollY);
  expect(stopped).toBeLessThan(await page.evaluate(() => innerHeight));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await page.evaluate(() => scrollY)).toBe(stopped);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await explore.click();
  await expect(page.locator('#version')).toBeInViewport({timeout: 1000});
  await expect(page.locator('video')).not.toHaveAttribute('src');
});

test('scrubs the film in both directions', async ({page, browserName}) => {
  test.skip(browserName !== 'chromium', 'Verify H.264 playback with Chrome');
  await page.goto('/');
  await expect(page.locator('#theme')).toBeVisible();
  await page.waitForFunction(() => document.querySelector('.closing .left')?.hasAttribute('style'));
  const time = () => page.locator('video').evaluate(v => (v as HTMLVideoElement).currentTime);
  await page.evaluate(() => scrollTo(0, innerHeight * 1.15));
  await expect.poll(time).toBeGreaterThan(2);
  await page.evaluate(() => scrollTo(0, innerHeight * 0.65));
  await expect.poll(time).toBeLessThan(1);
});
