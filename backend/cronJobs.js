const cron = require('node-cron');
const updateAuctionStatuses = require('./updateAuctionStatuses');

// Define the cron schedule
cron.schedule('* * * * *', async () => {
  // console.log('Cron job started at:', new Date());
  try {
    await updateAuctionStatuses();
    // console.log('Cron job completed successfully at:', new Date());
  } catch (error) {
    console.error('Cron job encountered an error:', error);
  }
});
