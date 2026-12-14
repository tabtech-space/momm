// QA helper to drive the footer via browser-automation skill
export default async function run(page, ui) {
  const footer = await page.locator('.footer').first();
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  const result = {
    footerVisible: await footer.isVisible(),
    hasTopGrid: await footer.locator('.footer-top').count() > 0,
    hasImage: await footer.locator('.footer-image img').count() > 0,
    hasBottom: await footer.locator('.footer-bottom').count() > 0,
    feedbackTitle: await footer.locator('.footer-intro-title').textContent(),
    feedbackBody: await footer.locator('.footer-intro-body').textContent(),
    resourcesHeading: await footer.locator('.footer-resources .footer-column-title').textContent(),
    resourcesLinks: await footer.locator('.footer-resources a').allTextContents(),
    legalHeading: await footer.locator('.footer-legal .footer-column-title').textContent(),
    legalLinks: await footer.locator('.footer-legal a').allTextContents(),
    socialHeading: await footer.locator('.footer-social .footer-column-title').textContent(),
    socialCount: await footer.locator('.footer-social a').count(),
    hours: await footer.locator('.footer-business .footer-hours').textContent(),
    location: await footer.locator('.footer-business .footer-location').textContent(),
    emails: await footer.locator('.footer-business .footer-emails a').allTextContents(),
    ctaText: await footer.locator('.footer-cta').textContent(),
    ctaHref: await footer.locator('.footer-cta').getAttribute('href'),
    copyright: await footer.locator('.footer-copyright').textContent(),
  };

  return result;
}
