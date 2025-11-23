const Auction = require('../models/Auction');
const UserAd = require('../models/UserAd');
const Bid = require('../models/Bid');
const User = require('../models/User');
const ObjectId = require('mongoose').Types.ObjectId;
const Notification = require('../models/Notification');
const Analytics = require('../models/Analytics');
const { debit } = require('./walletController');
const { generateUniqueAdId } = require('../utils/generateUniqueAdId');
const Collab = require("../models/Collab");
const Notify = require('../models/Notify');


exports.getAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find().sort({ EndDate: 1 });
    res.status(200).json(auctions);
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

async function incrementReachAndSave(auctions) {
  const bulkOps = auctions.map((auction) => ({
    updateOne: {
      filter: { _id: auction._id },
      update: { $inc: { reach: 1 } },
    },
  }));

  await Auction.bulkWrite(bulkOps);
}

exports.getAuctionsWhichLive = async (req, res) => {
  try {
    const userId = req.query.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = 5; // Fetch 5 auctions at a time
    const skip = (page - 1) * limit;

    // Fetch notification auction IDs if userId is provided
    let notificationAuctionIds = [];
    if (userId) {
      notificationAuctionIds = await Notification.find({
        userId: new ObjectId(userId),
        type: 'auction',
      }).distinct('auctionId');
    }

    // Fetch auctions that are "Hosted" and either started or not ended
    let auctions = await Auction.find({
      Status: { $in: ['Hosted', 'Live'] },
      EndDate: { $gt: new Date() },
      visibility: { $in: ['public', 'offline'] },
    });

    // Sort auctions based on the criteria
    auctions = auctions.sort((a, b) => {
      const aIsNotified = notificationAuctionIds.includes(a._id.toString());
      const bIsNotified = notificationAuctionIds.includes(b._id.toString());
      const isLiveA = a.EndDate >= new Date() && a.StartDate <= new Date();
      const isLiveB = b.EndDate >= new Date() && b.StartDate <= new Date();

      if (aIsNotified && isLiveA && !(bIsNotified && isLiveB)) return -1;
      if (!(aIsNotified && isLiveA) && bIsNotified && isLiveB) return 1;

      if (isLiveA && !isLiveB) return -1;
      if (!isLiveA && isLiveB) return 1;

      if (aIsNotified && !bIsNotified) return -1;
      if (!aIsNotified && bIsNotified) return 1;

      if (a.metrics > b.metrics) return -1;
      if (a.metrics < b.metrics) return 1;

      return 0;
    });

    // Paginate the auctions
    const paginatedAuctions = auctions.slice(skip, skip + limit);

    // Increment reach for each auction and save them
    await incrementReachAndSave(paginatedAuctions);

    // Send the response with paginated auctions
    res.status(200).json(paginatedAuctions);
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};

exports.getAuctionsWhichClosed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5; // Fetch 5 auctions at a time
    const skip = (page - 1) * limit;

    const auctions = await Auction.find({
      Status: 'Closed',
      EndDate: { $lt: new Date() },
    }).sort({ EndDate: -1 });

    const paginatedAuctions = auctions.slice(skip, skip + limit);

    // await incrementReachAndSave(paginatedAuctions);

    res.status(200).json(paginatedAuctions);
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

exports.getAuctionsWhichApproved = async (req, res) => {
  try {
    const auctions = await Auction.find({
      Status: { $in: ['Approved', 'Hosted', 'Live'] },
      $or: [{ EndDate: { $gt: new Date() } }, { EndDate: { $exists: false } }],
    }).sort({ EndDate: -1 });

    res.status(200).json(auctions);
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

exports.getAuctionsWhichAreNotApporved = async (req, res) => {
  try {
    const auctions = await Auction.find({
      $or: [
        {
          Status: { $nin: ['Approved', 'Hosted', 'Live'] },
        },
        { EndTime: { $lt: new Date() } },
        {
          visibility: 'public',
        },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json(auctions);
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);
    // console.log("auctionsModel getAuctionById");
    res.status(200).send(auction);
  } catch (err) {
    res.status(500).send(err);
  }
};
//----------------
exports.Hostauction = async (req, res) => {
  try {
    const {
      Title,
      HostName,
      HostId,
      description,
      reserved_price,
      Quantity,
      Location,
      MessagetoBidders,
      Category,
      eventLocation,
      imageUrl,
      provenance,
      visibility,
      emdRequested,
      provName,
      condName,
      condition,
      assistedBy,
      assistreferredBy,
    } = req.body;

    const newAuction = new Auction({
      Title,
      HostName,
      HostId,
      description,
      reserved_price,
      Quantity,
      eventLocation,
      Location,
      MessagetoBidders,
      Category,
      imageURL: imageUrl,
      Provenance: provenance,
      Condition: condition,
      visibility,
      emdRequested,
      provName,
      condName,
      assistedBy,
      assistreferredBy,
    });

    const auctionDoc = await newAuction.save();
    const AuctionAnalytics = new Analytics({
      auctionId: auctionDoc._doc._id,
    });
    await AuctionAnalytics.save();
    res.status(200).json(auctionDoc);
  } catch (error) {
    console.log(error);
    res.status(500).send(error);
  }
};

exports.updateAuctionDetails = async (req, res) => {
  const io = req.io;
  try {
    const {
      _id,
      Status,
      StartDate,
      StartTime,
      EndDate,
      EndTime,
      AuctionDuration,
      NobFees,
      AnonymousFees,
      Ads,
      visibility,
      // emdDetails
      emd,
      emdPercent,
      emdAmount,
      emdPrivilege,
      emdBalance,
      emdNotice,
      emdKyc,
      emdUsers,
      // charges
      noAdsCharge,
      customAdsCharge,
      disableChatCharge,
      allowedUsers,
      NobChat,
      auctionAdBanner,
      customAdUrl,
      PostingFees,
      userID,
      scheduleDT,
    } = req.body;
    // Validate the provided data (you might want to add more validations here)
    if (
      !_id ||
      !StartDate ||
      !StartTime ||
      !EndDate ||
      !EndTime ||
      NobFees === undefined ||
      Ads === undefined ||
      NobChat === undefined
    ) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (Status === 'Hosted') {
      // ----------------DEBIT NOB COINS AND ADD TRANSACTION SECTION START-----------------------
      const debitResult = await debit({
        body: {
          userID,
          amount: PostingFees,
          particulars: 'Auction Posted',
          razorId: _id,
        },
      });
      if (debitResult.status !== 200) {
        return res.status(debitResult.status).json(debitResult.message);
      }
      // ----------------DEBIT NOB COINS AND ADD TRANSACTION SECTION END-----------------------
    }

    // Retrieve the current auction document
    const auction = await Auction.findById(_id);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Find the auction by ID and update the details
    const updatedAuction = await Auction.findByIdAndUpdate(
      _id,
      {
        Status,
        StartDate,
        StartTime,
        EndDate,
        EndTime,
        NobFees,
        AnonymousFees,
        AuctionDuration,
        Ads,
        visibility,
        // emdDetails
        emd,
        emdPercent,
        emdAmount,
        emdPrivilege,
        emdBalance,
        emdNotice,
        emdKyc,
        emdUsers,
        // charges
        noAdsCharge,
        customAdsCharge,
        disableChatCharge,
        allowedUsers,
        auctionAdBanner,
        customAdUrl,
        NobChat,
        scheduleDT,
      },
      { new: true } // This option returns the updated document
    );

    if (!updatedAuction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    if (updatedAuction.Status === 'Hosted') {
      const notifications = [];

      notifications.push({
        userId: updatedAuction.HostId,
        auctionId: updatedAuction._id,
        hostId: updatedAuction.HostId,
        message: `Auction "${updatedAuction.Title}" with Auction ID: ${updatedAuction.AuctionId} is Hosted successfully.`,
        title: `Auction Hosted Successfully`,
        type: 'auction',
        isAuctionStatus: updatedAuction.Status,
      });

      userToNotify = await Notify.find({
        hostId: updatedAuction.HostId,
      }).distinct('usersId');

      notifications.push(
        ...userToNotify.map((userId) => ({
          userId,
          auctionId: updatedAuction._id,
          type: 'auction',
          message: `New auction ${updatedAuction.Title} has been created by ${updatedAuction.HostName}`,
          title: `New auction by ${updatedAuction.HostName}`,
        }))
      );

      await Notification.insertMany(notifications);
    }

    res.status(200).json(updatedAuction);
  } catch (error) {
    console.error(error);
    res.status(500).send(error);
  }
};
// add thumbnail image
exports.updateThumbnail = async (req, res) => {
  try {
    const { AuctionId, thumbnailURL } = req.body;

    // Find the auction by ID
    const auction = await Auction.findOne({ AuctionId: AuctionId });
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    let updatedImageURL = auction.imageURL;

    if (auction.isThumbnail) {
      // Thumbnail is already present, remove the current thumbnail
      updatedImageURL.shift(); // Remove the first image from imageURL
    }

    // Add the new thumbnail at the start of the imageURL array
    updatedImageURL = [thumbnailURL, ...updatedImageURL];

    // Update the auction with the new thumbnail and imageURL
    const updatedAuction = await Auction.findOneAndUpdate(
      { AuctionId: AuctionId },
      {
        thumbnail: thumbnailURL,
        isThumbnail: true,
        imageURL: updatedImageURL,
      },
      { new: true } // Return the updated document
    );
    res
      .status(200)
      .json({ success: true, message: 'Thumbnail updated successfully' });
  } catch (error) {
    console.error('Error updating thumbnail:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// update auctionAdBannder
exports.updateAuctionAdDetails = async (req, res) => {
  try {
    const { auctionId, auctionAdBanner, customAdUrl } = req.body;

    // Validate input
    if (!auctionId) {
      return res.status(400).json({
        message: 'Auction ID must be provided',
      });
    }

    if (!auctionAdBanner && !customAdUrl) {
      return res.status(400).json({
        message: 'Either auctionAdBanner or customAdUrl must be provided',
      });
    }

    // Create the update object
    const updateFields = {};
    if (auctionAdBanner) updateFields.auctionAdBanner = auctionAdBanner;
    if (customAdUrl) updateFields.customAdUrl = customAdUrl;

    // Update the auction document
    await Auction.updateOne({ _id: auctionId }, { $set: updateFields });

    res.status(200).json({
      message: 'Auction ad details updated successfully',
    });
  } catch (error) {
    console.error('Error updating auction ad details:', error);
    res.status(500).json({
      message: 'An error occurred while updating the auction ad details',
    });
  }
};

exports.deleteAuctions = async (req, res) => {
  try {
    await Auction.deleteMany();
    res.status(200).json('Auctions are deleted');
  } catch (error) {
    res.status(500).send(error);
  }
};
exports.getAuctionOfUser = async (req, res) => {
  // console.log(req.params.id)
  try {
    const userId = req.params.id;
    const auctions = await Auction.find({
      HostId: userId,
      Status: { $in: ['Approved', 'Hosted', 'Live', 'Closed'] },
    }).sort({ createdAt: -1 });
    // console.log(auctions.length)
    // console.log("auctionModel getAuctionOfUser");
    res.status(200).json(auctions);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getAuctionOfUserHistory = async (req, res) => {
  try {
    const userId = req.params.id;
    const auctions = await Auction.find({
      HostId: userId,
    }).sort({ createdAt: -1 });
    res.status(200).json(auctions);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getBidOfAuction = async (req, res) => {
  try {
    const auctionID = req.params.id;
    const bids = await Bid.find({ auctionID: auctionID }).sort({
      createdAt: -1,
    });
    res.status(200).json(bids);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.registerAuction = async (req, res) => {
  try {
    const { aid, uid, State, Pincode, Address, phone, email, BidderId } =
      req.body.data;
    const auction = await Auction.findById(aid);
    await auction.updateOne({ $push: { Users: uid } });
    const user = await User.findByIdAndUpdate(uid, {
      State,
      Pincode,
      Address,
      phone,
      email,
      BidderId,
    });
    res.status(200).json(user);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.hostAuction = async (req, res) => {
  try {
    const { auctionID, status, remark } = req.body;

    const auction = await Auction.findByIdAndUpdate(auctionID, {
      Status: status,
      Remarks: remark,
    });

    res.status(200).json(auction);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.changeAuctionStatus = async (req, res) => {
  try {
    const {
      auctionID,
      status,
      remarks,
      scrollingNote,
      commission,
      emdRequested,
    } = req.body;

    // Build the update payload based on the status
    let updatePayload = { Status: status };

    // For Approved status, update commission and emdRequested
    if (status === 'Approved') {
      updatePayload.commission = commission;
      updatePayload.emdRequested = emdRequested;
    } else {
      // For other statuses, update remarks and scrollingNote
      updatePayload.Remarks = remarks;
      updatePayload.ScrollingNote = scrollingNote;
    }

    const auction = await Auction.findByIdAndUpdate(auctionID, updatePayload, {
      new: true,
    });

    let notification;

    // Handle different statuses and their notifications
    if (status === 'Approved') {
      notification = {
        userId: auction.HostId,
        auctionId: auction._id,
        hostId: auction.HostId,
        message: `Congratulations, your auction "${auction.Title}" is approved. Please, schedule your auction`,
        title: `Auction Approved`,
        type: 'auction',
        isAuctionStatus: status,
      };
    } else if (status === 'Rejected') {
      notification = {
        userId: auction.HostId,
        auctionId: auction._id,
        hostId: auction.HostId,
        message: `Auction "${auction.Title}" with Auction ID: ${auction.AuctionId} is Rejected. Remarks: ${remarks}`,
        title: `Auction Rejected`,
        type: 'auction',
        isAuctionStatus: status,
      };
    } else if (status === 'Hold') {
      notification = {
        userId: auction.HostId,
        auctionId: auction._id,
        hostId: auction.HostId,
        message: `Auction "${auction.Title}" with Auction ID: ${auction.AuctionId} is put on hold. Remarks: ${remarks}`,
        title: `Auction on Hold`,
        type: 'auction',
        isAuctionStatus: status,
      };
    } else if (status === 'Revoke') {
      notification = {
        userId: auction.HostId,
        auctionId: auction._id,
        hostId: auction.HostId,
        message: `Auction "${auction.Title}" with Auction ID: ${auction.AuctionId} is revoked. Remarks: ${remarks}`,
        title: `Auction Revoked`,
        type: 'auction',
        isAuctionStatus: status,
      };
    } else if (status === 'Hosted') {
      if (
        new Date(auction.StartTime) <= Date.now() &&
        new Date(auction.EndTime) > Date.now()
      ) {
        notification = {
          userId: auction.HostId,
          auctionId: auction._id,
          hostId: auction.HostId,
          message: `Auction "${auction.Title}" with Auction ID: ${auction.AuctionId} is Live Now`,
          title: `Auction is Live`,
          type: 'auction',
          isAuctionStatus: status,
        };
      } else {
        notification = {
          userId: auction.HostId,
          auctionId: auction._id,
          hostId: auction.HostId,
          message: `Auction "${auction.Title}" with Auction ID: ${auction.AuctionId} is Hosted successfully`,
          title: `Auction Hosted Successfully`,
          type: 'auction',
          isAuctionStatus: status,
        };
      }
    }

    // Log notification and status for debugging
    // console.log(notification, status);

    // Insert notification
    await Notification.insertMany([notification]);

    res.status(200).json(auction);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.updateAdminAd = async (req, res) => {
  const { AuctionId, image, position, url, userId, userType } = req.body;

  try {
    // Find the auction by AuctionId
    const auction = await Auction.findOne({ AuctionId });
    if (!auction) {
      return res.status(200).json({
        success: false,
        message: 'Auction ID is invalid',
      });
    }

    // Check if the position already exists in the adminAd array
    const adIndex = auction.adminAd.findIndex((ad) => {
      return ad.position === position; // Correct comparison with return
    });

    if (adIndex !== -1) {
      // If the position exists, update the ad at that position
      const updateData = {
        $set: {
          'adminAd.$.image': image,
          'adminAd.$.url': url || '',
          'adminAd.$.userId': userId,
          'adminAd.$.userType': userType,
        },
      };

      await Auction.findOneAndUpdate(
        { AuctionId, 'adminAd.position': position },
        updateData
      );

      return res.status(200).json({
        success: true,
        message: 'Admin Ad updated successfully',
      });
    } else {
      // If the position does not exist, add a new ad to the adminAd array
      const adId = await generateUniqueAdId();

      const newAd = {
        adId: adId, // Generate a unique adId
        image,
        url: url || '',
        position,
        userId,
        userType,
      };

      await Auction.findOneAndUpdate(
        { AuctionId },
        { $push: { adminAd: newAd } }
      );

      return res.status(200).json({
        success: true,
        message: 'Admin Ad added successfully',
      });
    }
  } catch (error) {
    console.error('Error updating admin ad:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

exports.getauctionofBids = async (req, res) => {
  try {
    const userId = req.params.id;
    const userBids = await Bid.find({ userID: userId })
      .sort({ timestamp: -1 })
      .select('auctionID');
    const auctionIdMap = new Map();
    userBids.forEach((bid) => {
      if (!auctionIdMap.has(bid.auctionID.toString())) {
        auctionIdMap.set(bid.auctionID.toString(), bid.auctionID);
      }
    });
    const auctionIds = Array.from(auctionIdMap.values());
    const auctions = await Auction.find({ _id: { $in: auctionIds } });
    const sortedAuctions = auctionIds.map((id) =>
      auctions.find((auction) => auction._id.toString() === id.toString())
    );
    res.status(200).json(sortedAuctions);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.updateReferredUsers = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const { userID, refCode } = req.body;
    // console.log(req.body);

    // Find the auction by its ID
    const auction = await Auction.findById(auctionid);

    if (!auction) {
      // Auction not found
      return res.status(404).json({ message: 'Auction not found' });
    }

    // Check if the user is already referred
    const userExists = auction.ReferredUsers.some(
      (user) => user.UserId === userID
    );

    if (userExists) {
      // User already referred
      return res
        .status(400)
        .json({ message: 'Already referred by another user' });
    }

    // Update the auction to add the new referred user
    await Auction.updateOne(
      { _id: auctionid },
      { $push: { ReferredUsers: { UserId: userID, refCode } } }
    );

    // Success response
    res.status(200).json({ message: 'Referred users updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error', error });
  }
};

exports.updateEmdUsers = async (req, res) => {
  try {
    const { auctionId, emdUsers } = req.body;

    if (!auctionId || !emdUsers) {
      return res
        .status(400)
        .json({ error: 'auctionId and emdUsers are required' });
    }

    const updatedAuction = await Auction.findByIdAndUpdate(
      auctionId,
      { emdUsers },
      { new: true } // This option returns the updated document
    );

    if (!updatedAuction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    res.status(200).json(updatedAuction);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.updateAuctionMetrics = async (req, res) => {
  try {
    const { auctionId, metrics } = req.body;

    // Validate the input
    if (!auctionId || metrics === undefined) {
      return res
        .status(400)
        .json({ error: 'auctionId and metrics are required' });
    }

    // Find the auction by its ID and update the metrics
    const updatedAuction = await Auction.findByIdAndUpdate(
      auctionId,
      { metrics },
      { new: true } // This option returns the updated document
    );

    if (!updatedAuction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    res.status(200).json(updatedAuction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Controller to send a request to participate in an auction
exports.sendRequest = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const { userID } = req.body;
    const auction = await Auction.findById(auctionid);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const userAlreadyRequested = auction.requestedUsers.some(
      (request) => request.userId.toString() === userID
    );

    if (userAlreadyRequested) {
      return res.status(400).json('User has already requested');
    }

    // Update the auction to add the user's request
    await Auction.updateOne(
      { _id: auctionid },
      { $push: { requestedUsers: { userId: userID } } }
    );

    res.status(200).json('Requested successfully');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// Controller to approve a user's request to join an auction
exports.approveRequest = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId } = req.body;
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const userRequestIndex = auction.requestedUsers.findIndex(
      (request) => request.userId.toString() === UserId
    );

    if (userRequestIndex === -1) {
      return res.status(404).json({ message: 'User request not found' });
    }

    // Remove the user from requestedUsers and add to allowedUsers
    await Auction.updateOne(
      { _id: auctionId },
      {
        $pull: { requestedUsers: { userId: UserId } },
        $addToSet: { allowedUsers: UserId },
      }
    );

    res.status(200).json('Request approved');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// Controller to decline a user's request to join an auction
exports.declineRequest = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId } = req.body;
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const userRequest = auction.requestedUsers.find(
      (request) => request.userId.toString() === UserId
    );

    if (!userRequest) {
      return res.status(404).json({ message: 'User request not found' });
    }

    // Update the auction to mark the user's request as declined
    await Auction.updateOne(
      { _id: auctionId, 'requestedUsers.userId': UserId },
      { $set: { 'requestedUsers.$.status': 'declined' } }
    );

    res.status(200).json({ message: 'Request declined successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to remove all users from allowedUsers
exports.removeAllAllowedUsers = async (req, res) => {
  try {
    const auctionId = req.params.id;

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    await Auction.updateOne({ _id: auctionId }, { $set: { allowedUsers: [] } });

    res.status(200).json({ message: 'All allowed users removed' });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to approve all requests and move them to allowedUsers
exports.approveAllRequests = async (req, res) => {
  try {
    const auctionId = req.params.id;

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    await Auction.updateOne(
      { _id: auctionId },
      {
        $addToSet: {
          allowedUsers: {
            $each: auction.requestedUsers.map((request) => request.userId),
          },
        },
        $set: { requestedUsers: [] },
      }
    );

    res.status(200).json({ message: 'All requests approved' });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to decline all requests from requestedUsers
exports.declineAllRequests = async (req, res) => {
  try {
    const auctionId = req.params.id;

    await Auction.updateOne(
      { _id: auctionId },
      {
        $set: { 'requestedUsers.$[].status': 'declined' },
      }
    );

    res.status(200).json({ message: 'All requests declined' });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to remove a particular user from allowedUsers
exports.removeAllowedUser = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId } = req.body;

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const userIndex = auction.allowedUsers.indexOf(UserId);
    if (userIndex === -1) {
      return res
        .status(404)
        .json({ message: 'User not found in allowedUsers' });
    }

    await Auction.updateOne(
      { _id: auctionId },
      { $pull: { allowedUsers: UserId } }
    );

    res.status(200).json({ message: 'User removed from allowedUsers' });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to add a particular user to allowedUsers
exports.addAllowedUser = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId } = req.body;

    // Check if the auction exists and if the user is already in allowedUsers
    const auction = await Auction.findOne({
      _id: auctionId,
      allowedUsers: { $ne: UserId },
    });

    if (!auction) {
      return res
        .status(404)
        .json({ message: 'Auction not found or user already allowed' });
    }

    // Update the auction to add the user to allowedUsers
    await Auction.updateOne(
      { _id: auctionId },
      { $push: { allowedUsers: UserId } }
    );

    res.status(200).json({ message: 'User added to allowedUsers' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Controller to fetch all allowed users of an auction
exports.fetchAllowedUsers = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const auction = await Auction.findById(auctionId).populate(
      'allowedUsers',
      'userName profileImage'
    );
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }
    res.status(200).json(auction.allowedUsers);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.removeCollabUser = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId, userName } = req.body;
    // console.log(UserId,auctionId)
    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }
    const existingCollab = await Collab.find({
      UserId: UserId , AuctionId: auctionId
    });
    // console.log(existingCollab)
    if (existingCollab.length>0) {
      return res.status(400).json("You cannot remove once the collaboration is accepted");
    }

    const userIndex = auction.collabs.indexOf(UserId);
    if (userIndex === -1) {
      return res
        .status(404)
        .json({ message: "User not found in collabs" });
    }

    await Auction.updateOne(
      { _id: auctionId },
      { $pull: { collabs: UserId ,collabUserName: userName} }
    );

    res.status(200).json({ message: "User removed from allowedUsers" });
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.addCollabUser = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { UserId, userName } = req.body;
    // console.log(req.body, "addCollab")

    // Check if the auction exists and if the user is already in collabRequests
    const auction = await Auction.findOne({
      _id: auctionId,
      collabs: { $ne: UserId },
    });

    if (!auction) {
      return res
        .status(404)
        .json({ message: "Auction not found or Collab already allowed" });
    }

    // Update the auction to add the user to allowedUsers
    await Auction.updateOne(
      { _id: auctionId },
      { $addToSet: {
          collabs: UserId,        // Add UserId if it doesn't already exist
          collabUserName: userName,} }
    );

    res.status(200).json({ message: "Collaboration Created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
exports.fetchCollabUsers = async (req, res) => {
  try {
    // console.log(req.params.id)
    const auctionId = req.params.id;
    const auction = await Auction.findById(auctionId).populate(
      "collabs",
      "userName profileImage kycStatus"
    );
    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }
    res.status(200).json(auction.collabs);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// Controller to fetch all requested users of an auction
exports.fetchRequestedUsers = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const auction = await Auction.findById(auctionId).populate(
      'requestedUsers.userId',
      'userName profileImage'
    );
    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    res.status(200).json(auction.requestedUsers);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.updateAuctionSummary = async (req, res) => {
  try {
    const { auctionid } = req.params.id;
    const { url } = req.body;
    // console.log(url);
    // console.log("called");
    await Auction.findByIdAndUpdate(auctionid, { AuctionSummary: url });
    res.status(200).json('Summary updated successfully');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
// Updation is auction successfull or not

exports.checkAuctionIdExists = async (req, res) => {
  try {
    const { auctionId } = req.body;

    if (!auctionId) {
      return res.status(400).json({ message: 'Auction ID is required' });
    }

    // Check if the auction ID exists in the database
    const auction = await Auction.findOne({ AuctionId: auctionId });

    if (auction) {
      // Return the size of the adminAd array along with the existence status
      const adminAdSize = auction.adminAd.length;
      const userAdStatus = auction?.userAdBlock;
      const userAdCharges = auction?.userAdCharges;
      const auctionAd = auction?.Ads;
      return res.status(200).json({
        availability: userAdStatus,
        charges: userAdCharges,
        auctionAd: auctionAd,
        exists: true,
        message: 'Auction ID exists',
        adminAdSize: adminAdSize,
      });
    } else {
      return res.status(200).json({
        availability: false,
        charges: 100,
        auctionAd: 'Yes',
        exists: false,
        message: 'Invalid Auction ID',
        adminAdSize: 0, // Return 0 since the auction doesn't exist
      });
    }
  } catch (error) {
    console.error('Error checking auction ID:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.updateAuctionAnalytics = async (req, res) => {
  try {
    const { auctionId, adId, userId, action, position } = req.body;

    let updateAuction = {};
    let updateUserAd = {};

    if (action === 'click') {
      // For clicks
      updateAuction = { $inc: { 'adminAd.$.clicks': 1 } };
      updateUserAd = { $inc: { 'posts.$.clicks': 1 } };
    } else if (action === 'view') {
      const view = {
        userId,
        viewedAt: new Date(),
      };

      // For authorized users
      if (userId) {
        updateAuction = {
          $push: { 'adminAd.$.views': view },
          $addToSet: { 'adminAd.$.uniqueViews': userId },
        };
        updateUserAd = {
          $push: { 'posts.$.views': view },
          $addToSet: { 'posts.$.uniqueViews': userId },
        };
      }
      // For unauthorized users (no userId)
      else {
        updateAuction = {
          $push: { 'adminAd.$.unAuthorizedViews': Date.now() },
        };
        updateUserAd = {
          $push: { 'posts.$.unAuthorizedViews': Date.now() },
        };
      }
    }

    // Update Auction Analytics (in Auction model)
    const auction = await Auction.findOneAndUpdate(
      {
        AuctionId: auctionId,
        'adminAd.adId': adId,
        'adminAd.position': position,
      },
      updateAuction,
      { new: true }
    );
    if (!auction) {
      return res.status(404).json({ message: 'Auction or Ad not found' });
    }

    // Update UserAd Analytics (in UserAd model)
    const userAd = await UserAd.findOneAndUpdate(
      { adId: adId, 'posts.auctionId': auctionId, 'posts.position': position },
      updateUserAd,
      { new: true }
    );
    if (!userAd) {
      return res.status(404).json({ message: 'User Ad not found' });
    }

    res.json({ auction, userAd });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Controller to fetch all requested users of an auction
exports.fetchRequestedUsers = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const auction = await Auction.findById(auctionId).populate(
      "requestedUsers.userId",
      "userName profileImage"
    );
    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    res.status(200).json(auction.requestedUsers);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

// New controller to add a particular user to collabRequests
exports.addCollabRequests = async (req, res) => {
  try {
    // console.log(req.body, "addCollabRequests")
    const auctionId = req.params.id;
    const { UserId } = req.body;

    // Check if the auction exists and if the user is already in collabRequests
    const auction = await Auction.findOne({
      _id: auctionId,
      collabRequests: { $ne: UserId },
    });

    if (!auction) {
      return res
        .status(404)
        .json({ message: "Auction not found or user already allowed" });
    }

    // Update the auction to add the user to allowedUsers
    await Auction.updateOne(
      { _id: auctionId },
      { $push: { collabRequests: UserId } }
    );

    res.status(200).json({ message: "Collaboration Created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
exports.updateCollabCommission = async (req, res) => {
  try {
    console.log(req.body,"data", req.params)
    const { id, val } = req.params;
    const existingCollab = await Collab.find({
       AuctionId: id
    });
    // console.log(existingCollab)
    if (existingCollab.length>0) {
      return res.status(400).json("You cannot change commission after the collaboration is accepted");
    }

    // Validate the input
    if (!id || val === undefined) {
    console.log(id,val,"not")
      return res
        .status(400)
        .json({ error: "auctionId and metrics are required" });
    }

    // Find the auction by its ID and update the metrics
    const updatedAuction = await Auction.findByIdAndUpdate(
      id,
      { CollabCommission: val },
      { new: true } // This option returns the updated document
    );

    if (!updatedAuction) {
      return res.status(404).json({ error: "Auction not found" });
    }

    res.status(200).json(updatedAuction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};