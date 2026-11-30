import type { FastifyInstance } from 'fastify';
import { loginBody } from '@st/shared/contracts/web';
import { emptyBody } from '@st/shared/contracts/service';
import type { Database } from '../db/index.ts';
import {
  customerSession,
  endSession,
  signInCustomer,
  signInStaff,
  staffSession,
} from '../lib/session.ts';

export function registerSessions(app: FastifyInstance, db: Database) {
  const enabled = process.env.ST_DEV_LOGIN === '1';
  for (const area of ['web', 'desk', 'office'] as const) {
    const prefix = '/api/' + area;
    if (enabled) {
      app.post(prefix + '/dev-login', async (req, res) => {
        res.header('cache-control', 'no-store');
        const { email } = loginBody.parse(req.body);
        return area === 'web'
          ? signInCustomer(db, req, res, email)
          : signInStaff(db, req, res, area, email);
      });
    }
    app.get(prefix + '/session', async (req, res) => {
      res.header('cache-control', 'no-store').header('x-st-dev-login', String(enabled));
      if (area === 'web') {
        const customer = await customerSession(db, req);
        return customer ?? res.type('application/json; charset=utf-8').send('null');
      }
      return (await staffSession(db, req, area)) ?? res.code(401).send({ error: 'Sign in' });
    });
    app.post(prefix + '/logout', (req, res) => {
      emptyBody.parse(req.body);
      return endSession(db, req, res, area);
    });
  }
}
