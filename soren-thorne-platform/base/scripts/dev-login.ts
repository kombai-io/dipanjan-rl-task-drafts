import type { Connect, Plugin } from 'vite';

// Vite's history fallback serves the entry document for every client route.
export function devLoginRoute(path: string): Plugin {
  const gate: Connect.NextHandleFunction = (req, res, next) => {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname.replace(/\/+$/, '');
    if (pathname.toLowerCase() === path && process.env.ST_DEV_LOGIN !== '1') {
      res.writeHead(404, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('Page not found');
      return;
    }
    next();
  };
  return {
    name: 'dev-login-route',
    configureServer(server) {
      server.middlewares.use(gate);
    },
    configurePreviewServer(server) {
      server.middlewares.use(gate);
    },
  };
}
