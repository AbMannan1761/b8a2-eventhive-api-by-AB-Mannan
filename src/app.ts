import cors from 'cors';
import express, { Request, Response } from 'express';
import { initializeDatabase } from './config/db';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { authRoutes } from './modules/auth/auth.route';
import { bookingRoutes } from './modules/booking/booking.route';
import { eventRoutes } from './modules/event/event.route';
import { AppError } from './utils/AppError';

const app = express();

app.use(cors());
app.use(express.json());

let dbInitPromise: Promise<void> | null = null;

// Ensure tables exist on serverless cold starts (skipped in unit/integration tests)
if (env.NODE_ENV !== 'test') {
  app.use(async (_req, _res, next) => {
    if (!dbInitPromise) {
      dbInitPromise = initializeDatabase().catch((err) => {
        dbInitPromise = null;
        throw err;
      });
    }
    await dbInitPromise;
    next();
  });
}

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'EventHive API is running',
    data: null,
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/bookings', bookingRoutes);

app.use((req: Request) => {
  throw new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`);
});

app.use(errorHandler);

export default app;
