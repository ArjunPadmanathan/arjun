import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env';
import { swaggerSpec } from './docs/swagger';
import { generalLimiter } from './middleware/rateLimit.middleware';
import { errorMiddleware, notFoundMiddleware } from './middleware/error.middleware';

import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import workerRoutes from './modules/workers/worker.routes';
import categoryRoutes from './modules/categories/category.routes';
import bookingRoutes from './modules/bookings/booking.routes';
import reviewRoutes from './modules/reviews/review.routes';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(pinoHttp({ redact: ['req.headers.authorization'] }));
  app.use(generalLimiter);

  app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/workers', workerRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api', reviewRoutes); // mounts /api/bookings/:id/review and /api/workers/:id/reviews

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
