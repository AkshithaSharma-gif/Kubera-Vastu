/**
 * MongoDB Atlas connection manager using Mongoose.
 * Loads environment variables from root .env or server/.env without exposing secrets.
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..', '..');
const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

// Load .env from project root first, then server/.env as fallback (existing env vars win)
dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });
dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

let connectionError = null;

export function getDatabaseStatus() {
  const uriConfigured = Boolean(
    process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0
  );
  const readyState = mongoose.connection.readyState; // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  const stateNames = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return {
    configured: uriConfigured,
    connected: readyState === 1,
    state: stateNames[readyState] || 'unknown',
    error: readyState === 1 ? null : connectionError,
  };
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    connectionError = 'MONGODB_URI is not configured in environment variables.';
    console.warn(`[Database] ${connectionError} Calculation engine remains active; Saved Reports persistence is disabled.`);
    return false;
  }

  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'kubera_vastu';
  const connectOpts = {
    dbName,
    serverSelectionTimeoutMS: 8000,
  };

  try {
    await mongoose.connect(uri, connectOpts);
    connectionError = null;
    console.log(`[Database] Connected to MongoDB (db: ${dbName}).`);
    return true;
  } catch (err) {
    const msg = err?.message || '';
    if (uri.startsWith('mongodb+srv://') && /querySrv/i.test(msg)) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(uri, connectOpts);
        connectionError = null;
        console.log(`[Database] Connected to MongoDB via DNS fallback (db: ${dbName}).`);
        return true;
      } catch (retryErr) {
        connectionError = retryErr.message || 'Failed to connect to MongoDB Atlas.';
        console.error(`[Database] Connection failed: ${connectionError}`);
        return false;
      }
    }
    connectionError = msg || 'Failed to connect to MongoDB Atlas.';
    console.error(`[Database] Connection failed: ${connectionError}`);
    return false;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[Database] MongoDB connection closed.');
  }
}

mongoose.connection.on('error', (err) => {
  connectionError = err.message || 'MongoDB runtime error.';
});

mongoose.connection.on('disconnected', () => {
  if (!connectionError && process.env.MONGODB_URI?.trim()) {
    connectionError = 'MongoDB connection was disconnected.';
  }
});

mongoose.connection.on('connected', () => {
  connectionError = null;
});
