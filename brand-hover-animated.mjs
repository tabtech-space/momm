export default async function run(page, ui) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://localhost:3457');
  await page.waitForTimeout(800);

  const brandSection = await page.locator('.section-brand');
  await brandSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  const cards = await page.locator('.brand-card').all();
  const results = [];

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const box = await card.boundingBox();

    // Move mouse away first
    await page.mouse.move(0, 0);
    await page.waitForTimeout(200);

    // Hover over card
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

    // Capture mid-animation frames
    const frames = [];
    for (let f = 0; f < 6; f++) {
      await page.waitForTimeout(80);
      const path = `brand-card-${i + 1}-frame-${f}.png`;
      await page.screenshot({ path, clip: { x: box.x - 10, y: box.y - 10, width: box.width + 20, height: box.height + 20 } });
      frames.push(path);
    }

    const svg = await card.locator('svg.brand-card_bg');
    const inner = await svg.innerHTML();
    const fillMatch = inner.match(/fill="([^"]+)"/);
    const fill = fillMatch ? fillMatch[1] : null;

    results.push({ card: i + 1, fill, frames });
  }

  return { results };
}
