import { preview } from 'astro';
import { resolve } from 'node:path';

// Keep the test server in this process so Playwright owns its lifecycle.
// Astro's CLI may otherwise daemonize when it detects an agent environment.
const server = await preview({
  root: resolve(process.argv[2] || '.'),
  server: { host: '127.0.0.1', port: Number(process.argv[3] || 4173) },
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => { await server.stop(); process.exit(0); });
}
