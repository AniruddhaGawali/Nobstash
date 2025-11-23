const Auction = require('../models/Auction');
const Notification = require("../models/Notification");

const getMessages = async (req, res) => {
  try {
    const { auctionId } = req.body;
    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const visibleMessages = auction.message.filter(msg => msg.visibility !== false);
    res.send(visibleMessages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

const getAuctionsAdmin = async (req, res) => {
  try {
    const auctions = await Auction.find({
      $or: [
        { message: { $exists: true, $ne: [] } }, // Check if messages exist and are not empty
      ]
    }).select('AuctionId message');

    if (!auctions || auctions.length === 0) {
      return res.status(404).send({ error: 'Auctions not found' });
    }

    const auctionsWithTimestamps = auctions.map(auction => {
      const timestamps = auction.message.map(msg => ({
        sendTime: msg.sendTime,
        adminApproval: msg.adminApproval
      }));
      const { message, ...rest } = auction.toObject();
      return {
        ...rest,
        Timestamps: timestamps,
      };
    });

    return res.status(200).send({ auctions: auctionsWithTimestamps });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

const updateChatStatusAdmin = async (req, res) => {
  try {
    const { chatIds, status, fromDate, toDate, amount } = req.body;

    // Validate request body
    if (!Array.isArray(chatIds) || typeof status !== 'string') {
      return res.status(400).json({ status: "invalid", message: "Bad data format" });
    }

    if (!status) {
      return res.status(400).json({ status: "invalid", message: "Status is required" });
    }

    // Format the dates
    const formatDate = (date) => {
      const options = { day: 'numeric', month: 'long', year: 'numeric' };
      return new Date(date).toLocaleDateString('en-US', options);
    };

    // Update the status of the chats
    const result = await Auction.updateMany(
      { 'message.id': { $in: chatIds } },
      { $set: { 'message.$[elem].adminApproval': status } },
      { arrayFilters: [{ 'elem.id': { $in: chatIds } }] }
    );

    if (result) {
      if (result.nModified === 0) {
        return res.status(404).json({ status: "already updated", message: "No chats found to update" });
      }

      // Fetch the Auction details to get the HostId
      const auction = await Auction.findOne({ 'message.id': { $in: chatIds } });

      if (!auction) {
        return res.status(404).json({ status: "not found", message: "Auction not found" });
      }

      const userId = auction.HostId;

      const notification = new Notification({
        userId,
        message: `Payout for your auction ${auction.AuctionId} live chats from ${formatDate(fromDate)} to ${formatDate(toDate)}, amount of Rs. ${amount}/- has been ${status}`,
        title: `Live Chats Payout`,
        type: `settlement`
      });

      await notification.save();

      res.status(200).json({ status: "ok", message: "Chats updated successfully" });
    } else {
      res.status(404).json({ status: "not found", message: "Unable to update chats" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

const likeMessage = async (req, res) => {
  const { userID: userId, messageId } = req.body;

  try {
    const auction = await Auction.findOne({ 'message._id': messageId });
    if (!auction) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const message = auction.message.id(messageId);

    const isLiked = message.likes.includes(userId);
    const update = isLiked 
      ? { $pull: { 'message.$.likes': userId } } 
      : { $push: { 'message.$.likes': userId } };

    await Auction.updateOne(
      { 'message._id': messageId },
      update
    );

    const updatedMessages = await Auction.findOne({ 'message._id': messageId }, 'message');
    const visibleMessages = updatedMessages.message.filter(msg => msg.visibility !== false);
    res.send(visibleMessages);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
    getMessages,
    likeMessage,
    getAuctionsAdmin,
    updateChatStatusAdmin
};