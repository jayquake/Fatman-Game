import { chromium } from 'playwright';

const GAME_URL = 'http://localhost:5173';

async function recordGameplay(durationSec = 30): Promise<void> {
  console.log(`Recording ${durationSec}s of gameplay...`);

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 800, height: 480 },
    recordVideo: {
      dir: 'recordings/',
      size: { width: 800, height: 480 },
    },
  });

  const page = await context.newPage();
  await page.goto(GAME_URL);
  await page.waitForTimeout(2000);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);

  console.log('Recording in progress... Play the game or it will auto-record.');

  const intervalMs = 5000;
  const screenshotCount = Math.floor((durationSec * 1000) / intervalMs);

  for (let i = 0; i < screenshotCount; i++) {
    await page.waitForTimeout(intervalMs);
    await page.screenshot({ path: `recordings/frame-${i.toString().padStart(4, '0')}.png` });
    console.log(`  Screenshot ${i + 1}/${screenshotCount}`);
  }

  const video = page.video();
  await page.close();
  const videoPath = await video?.path();
  console.log(`\nVideo saved to: ${videoPath}`);

  await context.close();
  await browser.close();
  console.log('Recording complete!');
}

const duration = parseInt(process.argv[2] ?? '30');
recordGameplay(duration);
