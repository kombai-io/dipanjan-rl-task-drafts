import { open, goto, shoot, saveStorage, done } from './harness/tools/capture-kit.mjs';
export { open, goto, shoot, saveStorage, done };
export async function pick(page, size) {
  await page.locator(`label[data-size="${size}"]`).click();
  await page.waitForTimeout(300);
}
export async function openPickup(page) {
  await page.locator('.accs summary, .accs button', { hasText: /Pickup/i }).first().click();
  await page.waitForTimeout(300);
}
export async function states(view, clock, slug, store, sizes, opts = {}) {
  const p = await open({ clock });
  const path = `/product/${slug}?store=${store}`;
  const nm = opts.name;
  await goto(p, path);
  if (opts.before) await shoot(p, view, `${nm}-before`, { saves: ['open', 'full'] });
  if (opts.acc) {
    await shoot(p, view, `${nm}-accordions`, { saves: ['full'], openAll: true });
    await goto(p, path);
  }
  for (const s of sizes) {
    await pick(p, s);
    await shoot(p, view, `${nm}-${s.toLowerCase()}`, { saves: ['open', 'full'] });
  }
  return p;
}
export async function openAccs(page) {
  await page.evaluate(() => {
    document.querySelectorAll('.accs details').forEach((d) => { d.open = true; });
  });
  const btns = page.locator('.accs [aria-expanded="false"]');
  while (await btns.count()) { await btns.first().click(); await page.waitForTimeout(150); }
  await page.waitForTimeout(400);
}
