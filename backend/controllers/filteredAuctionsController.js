const Auction = require('../models/Auction');
const ObjectId = require('mongoose').Types.ObjectId;
const Notification = require('../models/Notification');
const User = require('../models/User');
const Follow = require('../models/Follow');
const { pipeline } = require('nodemailer/lib/xoauth2');

async function incrementReachAndSave(auctions) {
  const bulkOps = auctions.map((auction) => ({
    updateOne: {
      filter: { _id: auction._id },
      update: { $inc: { reach: 1 } },
    },
  }));

  await Auction.bulkWrite(bulkOps);
}

exports.getAuctionsBySearch = async (req, res) => {
  try {
    const userId = req.query.userId;
    const search = req.query.search;
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    // Base aggregation pipeline
    const pipeline = [
      {
        $match: {
          $and: [
            { visibility: { $in: ['public', 'offline'] } }, // Filter by visibility
            { Status: { $in: ['Live', 'Hosted', 'Closed'] } }, // Filter by status
            {
              $or: [
                { Title: { $regex: search, $options: 'i' } }, // Search by Title
                { HostName: { $regex: search, $options: 'i' } }, // Search by HostName
                { AuctionId: { $regex: search, $options: 'i' } }, // Search by AuctionId
              ],
            },
          ],
        },
      },
    ];

    // If userId is provided, lookup notifications and followings
    if (userId) {
      pipeline.push({
        $lookup: {
          from: 'notifications',
          let: { auctionId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$auctionId', '$$auctionId'] } } },
            { $match: { userId: new ObjectId(userId), type: 'auction' } },
            { $project: { _id: 0, auctionId: 1 } },
          ],
          as: 'notificationInfo',
        },
      });

      pipeline.push({
        $lookup: {
          from: 'follows',
          let: { hostId: '$HostId' },
          pipeline: [
            { $match: { $expr: { $eq: ['$followingId', '$$hostId'] } } },
            { $match: { followerId: new ObjectId(userId) } },
            { $project: { _id: 0, followingId: 1 } },
          ],
          as: 'followingInfo',
        },
      });

      // Add custom fields to sort by notification, following, live status, and metrics
      pipeline.push({
        $addFields: {
          isNotified: { $gt: [{ $size: '$notificationInfo' }, 0] },
          isFollowing: { $gt: [{ $size: '$followingInfo' }, 0] },
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    } else {
      // Default values for non-logged-in users
      pipeline.push({
        $addFields: {
          isNotified: false,
          isFollowing: false,
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    }

    // Sort auctions by isFollowing, isNotified, isLive, and metrics
    pipeline.push({
      $sort: {
        isFollowing: -1, // Followed hosts at the top
        isNotified: -1, // Then prioritize notified auctions
        isLive: -1, // Then prioritize live auctions
        metrics: -1, // Finally, prioritize by metrics
      },
    });

    // Pagination
    pipeline.push({ $skip: skip }, { $limit: limit });

    // Execute aggregation pipeline
    const auctions = await Auction.aggregate(pipeline);

    // Check for more auctions for pagination
    const totalAuctions = await Auction.aggregate([
      { $match: pipeline[0].$match },
      { $count: 'total' },
    ]);

    const nextPage =
      totalAuctions.length > 0 && totalAuctions[0].total > skip + limit
        ? page + 1
        : null;

    incrementReachAndSave(auctions);

    // Respond with paginated auctions and next page info
    res.status(200).json({
      auctions,
      nextPage,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};
exports.getAuctionsByStatusAndVisibility = async (req, res) => {
  try {
    const userId = req.query.userId;
    const status = req.query.status;
    const visibility = req.query.visibility;
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const pipline = [];

    if (visibility !== undefined) {
      pipline.push({ $match: { visibility: visibility } });
    } else {
      pipline.push({ $match: { visibility: { $in: ['public', 'offline'] } } });
    }

    if (status !== undefined) {
      pipline.push({ $match: { Status: status } });
    } else {
      pipline.push({
        $match: { Status: { $in: ['Live', 'Hosted', 'Closed'] } },
      });
    }

    // If userId is provided, add following and notification lookups
    if (userId) {
      pipline.push({
        $lookup: {
          from: 'notifications',
          let: { auctionId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$auctionId', '$$auctionId'] } } },
            { $match: { userId: new ObjectId(userId), type: 'auction' } },
            { $project: { _id: 0, auctionId: 1 } },
          ],
          as: 'notificationInfo',
        },
      });

      pipline.push({
        $lookup: {
          from: 'follows',
          let: { hostId: '$HostId' },
          pipeline: [
            { $match: { $expr: { $eq: ['$followingId', '$$hostId'] } } },
            { $match: { followerId: new ObjectId(userId) } },
            { $project: { _id: 0, followingId: 1 } },
          ],
          as: 'followingInfo',
        },
      });

      // Use $addFields to create custom fields for sorting
      pipline.push({
        $addFields: {
          isNotified: { $gt: [{ $size: '$notificationInfo' }, 0] },
          isFollowing: { $gt: [{ $size: '$followingInfo' }, 0] },
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    } else {
      // Add defaults when userId is not provided
      pipline.push({
        $addFields: {
          isNotified: false,
          isFollowing: false,
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    }

    // Sort auctions based on metrics
    pipline.push({
      $sort: {
        metrics: -1, // Highest metrics first
        isLive: -1, // Prioritize live auctions
      },
    });

    // Pagination
    pipline.push({ $skip: skip }, { $limit: limit });

    // Execute the aggregation pipeline for all auctions
    const auctions = await Auction.aggregate(pipline);

    // Separate auctions into 'following' and 'top metrics' categories
    const followingAuctions = auctions.filter((auction) => auction.isFollowing);
    const metricAuctions = auctions.filter((auction) => !auction.isFollowing);

    // Interleave auctions: one from 'following' and one from 'metrics'
    const interleavedAuctions = [];
    const maxLength = Math.max(followingAuctions.length, metricAuctions.length);
    for (let i = 0; i < maxLength; i++) {
      if (i < followingAuctions.length) {
        interleavedAuctions.push(followingAuctions[i]);
      }
      if (i < metricAuctions.length) {
        interleavedAuctions.push(metricAuctions[i]);
      }
    }

    // Check if there are more auctions for pagination
    const totalAuctions = await Auction.aggregate([
      { $match: pipline[0].$match },
      { $count: 'total' },
    ]);
    const nextPage = totalAuctions[0].total > skip + limit ? page + 1 : null;

    incrementReachAndSave(interleavedAuctions);
    // Respond with interleaved paginated auctions and next page info
    res.status(200).json({
      auctions: interleavedAuctions,
      nextPage,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};

//Only for Category - Assets
exports.getAuctionsBySearchAndCategory = async (req, res) => {
  try {
    const userId = req.query.userId;
    const search = req.query.search;
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    // Base aggregation pipeline
    const pipeline = [
      {
        $match: {
          $and: [
            { visibility: { $in: ['public', 'offline'] } }, // Filter by visibility
            { Status: { $in: ['Live', 'Hosted', 'Closed'] } }, // Filter by status
            { Category: { $in: ['Assets'] } }, // Filter by category 'Assets'
            {
              $or: [
                { Title: { $regex: search, $options: 'i' } }, // Search by Title
                { HostName: { $regex: search, $options: 'i' } }, // Search by HostName
                { AuctionId: { $regex: search, $options: 'i' } }, // Search by AuctionId
              ],
            },
          ],
        },
      },
    ];

    // If userId is provided, lookup notifications and followings
    if (userId) {
      pipeline.push({
        $lookup: {
          from: 'notifications',
          let: { auctionId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$auctionId', '$$auctionId'] } } },
            { $match: { userId: new ObjectId(userId), type: 'auction' } },
            { $project: { _id: 0, auctionId: 1 } },
          ],
          as: 'notificationInfo',
        },
      });

      pipeline.push({
        $lookup: {
          from: 'follows',
          let: { hostId: '$HostId' },
          pipeline: [
            { $match: { $expr: { $eq: ['$followingId', '$$hostId'] } } },
            { $match: { followerId: new ObjectId(userId) } },
            { $project: { _id: 0, followingId: 1 } },
          ],
          as: 'followingInfo',
        },
      });

      // Add custom fields to sort by notification, following, live status, and metrics
      pipeline.push({
        $addFields: {
          isNotified: { $gt: [{ $size: '$notificationInfo' }, 0] },
          isFollowing: { $gt: [{ $size: '$followingInfo' }, 0] },
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    } else {
      // Default values for non-logged-in users
      pipeline.push({
        $addFields: {
          isNotified: false,
          isFollowing: false,
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    }

    // Sort auctions by isFollowing, isNotified, isLive, and metrics
    pipeline.push({
      $sort: {
        isFollowing: -1, // Followed hosts at the top
        isNotified: -1, // Then prioritize notified auctions
        isLive: -1, // Then prioritize live auctions
        metrics: -1, // Finally, prioritize by metrics
      },
    });

    // Pagination
    pipeline.push({ $skip: skip }, { $limit: limit });

    // Execute aggregation pipeline
    const auctions = await Auction.aggregate(pipeline);

    // Check for more auctions for pagination
    const totalAuctions = await Auction.aggregate([
      { $match: pipeline[0].$match },
      { $count: 'total' },
    ]);

    const nextPage =
      totalAuctions.length > 0 && totalAuctions[0].total > skip + limit
        ? page + 1
        : null;
    incrementReachAndSave(auctions);
    // Respond with paginated auctions and next page info
    res.status(200).json({
      auctions,
      nextPage,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};

exports.getAuctionsByStatusAndVisibilityAndCategory = async (req, res) => {
  try {
    const userId = req.query.userId;
    const status = req.query.status;
    const visibility = req.query.visibility;
    const category = req.query.category || 'Assets'; // Default category as 'Assets'
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const pipeline = [];

    // Match by visibility and category
    if (visibility !== undefined) {
      pipeline.push({ $match: { visibility: visibility } });
    } else {
      pipeline.push({ $match: { visibility: { $in: ['public', 'offline'] } } });
    }

    pipeline.push({ $match: { Category: category } });

    // Match by status
    if (status !== undefined) {
      pipeline.push({ $match: { Status: status } });
    } else if (status === undefined && visibility !== undefined) {
      pipeline.push({
        $match: { Status: { $in: ['Live', 'Hosted', 'Closed'] } },
      });
    } else {
      pipeline.push({
        $match: {
          Status: { $in: ['Live', 'Hosted'] },
          EndDate: { $gt: new Date() }, // Only fetch non-closed auctions
        },
      });
    }

    // Add a fallback in case no auctions match the initial query
    if (!status && !visibility) {
      pipeline.push({
        $match: {
          Status: 'Closed',
          visibility: { $in: ['public', 'offline'] },
        },
      });
    }

    // If userId is provided, perform lookups for notifications and followings
    if (userId) {
      pipeline.push({
        $lookup: {
          from: 'notifications',
          let: { auctionId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$auctionId', '$$auctionId'] } } },
            { $match: { userId: new ObjectId(userId), type: 'auction' } },
            { $project: { _id: 0, auctionId: 1 } },
          ],
          as: 'notificationInfo',
        },
      });

      pipeline.push({
        $lookup: {
          from: 'follows',
          let: { hostId: '$HostId' },
          pipeline: [
            { $match: { $expr: { $eq: ['$followingId', '$$hostId'] } } },
            { $match: { followerId: new ObjectId(userId) } },
            { $project: { _id: 0, followingId: 1 } },
          ],
          as: 'followingInfo',
        },
      });

      // Add fields for notifications, following, and live status
      pipeline.push({
        $addFields: {
          isNotified: { $gt: [{ $size: '$notificationInfo' }, 0] },
          isFollowing: { $gt: [{ $size: '$followingInfo' }, 0] },
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    } else {
      // Add default values when userId is not provided
      pipeline.push({
        $addFields: {
          isNotified: false,
          isFollowing: false,
          isLive: {
            $and: [
              { $gte: ['$EndDate', new Date()] },
              { $lte: ['$StartDate', new Date()] },
            ],
          },
        },
      });
    }

    // Sort by isFollowing, isNotified, isLive, and metrics
    pipeline.push({
      $sort: {
        isFollowing: -1, // Followed hosts first
        isNotified: -1, // Notified auctions next
        isLive: -1, // Live auctions next
        metrics: -1, // Finally sort by metrics
      },
    });

    // Pagination
    pipeline.push({ $skip: skip }, { $limit: limit });

    // Execute aggregation pipeline
    const auctions = await Auction.aggregate(pipeline);

    // Get total number of auctions for pagination
    const totalAuctions = await Auction.aggregate([
      { $match: pipeline[0].$match }, // Use the same initial match
      { $count: 'total' },
    ]);

    const nextPage =
      totalAuctions.length > 0 && totalAuctions[0].total > skip + limit
        ? page + 1
        : null;

    incrementReachAndSave(auctions);
    // Respond with paginated auctions and next page info
    res.status(200).json({
      auctions,
      nextPage,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};

// Profile API - Fetch Auctions with Pagination and Filters
exports.getUserAuctionsWithFilters = async (req, res) => {
  try {
    const userId = req.query.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;
    const status = req.query.status; // Filter by auction status (e.g., "Live", "Closed")

    let query = {
      Status: { $in: ['Live', 'Hosted', 'Closed'] },
      HostId: userId,
      visibility: { $in: ['public', 'offline', 'restricted'] },
    };

    if (status) {
      query.Status = status;
    }

    //console.log(query);

    let auctions = await Auction.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ EndDate: -1 });

    const nextPage = auctions.length === limit ? page + 1 : null;

    res.status(200).json({
      auctions: auctions,
      nextPage,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};
