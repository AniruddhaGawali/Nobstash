const { connectDB, disconnectDB } = require('./scriptsDB');
const winston = require('winston');
const path = require('path');
const User = require('../models/User');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: path.join(__dirname, '../logs/forensics.log') })
  ]
});

const convertToIST = (date) => {
  const offset = 330; // IST offset in minutes
  const istDate = new Date(date.getTime() + offset * 60 * 1000);
  return istDate;
};

const unblockUser = async (userId) => {
  connectDB();

  const user = await User.findById(userId);
  if (user && user.isBlocked) {
    user.isBlocked = false;
    await user.save();

    logger.info({
      userId,
      message: 'User manually unblocked',
      timestamp: convertToIST(new Date()).toISOString(),
    });

    console.log(`User with ID ${userId} is unblocked.`);
  } else {
    console.log(`User with ID ${userId} not found or not blocked.`);
  }

  disconnectDB();
};

module.exports = unblockUser;

if (require.main === module) {
  const [userId] = process.argv.slice(2);
  unblockUser(userId);
}
