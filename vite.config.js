import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { verifyOwnerCredentials } from './server/verifyOwner.js';

function ownerLoginDevPlugin() {
  let env = {};
  return {
    name: 'owner-login-dev-api',
    configResolved(config) {
      env = loadEnv(config.mode, config.root, '');
    },
    configureServer(server) {
      server.middlewares.use('/api/owner-login', (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, code: 'method_not_allowed' }));
          return;
        }
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          let body = {};
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          } catch {
            body = {};
          }
          const result = verifyOwnerCredentials(body.email, body.password, env);
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.ok ? { ok: true } : { ok: false, code: result.code }));
        });
        req.on('error', next);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), ownerLoginDevPlugin()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react', 'gsap', 'gsap/ScrollTrigger', 'lenis']
  },
  server: {
    port: 3000,
    host: true
  }
});