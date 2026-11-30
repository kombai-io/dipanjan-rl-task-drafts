// Helpers for a task's scripted, functional checks (tests/functional/run.mjs), which the harness runs
// once per capture clock against that clock's live stack (lib/atscale/functional.mjs). The script
// imports this module from FUNCTIONAL_KIT_MODULE:
//
//   const { stack, clock, signIn, runDueMessages } = await import(process.env.FUNCTIONAL_KIT_MODULE);
//
//   stack                       { web, desk, office, api, sandbox, messaging }: this clock's origins
//   clock                       { letter, now, timeZone }: the capture clock; the server runs at it
//   await signIn(app, who)      a signed-in session on the platform's API. app is 'desk', 'office',
//                               or 'account' (also 'web'); who is a key of the site's sign-ins
//                               ('fort-greene', 'owner') or an email. Returns
//                               { app, email, fetch(path, init), json(path, init) }: calls to the API
//                               origin with the session's cookie (a plain-object body is sent as JSON).
//                               Throws when the API doesn't confirm the session
//   await runDueMessages()      runs the platform's message sender once, at the server's clock, as
//                               the back office's "Run due messages" does (the site's stack "sender":
//                               a POST, signed in to the office as the owner). With JOBS=off nothing
//                               else ever runs it, so a check can trigger it exactly once, then read
//                               the messaging sandbox. Returns the API's answer
//
// The sign-ins and the sender come from kit.json (CAPTURE_KIT), which the harness writes from the
// site's stack block: "logins" (each app's dev sign-in API and session endpoint) and "sender".
import fs from 'node:fs';

const kit = process.env.CAPTURE_KIT ? JSON.parse(fs.readFileSync(process.env.CAPTURE_KIT, 'utf8')) : {};

export const stack = JSON.parse(process.env.ST_STACK || '{}');
export const clock = {
  letter: process.env.ST_CLOCK_LETTER || null,
  now: process.env.ST_CLOCK_NOW || null,
  timeZone: process.env.ST_CLOCK_TZ || null,
};

const APPS = { account: 'web', customer: 'web', web: 'web', desk: 'desk', office: 'office' };

/** The cookies a response sets, as one Cookie header value ("st_desk=…; …"). */
function cookiesOf(response) {
  const all = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie')].filter(Boolean);
  return all.map((line) => line.split(';')[0].trim()).filter(Boolean).join('; ');
}

/** Sends a request to the API origin with these cookies. A plain-object body goes as JSON. */
function call(cookie, pathAndQuery, init = {}) {
  const headers = { ...(init.headers ?? {}) };
  let body = init.body;
  if (body !== undefined && body !== null && typeof body === 'object' && !(body instanceof URLSearchParams) && !(body instanceof ArrayBuffer)) {
    body = JSON.stringify(body);
    headers['content-type'] ??= 'application/json';
  }
  if (cookie) headers.cookie = cookie;
  return fetch(new URL(pathAndQuery, stack.api), { ...init, headers, body });
}

/** A signed-in session on the platform's API for one app (see the top of this file). */
export async function signIn(app, who) {
  const area = APPS[app];
  if (!area) throw new Error(`functional-kit: no app "${app}" (desk, office or account).`);
  const login = kit.logins?.[area];
  if (!login?.api || !login?.session) throw new Error(`functional-kit: kit.json has no sign-in for ${area} ("logins.${area}" with "api" and "session").`);
  if (!stack.api) throw new Error('functional-kit: ST_STACK has no "api" origin.');
  const email = login.users?.[who] ?? (String(who).includes('@') ? String(who) : null);
  if (!email) throw new Error(`functional-kit: "${who}" isn't one of ${area}'s sign-ins (${Object.keys(login.users ?? {}).join(', ') || 'none'}), or an email.`);
  const signed = await call(null, login.api, { method: 'POST', body: { email } });
  const cookie = cookiesOf(signed);
  if (!signed.ok || !cookie) throw new Error(`functional-kit: signing in to ${area} as ${email} failed (HTTP ${signed.status}).`);
  const check = await call(cookie, login.session);
  const session = check.ok ? await check.json().catch(() => null) : null;
  if (String(session?.email ?? '').toLowerCase() !== email.toLowerCase()) {
    throw new Error(`functional-kit: the ${area} session isn't ${email} after signing in (HTTP ${check.status}: ${JSON.stringify(session)}).`);
  }
  return {
    app: area,
    email,
    fetch: (pathAndQuery, init) => call(cookie, pathAndQuery, init),
    json: async (pathAndQuery, init) => {
      const response = await call(cookie, pathAndQuery, init);
      const text = await response.text();
      if (!response.ok) throw new Error(`functional-kit: ${init?.method ?? 'GET'} ${pathAndQuery} as ${email}: HTTP ${response.status} ${text.slice(0, 200)}`);
      return text ? JSON.parse(text) : null;
    },
  };
}

/** Runs the platform's message sender once, at the server's clock (see the top of this file). */
export async function runDueMessages() {
  const sender = kit.sender;
  if (!sender?.path) throw new Error('functional-kit: kit.json has no "sender" (the site\'s stack "sender": { path, app, as }).');
  const session = await signIn(sender.app ?? 'office', sender.as ?? 'owner');
  return session.json(sender.path, { method: 'POST', body: sender.body ?? {} });
}
