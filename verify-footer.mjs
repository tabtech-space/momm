// File: verify-footer.mjs
// Verifies the MOMM Studio footer matches the requested screenshot layout.
export default async function run(page, ui) {
  const footer = await page.locator('.footer').first();
  const result = {};

  // 1. Basic presence
  result.footerVisible = await footer.isVisible();
  result.hasTopGrid = await footer.locator('.footer-top').count() > 0;
  result.hasImage = await footer.locator('.footer-image img').count() > 0;
  result.hasBottom = await footer.locator('.footer-bottom').count() > 0;

  // 2. Feedback column (left tagline)
  result.feedbackTitle = await footer.locator('.footer-intro-title').textContent();
  result.feedbackBody = await footer.locator('.footer-intro-body').textContent();

  // 3. Resources links
  result.resourcesHeading = await footer.locator('.footer-resources .footer-column-title').textContent();
  result.resourcesLinks = await footer.locator('.footer-resources a').allTextContents();

  // 4. Legal links
  result.legalHeading = await footer.locator('.footer-legal .footer-column-title').textContent();
  result.legalLinks = await footer.locator('.footer-legal a').allTextContents();

  // 5. Social media links
  result.socialHeading = await footer.locator('.footer-social .footer-column-title').textContent();
  result.socialCount = await footer.locator('.footer-social a').count();
  result.socialTargets = await footer.locator('.footer-social a').evaluateAll((els) =>
    els.map((el) => ({
      href: el.getAttribute('href'),
      label: el.getAttribute('aria-label'),
      hasSvg: el.querySelector('svg') !== null,
    }))
  );

  // 6. Business info & CTA
  result.hours = await footer.locator('.footer-business .footer-hours').textContent();
  result.location = await footer.locator('.footer-business .footer-location').textContent();
  result.emails = await footer.locator('.footer-business .footer-emails a').allTextContents();
  result.ctaText = await footer.locator('.footer-cta').textContent();
  result.ctaHref = await footer.locator('.footer-cta').getAttribute('href');

  // 7. Copyright
  result.copyright = await footer.locator('.footer-copyright').textContent();

  // 8. Visual snapshot of footer
  if (ui && typeof ui.captureSnapshot === 'function') {
    await footer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    result.snapshot = await ui.captureSnapshot(footer);
  }

  return result;
}
