const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern mongoose defaults are usually suitable, no options strictly needed in 6.x/7.x
    });
    
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    
    // Attempt retry after 5 seconds instead of crashing completely (useful on boot)
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
