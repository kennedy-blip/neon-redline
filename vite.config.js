import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import fs from 'node:fs';

function rawGlslPlugin() {
  return {
    name: 'neon-redline-raw-glsl',
    transform(code, id) {
      if (id.endsWith('.glsl') || id.endsWith('.vert') || id.endsWith('.frag')) {
        const source = fs.readFileSync(id, 'utf-8');
        return {
          code: `export default ${JSON.stringify(source)};`,
          map: null
        };
      }
      return null;
    }
  };
}

function devRedlineApiMockPlugin() {
  const leaderboard = [
    {
      id: 'seed-1',
      driver: 'AKIRA_K',
      carId: 'raiden-gtx',
      eventId: 'neon-bay-sprint',
      timeMs: 74210,
      topSpeedKmh: 318,
      elo: 1840,
      verified: true,
      createdAt: '2026-12-01T23:10:00Z'
    },
    {
      id: 'seed-2',
      driver: 'REI_TOUGE',
      carId: 'hachi-touge',
      eventId: 'crimson-touge-duel',
      timeMs: 88940,
      topSpeedKmh: 214,
      elo: 1795,
      verified: true,
      createdAt: '2026-12-02T01:40:00Z'
    },
    {
      id: 'seed-3',
      driver: 'KAI_ROTARY',
      carId: 'kitsune-rx',
      eventId: 'kuro-drift-garage',
      timeMs: 65400,
      topSpeedKmh: 242,
      elo: 1730,
      verified: true,
      createdAt: '2026-12-03T02:15:00Z'
    }
  ];

  return {
    name: 'neon-redline-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/redline_events', (req, res, next) => {
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: true,
              source: 'vite-dev-mirror',
              leaderboard
            })
          );
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}');
              const entry = {
                id: `run-${Date.now()}`,
                driver: payload.driver || 'NIGHT_RUNNER',
                carId: payload.carId || 'raiden-gtx',
                eventId: payload.eventId || 'neon-bay-sprint',
                timeMs: Number(payload.timeMs || 82000),
                topSpeedKmh: Number(payload.topSpeedKmh || 280),
                elo: Number(payload.elo || 1620) + 18,
                verified: true,
                createdAt: new Date().toISOString()
              };
              leaderboard.unshift(entry);
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  ok: true,
                  plausible: true,
                  entry,
                  leaderboard: leaderboard.slice(0, 20)
                })
              );
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
            }
          });
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [vue(), rawGlslPlugin(), devRedlineApiMockPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    cors: true
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
    cors: true
  },
  build: {
    target: 'es2022',
    sourcemap: false
  }
});
