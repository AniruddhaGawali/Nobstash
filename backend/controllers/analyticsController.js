const Analytics = require('../models/Analytics');
const Auction = require('../models/Auction');
exports.getAnalytics = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const analytics = await Analytics.findOne({ auctionId });
    req.io.emit('analytics', {
      auctionId: auctionId,
      analytics: analytics,
    });
    // console.log("analyticsModel getAnalytics");
    res.status(200).json(analytics);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.like = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { userID } = req.body;
    const analytics = await Analytics.findOne({ auctionId });
    // console.log("analyticsModel like");
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    let metricsChange = 0;
    if (analytics.likes.includes(userID)) {
      analytics.likes.pull(userID);
      metricsChange = -10;
    } else {
      analytics.likes.push(userID);
      metricsChange = 10;
    }
    await analytics.save();
     // Update auction metrics
    await Auction.updateOne(
      { _id: auctionId },
      { $inc: { metrics: metricsChange } }
    );
    res.status(200).json(analytics);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.share = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { userID } = req.body;
    const analytics = await Analytics.findOne({ auctionId });
    // console.log("analyticsModel share");
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    let metricsChange = 0;

    if (!analytics.shareCount.includes(userID)) {
      analytics.shareCount.push(userID);
      metricsChange = 15;
    }
    await analytics.save();
    // Update auction metrics
    await Auction.updateOne(
      { _id: auctionId },
      { $inc: { metrics: metricsChange } }
    );

    res.status(200).json('shared succesfully');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.views = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { userID } = req.body;
    const analytics = await Analytics.findOne({ auctionId });
    // console.log("analyticsModel share");
    if (!analytics) {
      return res.status(404).json({ message: 'Analytics not found' });
    }
    let metricsChange = 0;

    if (!analytics.uniqueViews.includes(userID)) {
      analytics.uniqueViews.push(userID);
      metricsChange = 1;
    }
    analytics.viewsCount.push({
      userId: userID,
      viewedAt: new Date(),
    });
    await analytics.save();
    // Update auction metrics
    await Auction.updateOne(
      { _id: auctionId },
      { $inc: { metrics: metricsChange } }
    );
    res.status(200).json('views updated succesfully');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
