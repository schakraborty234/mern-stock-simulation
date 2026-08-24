import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { db } from './server/db';
import authRoutes from './server/routes/auth';
import stockRoutes from './server/routes/stocks';
import tradingRoutes from './server/routes/trading';
import adminRoutes from './server/routes/admin';

dotenv.config();

async function startServer() {
  const app = express();
  // const PORT = 3000;
  const PORT = Number(process.env.PORT) || 3000;

  // Initialize Database & seed defaults
  await db.init();

  // Basic Middlewares
  app.use(cors({
    origin: true,
    credentials: true,
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      platform: 'StockInvest MERN Simulation Platform',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/stocks', stockRoutes);
  app.use('/api/orders', tradingRoutes);
  app.use('/api/portfolio', tradingRoutes);
  app.use('/api/admin', adminRoutes);

  // Global API 404 handler
  app.all('/api/*', (req, res) => {
    res.status(404).json({ success: false, message: `Endpoint ${req.method} ${req.originalUrl} not found.` });
  });

  // Vite middleware for development / Static files for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // app.listen(PORT, 'localhost', () => {
  //   console.log(`🚀 Stock Investment Platform Server running at http://localhost:${PORT}`);
  // });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Stock Investment Platform Server running on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup failure:', err);
  process.exit(1);
});
