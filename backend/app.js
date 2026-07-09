import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import routes from './src/routes/index.js';
import { env } from './src/config/env.js';
import { connectDatabase } from './src/config/database.js';
import { notFoundHandler, errorHandler } from './src/middlewares/error.middleware.js';
import { logger } from './src/utils/logger.js';
import './src/config/cloudinary.js';
import './src/config/whatsapp.js';

const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use('/api/v1', routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  await connectDatabase();

  const app = createApp();

  app.listen(env.PORT, () => {
    logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });
};

startServer().catch((error) => {
  logger.error('Failed to start server', error.message);
  process.exit(1);
});
