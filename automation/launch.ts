import { chromium, type Browser, type Page } from 'playwright';

const GAME_URL = 'http://localhost:5173';

export async function launchGame(): Promise<{ browser: Browser; page: Page }> {
  const headless = process.env.HEADLESS !== 'false';
  const browser = await chromium.launch({
    headless,
    args: ['--window-size=900,560'],
  });

  const context = await browser.newContext({
    viewport: { width: 800, height: 480 },
  });

  const page = await context.newPage();
  await page.goto(GAME_URL);
  await page.waitForFunction(() => Boolean((window as any).__FATMAN_GAME), null, { timeout: 10000 });
  await page.waitForTimeout(500);

  console.log('Fatman game launched at', GAME_URL);
  console.log(`Headless: ${headless ? 'on' : 'off'}`);
  console.log('Press Ctrl+C to close');

  return { browser, page };
}

if (import.meta.url === `file://${process.argv[1]}` ||
    process.argv[1]?.endsWith('launch.ts')) {
  launchGame().then(async ({ browser }) => {
    process.on('SIGINT', async () => {
      await browser.close();
      process.exit(0);
    });
    // Keep alive
    await new Promise(() => {});
  });
}
