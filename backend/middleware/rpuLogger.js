     const winston = require('winston');
const path = require('path');

// Create a logger instance with winston
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: path.join(__dirname, '../logs/rpu_usage.log') })
  ]
});

const convertToIST = (date) => {
  const offset = 330; // IST offset in minutes
  const istDate = new Date(date.getTime() + offset * 60 * 1000);
  return istDate.toISOString();
};

// Middleware to track and log RPU usage
const rpuLogger = (req, res, next) => {
  // const startTime = Date.now();

  // res.on('finish', () => {
  //   const duration = Date.now() - startTime;
  //   const log = {
  //     method: req.method,
  //     url: req.url,
  //     duration: duration,
  //     timestamp: convertToIST(new Date()),
  //   };
  //   // Log the request details to a file using winston
  //   logger.info(log);
  // });

  next();
};

module.exports = rpuLogger;
