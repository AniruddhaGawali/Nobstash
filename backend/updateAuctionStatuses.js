const Auction = require('./models/Auction');
const Notify = require('./models/Notify');
const Notification = require('./models/Notification');
const { getIo } = require('./io');
const {
  sendNotification,
} = require('./controllers/notificationSocketController');

const io = getIo();

const updateStatus = async (auctionId) => {
  const now = new Date();

  // Fetch the auction document
  const auction = await Auction.findById(auctionId);

  if (!auction) {
    // console.log(`Auction with ID ${auctionId} not found.`);
    return;
  }

  const endDateTime = new Date(auction.EndDate);

  let newStatus = auction.Status;

  if (endDateTime < now) {
    newStatus = 'Closed';
  } else {
    const startDateTime = new Date(auction.StartDate);
    if (auction.Status === 'Hosted') {
      if (now < startDateTime) {
        newStatus = 'Hosted';
      } else if (now >= startDateTime && now <= endDateTime) {
        newStatus = 'Live';
      }
    }
  }

  // console.log(newStatus, auction.HostId, auction.HostName, auction.Title);

  if (newStatus !== auction.Status) {
    // Update auction status
    await Auction.findByIdAndUpdate(auctionId, {
      Status: newStatus,
      isClosed: newStatus === 'Closed',
    });

    // Notification logic for Hosted and Live status
    //
    const notifications = [];
    const userToNotify = await Notify.find({ auctionId }).distinct('usersId');

    if (newStatus === 'Live') {
      notifications.push(
        ...userToNotify.map((userId) => ({
          userId,
          auctionId,
          message: `Auction ${auction.Title} is live now by ${auction.HostName}`,
          type: 'auction',
          title: `${auction.Title} is live now`,
        }))
      );

      notifications.push({
        userId: auction.HostId,
        auctionId,
        type: 'auction',
        message: `Your Auction ${auction.Title} is live now`,
        title: `${auction.Title} is live now`,
      });
    } else if (newStatus === 'Closed') {
      notifications.push(
        ...userToNotify.map((userId) => ({
          userId,
          auctionId,
          type: 'auction',
          type: 'auction',
          message: `Auction ${auction.Title} has been closed by ${auction.HostName}`,
          title: `${auction.Title} has been closed`,
        }))
      );

      notifications.push({
        userId: auction.HostId,
        auctionId,
        type: 'auction',
        message: `Your Auction ${auction.Title} has been closed `,
        title: `${auction.Title} has been closed`,
      });
    }
    // console.log('Notifications sent to users: ', notifications, userToNotify);

    await Notification.insertMany(notifications);
  }
};

const updateAuctionStatuses = async (io) => {
  // Find all auctions that need to be updated
  const auctions = await Auction.find({
    Status: { $in: ['Hosted', 'Live'] },
  });
  for (const auction of auctions) {
    await updateStatus(auction._id, io);
  }
};

module.exports = updateAuctionStatuses;
