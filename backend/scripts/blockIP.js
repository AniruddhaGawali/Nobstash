const winston = require('winston');
const path = require('path');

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

const blockedIPs = new Map();

const blockIP = (ip, blockTimeInHours) => {
  const blockTime = convertToIST(new Date()).getTime() + blockTimeInHours * 3600000;
  blockedIPs.set(ip, blockTime);

  logger.info({
    ip,
    message: `IP manually blocked for ${blockTimeInHours} hours`,
    timestamp: convertToIST(new Date()).toISOString(),
  });

  console.log(`IP ${ip} is blocked for ${blockTimeInHours} hours.`);
};

module.exports = { blockIP, blockedIPs };

if (require.main === module) {
  const [ip, blockTimeInHours] = process.argv.slice(2);
  blockIP(ip, blockTimeInHours);
}
