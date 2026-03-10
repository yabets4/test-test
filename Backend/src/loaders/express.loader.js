import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { securityConfig } from '../config/index.js';
import errorMiddleware from '../middleware/error.middleware.js';
import rateLimitMiddleware from '../middleware/rateLimit.middleware.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function expressLoader(app) {
  // 1. Mandatory CORS & Security FIRST - ensuring preflight and errors are handled
  app.use(cors(securityConfig.cors));
  app.use(helmet(securityConfig.helmet));

  // 2. Monitoring & Logging
  app.use(morgan('dev'));

  // 3. Static files - Now correctly inheriting the global CORS configuration
  app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });


  // routes will be plugged by routes.loader
  app.use(errorMiddleware);

}
