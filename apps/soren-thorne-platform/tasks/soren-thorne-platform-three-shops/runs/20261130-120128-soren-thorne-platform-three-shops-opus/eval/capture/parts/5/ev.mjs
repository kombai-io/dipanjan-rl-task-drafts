import { open, goto, done } from './harness/tools/capture-kit.mjs';
const d = await open({ clock: 'A', desk: 'fort-greene' });
await goto(d, '/desk/stock');
await d.getByLabel(/piece name/i).fill('polo');
await d.getByRole('button',{name:/search stock/i}).click();
await d.waitForLoadState('networkidle');
await d.screenshot({ path: '_runs/20261130-120128-soren-thorne-platform-three-shops-opus/eval/capture/parts/5/evidence/V30-stock-polo-detail.png', fullPage: true });
await done();
