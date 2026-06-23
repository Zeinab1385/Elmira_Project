import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { prisma } from './db/prisma.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { accountRouter } from './routes/account.routes.js';
import { discountsRouter } from './routes/discounts.routes.js';
import { ordersRouter } from './routes/orders.routes.js';
import { productsRouter } from './routes/products.routes.js';
import { adminAuthRouter } from './routes/admin/auth.routes.js';
import { adminProductsRouter } from './routes/admin/products.routes.js';
import { adminDiscountsRouter } from './routes/admin/discounts.routes.js';
import { adminReviewsRouter } from './routes/admin/reviews.routes.js';
import { adminOrdersRouter } from './routes/admin/orders.routes.js';
import { adminUsersRouter } from './routes/admin/adminUsers.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

export const app = express();

if (env.trustProxy) {
  app.set('trust proxy', 1);
}

const allowedOrigins = new Set([
  env.corsOrigin,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '20mb' }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use('/uploads', express.static(path.join(rootDir, 'public/uploads'), {
  maxAge: env.nodeEnv === 'production' ? '7d' : 0,
  immutable: env.nodeEnv === 'production',
}));

app.get('/api/health', async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: 'connected' });
  } catch (err) { next(err); }
});

app.use('/api/auth', authRouter);
app.use('/api/account', accountRouter);
app.use('/api/discounts', discountsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/products', productsRouter);
app.use('/api/admin/auth', adminAuthRouter);
app.use('/api/admin/products', adminProductsRouter);
app.use('/api/admin/discounts', adminDiscountsRouter);
app.use('/api/admin/reviews', adminReviewsRouter);
app.use('/api/admin/orders', adminOrdersRouter);
app.use('/api/admin/admin-users', adminUsersRouter);

if (env.nodeEnv === 'production') {
  const distDir = path.join(rootDir, 'dist');
  app.use(express.static(distDir, { maxAge: '1d' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use(errorHandler);
