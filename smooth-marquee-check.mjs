export default async function run(page, ui) {
  // Scroll the logo section into view.
  await page.evaluate(() => {
    const section = document.querySelector('.section-logo');
    if (section) section.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(500);

  const frames = [];
  for (let i = 0; i < 8; i++) {
    const path = `marquee-frame-${i}.png`;
    await page.screenshot({ path });
    frames.push(path);
    await page.waitForTimeout(900);
  }
  return { frames };
}
