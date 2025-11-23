const winston = require('winston');
const path = require('path');
const User = require('../models/User');
const auth = require('../middleware/authenticate');
const { blockIP } = require('../scripts//blockIP');
const blockUser = require('../scripts/blockUser');

// Setup logger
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

const maxRequest = 5000;
const timeWindow = 60 * 1000; // 1 minute

// In-memory map to track IP addresses and their request counts
const requestCountsIp = new Map();
// In-memory map to track userIds and their request counts
const requestCountsDb = new Map();

// Function to clear the maps at every timeWindow interval
setInterval(() => {
  requestCountsIp.clear();
  requestCountsDb.clear();
  // console.log(`Cleared request counts at ${new Date().toLocaleTimeString()}`);
}, timeWindow);

// Custom rate limit handler
const rateLimitHandler = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.body.userID });

    if (user) {
      await blockUser(user, false);
      // Log the blocking
      logger.info({
        userID: user._id,
        message: `User blocked for exceeding API limits`,
        timestamp: convertToIST(new Date()).toISOString(),
        ipAddress: req.ip
      });
    } else {
      // If user is not found, just block the IP
      logger.info({
        message: `IP blocked for exceeding API limits`,
        timestamp: convertToIST(new Date()).toISOString(),
        ipAddress: req.ip
      });
    }

    blockIP(req.ip);
    return res.status(429).send('Too many requests, you have been blocked.');
  } catch (error) {
    console.error('Error in rate limiter handler:', error);
    res.status(500).send('Internal server error');
  }
};

// Custom rate limiter middleware
const customRateLimiter = async (req, res, next) => {
  const ip = req.ip;
  const userID = req.body.userID;

  // Track IP request count
  requestCountsIp.set(ip, (requestCountsIp.get(ip) || 0) + 1);

  // Track User ID request count (if provided)
  if (userID) {
    requestCountsDb.set(userID, (requestCountsDb.get(userID) || 0) + 1);
  }

  // Check if either IP or User ID exceeds the limit
  if (
    requestCountsIp.get(ip) > maxRequest ||
    (userID && requestCountsDb.get(userID) > maxRequest)
  ) {
    return rateLimitHandler(req, res);
  }

  // Check if 80% of maxRequest is reached
  if (
    requestCountsIp.get(ip) >= 0.8 * maxRequest ||
    (userID && requestCountsDb.get(userID) >= 0.8 * maxRequest)
  ) {
    return res.status(429).send("Too many requests. Please wait some time or your account and ip address will be blocked.");
  }

  next();
};

module.exports = customRateLimiter;