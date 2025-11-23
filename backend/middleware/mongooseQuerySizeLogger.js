const winston = require('winston');
const path = require('path');
const BSON = require('bson');

// Create a logger instance with winston
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: path.join(__dirname, '../logs/query_size.log') })
  ]
});

const convertToIST = (date) => {
  const offset = 330; // IST offset in minutes
  const istDate = new Date(date.getTime() + offset * 60 * 1000);
  return istDate.toISOString();
};

const logQuerySize = (operation, result, modelName) => {
  if (result) {
    const totalSize = BSON.calculateObjectSize(result);
    logger.info({
      commandName: operation,
      totalSize,
      timestamp: convertToIST(new Date()),
      model: modelName
    });
  } else {
    logger.info({
      commandName: operation,
      totalSize: 0,
      timestamp: convertToIST(new Date()),
      model: modelName,
      message: 'No data returned'
    });
  }
};

const mongooseQuerySizeLogger = (schema) => {
  // const operations = [
  //   'find',
  //   'findOne',
  //   'findById',
  //   'findByIdAndUpdate',
  //   'findOneAndUpdate',
  //   'findByIdAndDelete',
  //   'insertMany',
  //   'deleteMany',
  //   'updateOne',
  //   'distinct',
  //   'populate',
  //   'exists',
  //   'sort',
  //   'save',
  //   'aggregate'
  // ];

  // operations.forEach(operation => {
  //   schema.post(operation, function(result) {
  //     logQuerySize(operation, result, this.model.modelName);
  //   });
  // });
};

module.exports = mongooseQuerySizeLogger;
