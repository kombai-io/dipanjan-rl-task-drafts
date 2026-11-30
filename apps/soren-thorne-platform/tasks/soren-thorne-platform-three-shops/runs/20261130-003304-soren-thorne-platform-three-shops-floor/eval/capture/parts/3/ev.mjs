import { done } from './harness/tools/capture-kit.mjs';
import { buildC3 } from './lib.mjs';
const p = await buildC3();
await p.screenshot({path:'_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/capture/parts/3/evidence/V15-c3-switched.png', fullPage:true});
await done();
