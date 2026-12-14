export default async function run(page) {
  return await page.evaluate(() => {
    const fc = document.querySelector('.footer-component');
    const children = Array.from(fc.children);
    const rects = [];
    let sum = 0;
    children.forEach((c, idx) => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      rects.push({
        index: idx,
        tag: c.tagName,
        class: c.className,
        top: r.top,
        bottom: r.bottom,
        height: r.height,
        mb: s.marginBottom,
        pb: s.paddingBottom,
        gapBelow: 0,
      });
      sum += r.height;
    });
    for (let i = 0; i < rects.length - 1; i++) {
      rects[i].gapBelow = rects[i + 1].top - rects[i].bottom;
    }
    const fcRect = fc.getBoundingClientRect();
    return {
      componentHeight: fcRect.height,
      childrenSum: sum,
      leftover: fcRect.height - sum,
      children: rects,
      componentStyle: {
        display: getComputedStyle(fc).display,
        flexDirection: getComputedStyle(fc).flexDirection,
        gap: getComputedStyle(fc).gap,
        paddingBottom: getComputedStyle(fc).paddingBottom,
        marginBottom: getComputedStyle(fc).marginBottom,
      },
      bodyBottom: document.body.getBoundingClientRect().bottom,
      footerBottom: document.querySelector('.footer').getBoundingClientRect().bottom,
      bodyPaddingBottom: getComputedStyle(document.body).paddingBottom,
      bodyMarginBottom: getComputedStyle(document.body).marginBottom,
    };
  });
}
