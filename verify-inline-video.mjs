export default async function run(page, ui) {
  const info = await page.evaluate(() => {
    const boxes = document.querySelectorAll('.instagram-video');
    const first = boxes[0];
    return {
      boxCount: boxes.length,
      hasPoster: !!first.querySelector('.instagram-video-poster'),
      hasPlayer: !!first.querySelector('.instagram-video-player iframe'),
      hasClose: !!first.querySelector('.instagram-video-close'),
      playingBefore: first.classList.contains('is-playing')
    };
  }, undefined, undefined, false);

  await page.evaluate(() => {
    document.querySelector('.instagram-video-poster').click();
  }, undefined, undefined, false);
  await page.waitForTimeout(1200);

  const afterPlay = await page.evaluate(() => {
    const first = document.querySelector('.instagram-video');
    return {
      playingAfter: first.classList.contains('is-playing'),
      iframeSrc: first.querySelector('iframe').src
    };
  }, undefined, undefined, false);

  await page.screenshot({ path: 'video-playing-inline.png' });

  await page.evaluate(() => {
    document.querySelector('.instagram-video-close').click();
  }, undefined, undefined, false);
  await page.waitForTimeout(400);

  const afterClose = await page.evaluate(() => {
    const first = document.querySelector('.instagram-video');
    return {
      playingAfterClose: first.classList.contains('is-playing')
    };
  }, undefined, undefined, false);

  return { ...info, ...afterPlay, ...afterClose };
}
