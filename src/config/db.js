const mongoose = require('mongoose');

const config = require('./env');
const { delay } = require('../utils/delay');
const logger = require('../utils/logger');

const connectToDatabase = async () => {
  let attempt = 0;

  while (attempt < config.dbMaxRetries) {
    try {
      attempt += 1;

      await mongoose.connect(config.mongodbUri);
      logger.info('MongoDB connected successfully');
      return mongoose.connection;
    } catch (error) {
      logger.error(
        `MongoDB connection attempt ${attempt} of ${config.dbMaxRetries} failed: ${error.message}`
      );

      if (attempt >= config.dbMaxRetries) {
        throw new Error('Exceeded maximum MongoDB connection retries');
      }

      logger.info(`Retrying MongoDB connection in ${config.dbRetryDelayMs}ms`);
      await delay(config.dbRetryDelayMs);
    }
  }

  throw new Error('MongoDB connection could not be established');
};

module.exports = {
  connectToDatabase
};
