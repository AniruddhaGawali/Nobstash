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

const blockUser = async (userId, blockTimeInHours) => {
  let blockTime;
  
  if (blockTimeInHours) {
    blockTime = new Date().getTime() + blockTimeInHours * 3600000;
  } else {
    blockTime = true; // Indefinite block
  }

  const user = await User.findById(userId);
  if (user) {
    user.isBlocked = blockTime;
    await user.save();

    logger.info({
      userId,
      message: blockTime === true ? `User blocked indefinitely` : `User manually blocked for ${blockTimeInHours} hours`,
      timestamp: convertToIST(new Date()).toISOString(),    
    });

    console.log(`${blockTime === true ? `User blocked indefinitely` : `User manually blocked for ${blockTimeInHours} hours`}`);
  } else {
    console.log(`User with ID ${userId} not found.`);
  }
};

const blockUserCommand = async (userId, blockTimeInHours) => {
  await connectDB();
  await blockUser(userId, blockTimeInHours);
  await disconnectDB();
};

module.exports = blockUser;

if (require.main === module) {
  const [userId, blockTimeInHours] = process.argv.slice(2);
  blockUserCommand(userId, blockTimeInHours);
}
