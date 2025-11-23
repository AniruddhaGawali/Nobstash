const winston = require('winston');
const path = require('path');
const { blockedIPs } = require('./blockIP');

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

const unblockIP = (ip) => {
  if (blockedIPs.has(ip)) {
    blockedIPs.delete(ip);

    logger.info({
      ip,
      message: 'IP manually unblocked',
      timestamp: convertToIST(new Date()).toISOString(),
    });

    console.log(`IP ${ip} is unblocked.`);
  } else {
    console.log(`IP ${ip} is not blocked.`);
  }
};

module.exports = unblockIP;

if (require.main === module) {
  const [ip] = process.argv.slice(2);
  unblockIP(ip);
}
