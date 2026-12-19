/**
 * Express application setup for KUBERA Vastu Calculator.
 */

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { getAllowedOrigins } from './config/auth.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import calculatorRoutes from './routes/calculatorRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin/non-browser tools (no Origin header) and configured frontend origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

app.use(cookieParser());
app.use(express.json());

// Handle malformed JSON payloads with HTTP 422 matching FastAPI behavior
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(422).json({
      detail: [
        {
          type: 'json_invalid',
          loc: ['body'],
          msg: 'JSON decode error',
        },
      ],
    });
  }
  return next(err);
});

// Register API routers
app.use('/api', calculatorRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }

    res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
} else {
  // Root endpoint info for local development
  app.get('/', (req, res) => {
    res.status(200).json({
      app: 'Kubera V1 Vastu Calculator',
      docs: '/docs',
      api: '/api/calculate',
    });
  });
}
export default app;
