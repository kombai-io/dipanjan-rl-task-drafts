import { runCounterAudit } from './audit-counter-history.ts';
import { runMessageAudit } from './audit-message-history.ts';
const mode = process.argv[2];
if (mode === 'counter') runCounterAudit();
else if (mode === 'messages') runMessageAudit();
else throw new Error('Choose counter or messages.');
