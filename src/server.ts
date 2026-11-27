import app from './app';
import { initializeDatabase } from './config/db';
import { env } from './config/env';

const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();
    app.listen(env.PORT, () => {
      console.log(`EventHive server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

void startServer();
