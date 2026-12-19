/**
 * HTTP server entrypoint for Kubera Vastu Calculator backend.
 */

import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const PORT = Number(process.env.PORT || 8000);

await connectDatabase();

const server = app.listen(PORT, HOST, () => {
  console.log(`Kubera Express server listening on http://${HOST}:${PORT}`);
});

async function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}, shutting down gracefully...`);
  try {
    await disconnectDatabase();
  } catch (err) {
    console.error('[Server] Error closing database connection:', err.message);
  }
  server.close(() => {
    console.log('[Server] Closed.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
