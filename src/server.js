const app = require('./app');
const { connectToDatabase } = require('./config/db');
const config = require('./config/env');
const logger = require('./utils/logger');

const startServer = async () => {
  try {
    await connectToDatabase();

    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    });
  } catch (error) {
    logger.error(`Unable to start server: ${error.message}`);
    process.exit(1);
  }
};

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled rejection: ${reason instanceof Error ? reason.stack : reason}`);
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught exception: ${error.stack}`);
  process.exit(1);
});

startServer();
