const Notification = require('../models/Notification');
const Auction = require('../models/Auction');
const Users = require('../models/User');
const Notify = require('../models/Notify');
const ObjectId = require('mongoose').Types.ObjectId;

exports.notifyAuction = async (req, res) => {
  try {
    const { auctionId, type, userID } = req.body;
    Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          auctionId: auctionId,
          type: type,
          usersId: [userID],
        });
        return res.status(200).send(newNotification);
      });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.removeNotifyAuction = async (req, res) => {
  try {
    const { auctionId, userID } = req.body;
    const notify = await Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $pull: { usersId: userID } },
      { new: true }
    );
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error removing notification:', error);
    res.status(500).send('Error removing notification');
  }
};

exports.getIsNotifiedToAuction = async (req, res) => {
  try {
    const userID = req.body.userID;
    const { auctionId, hostId } = req.query;

    const notification = await Notification.find({
      userId: new ObjectId(userID),
      $or: [
        { auctionId: new ObjectId(auctionId), isAuctionStatus: 'Live' },
        { hostId: new ObjectId(hostId), type: 'user' },
      ],
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};

exports.notifyUser = async (req, res) => {
  try {
    // console.log(req.body);
    const { userID, type, hostId } = req.body;

    Notify.findOneAndUpdate(
      { hostId: hostId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          hostId: hostId,
          type: type,
          usersId: [userID],
        });
      });

    const hostedAuctionsIds = await Auction.find({
      Status: 'Hosted',
    }).distinct('_id');
    const liveAuctionsIds = await Auction.find({
      Status: 'Live',
    }).distinct('_id');

    // Find all auctions
    const allAuctionsIds = await Auction.find()
      .sort({ EndDate: -1 })
      .distinct('_id');

    const notifications = await Notification.find({
      userId: userID,
      $or: [
        { type: 'admin' },
        { type: 'auction', auctionId: { $in: allAuctionsIds } },
        {
          type: 'message',
        },
        {
          type: 'transaction',
        },
        {
          type: 'social',
        },
        {
          type: 'settlement',
        },
        {
          type: 'transaction',
        },
        {
          type: 'social',
        },
        {
          type: 'settlement',
        },
        {
          type: 'auction',
          auctionId: { $in: liveAuctionsIds },
          isAuctionStatus: 'Live',
        },
        {
          type: 'auction',
          auctionId: { $in: hostedAuctionsIds },
          isAuctionStatus: 'Hosted',
        },
        { type: 'kyc' },
        { type: 'registration' },
        { type: 'bid' },
        { type: 'affiliation' },
        { type: 'kyc' }, // Include KYC notifications
        { type: 'livechatsettings' }, // Include live chat settings notifications
        { type: 'nobchatsettings' }, // Include nob chat settings notifications
        { type: 'AdminAuction' },
        { type: 'AdminBr' },
      ],
      read: false,
    }).sort({ createdAt: -1 });

    res.status(200).send(notifications);
  } catch (e) {
    console.error('Error getting notifications:', e);
    res.status(500).send('Error getting notifications');
  }
};

// exports.removeNotifyUser = async (req, res) => {
//   try {
//     const { notificationId } = req.body;
//     const notification = await Notification.updateOne(
//       { _id: notificationId },
//       { read: true },
//       { new: true }
//     );

//     res.status(200).send(notify);
//   } catch {
//     console.error('Error creating notification:', error);
//     res.status(500).send('Error creating notification');
//   }
// };

exports.getIsNotifiedToUser = async (req, res) => {
  try {
    const { hostId } = req.params;
    const notify = await Notify.findOne({
      hostId: hostId,
      usersId: { $in: [req.body.userID] },
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};

exports.createAdminNotification = async (req, res) => {
  try {
    let { title, message } = req.body;
    const io = req.io;

    const allUsersId = await Users.find().distinct('_id');
    const notifications = allUsersId.map((id) => {
      return {
        userId: id,
        message,
        title,
      };
    });

    const notif = await Notification.insertMany(notifications);

    notif.forEach((notification) => {
      io.to(notification.userId.toString()).emit('receiveNotifications', [
        notification,
      ]);
    });

    res.status(200).send(notif);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.notifyAuction = async (req, res) => {
  try {
    const { auctionId, type, userID } = req.body;
    Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          auctionId: auctionId,
          type: type,
          usersId: [userID],
        });
        return res.status(200).send(newNotification);
      });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.removeNotifyAuction = async (req, res) => {
  try {
    const { auctionId, userID } = req.body;
    const notify = await Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $pull: { usersId: userID } },
      { new: true }
    );
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error removing notification:', error);
    res.status(500).send('Error removing notification');
  }
};

exports.getIsNotifiedToAuction = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const notify = await Notify.findOne({
      auctionId: auctionId,
      usersId: { $in: [req.body.userID] },
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};

exports.notifyUser = async (req, res) => {
  try {
    // console.log(req.body);
    const { userID, type, hostId } = req.body;

    Notify.findOneAndUpdate(
      { hostId: hostId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          hostId: hostId,
          type: type,
          usersId: [userID],
        });

        return res.status(200).send(newNotification);
      });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.removeNotifyUser = async (req, res) => {
  // console.log(req)
  try {
    const { hostId, userID } = req.body;
    // console.log(req.body)
    const notify = await Notify.findOneAndUpdate(
      { hostId: hostId },
      { $pull: { usersId: userID } },
      { new: true }
    );

    res.status(200).send(notify);
  } catch {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.getIsNotifiedToUser = async (req, res) => {
  try {
    const { hostId } = req.params;
    const notify = await Notify.findOne({
      hostId: hostId,
      usersId: { $in: [req.body.userID] },
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};

exports.notifyAuction = async (req, res) => {
  try {
    const { auctionId, type, userID } = req.body;
    Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          auctionId: auctionId,
          type: type,
          usersId: [userID],
        });
        return res.status(200).send(newNotification);
      });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.removeNotifyAuction = async (req, res) => {
  try {
    const { auctionId, userID } = req.body;
    const notify = await Notify.findOneAndUpdate(
      { auctionId: auctionId },
      { $pull: { usersId: userID } },
      { new: true }
    );
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error removing notification:', error);
    res.status(500).send('Error removing notification');
  }
};

exports.getIsNotifiedToAuction = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const notify = await Notify.findOne({
      auctionId: auctionId,
      usersId: { $in: [req.body.userID] },
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};

exports.notifyUser = async (req, res) => {
  // console.log(req.body)
  try {
    // console.log(req.body);
    const { userID, type, hostId } = req.body;

    Notify.findOneAndUpdate(
      { hostId: hostId },
      { $push: { usersId: userID } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
      .then((result) => {
        res.status(200).send(result);
      })
      .catch(async (error) => {
        const newNotification = await Notify.create({
          hostId: hostId,
          type: type,
          usersId: [userID],
        });

        return res.status(200).send(newNotification);
      });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.removeNotifyUser = async (req, res) => {
  // console.log(req.body)
  try {
    const { hostId, userID } = req.body;

    const notify = await Notify.findOneAndUpdate(
      { hostId: hostId },
      { $pull: { usersId: userID } },
      { new: true }
    );

    res.status(200).send(notify);
  } catch {
    console.error('Error creating notification:', error);
    res.status(500).send('Error creating notification');
  }
};

exports.getIsNotifiedToUser = async (req, res) => {
  try {
    const { hostId } = req.params;
    const notify = await Notify.findOne({
      hostId: hostId,
      usersId: { $in: [req.body.userID] },
    });
    res.status(200).send(notify);
  } catch (error) {
    console.error('Error getting notification:', error);
    res.status(500).send('Error getting notification');
  }
};
