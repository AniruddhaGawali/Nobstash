const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const { initializeIo } = require('./io'); // Adjust the path as necessary
const rpuLogger = require('./middleware/rpuLogger');
const rateLimiterAuthenticate = require('./middleware/rateLimiterAuthenticate');
const customRateLimiter = require('./middleware/rateLimiter');

// Connect to the database
const connectDB = require('./db');
connectDB();

// Importing routes
const faqRoutes = require('./routes/faqRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const chargesRoutes = require('./routes/chargesRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const auctionRoutes = require('./routes/auctionRoutes');
const collabRoutes = require('./routes/collabRoutes');
const bidRoutes = require('./routes/bidRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const walletRoutes = require('./routes/walletRoutes');
const followRoutes = require('./routes/followRoutes');
const nobsettingRoutes = require('./routes/nobsettingRoutes');
const livesettingsRoutes = require('./routes/livesettingsRoutes');
const kycRoutes = require('./routes/kycRoutes');
const privateChatRoutes = require('./routes/privateChatRoutes');
const liveChatRoutes = require('./routes/liveChatRoutes');
const bidderRoutes = require('./routes/bidderRoutes');
const notificationRoutes = require('./routes/notificationRoute');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adsRoutes = require('./routes/adsRoutes');
const nobCoinsRoutes = require('./routes/nobCoinsRoute');
const announcementRoutes = require('./routes/announcementRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const affiliationRoutes = require('./routes/affiliationRoutes');
const referralRoutes = require('./routes/referralRoutes');
const directSellRoutes = require('./routes/directSellRoutes');
const orderRoutes = require('./routes/orderRoutes');
const assistRoutes = require('./routes/assistRoutes');
const unauthorisedBiddinghomeRoutes = require('./routes/UnauthorisedBiddingHomeRoutes');
const auctionsFilters = require('./routes/auctionFilterRoutes');
const userAdRoutes = require('./routes/userAdRoutes');
const consultationRequestAndOrderRoutes = require('./routes/consultationRequestAndOrderRoutes');
const collaborationRoutes = require('./routes/collaborationRoutes');
const earningRoutes = require('./routes/earningRoutes');
const highlightRoutes = require('./routes/highlightRoutes');
// const productsRoutes = require('./routes/productRoutes');

// Middlewares
app.use(cors());
app.use(express.json());
app.use(rateLimiterAuthenticate);
app.use(customRateLimiter);
app.use(rpuLogger);

// Initialize Socket.io
const server = initializeIo(app, {
  origin: process.env.FRONTEND_URL,
});

// Pass io instance to routes
app.use((req, res, next) => {
  req.io = require('./io').getIo(); // Adjust the path as necessary
  next();
});

// Default route
app.get('/', (req, res) => {
  const dbStatus =
    mongoose.connection.readyState === 1
      ? 'Connected to MongoDb'
      : 'Not connected to MongoDb';
  res.status(200).json([
    {
      status: 'success',
      code: 200,
      message: 'Welcome To NOBSTASH',
      database: dbStatus,
    },
  ]);
});

// Import and initialize cron jobs
require('./cronJobs'); // Adjust the path as necessary

// Using routes
app.use('/api/faqs', faqRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/charge', chargesRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/auctions', auctionRoutes);
app.use('/api/collab', collabRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/ticket', ticketRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/profile', followRoutes);
app.use('/api/nobchatsettings', nobsettingRoutes);
app.use('/api/livesettings', livesettingsRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/chat/private', privateChatRoutes);
app.use('/api/chat/live', liveChatRoutes);
app.use('/api/bidder', bidderRoutes);
app.use('/api/notification', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ads', adsRoutes);
app.use('/api/nobcoins', nobCoinsRoutes);
app.use('/api/announcement', announcementRoutes);
app.use('/api/consultation', consultationRoutes);
app.use('/api/affiliation', affiliationRoutes);
app.use('/api/referral', referralRoutes);
app.use('/api/directsell', directSellRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/assists', assistRoutes);
app.use('/api/unauthBiddinghome', unauthorisedBiddinghomeRoutes);

app.use('/api/auctions-filter', auctionsFilters);
app.use('/api/userAds', userAdRoutes);
app.use(
  '/api/consultation/request-and-order',
  consultationRequestAndOrderRoutes
);
app.use('/api/collaborations', collaborationRoutes);
app.use('/api/earning', earningRoutes);
app.use('/api/highlight', highlightRoutes);

// Listening to server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
