const Auction = require('../models/Auction');
const Notification = require("../models/Notification");
const User = require('../models/User');
const cors = require('cors');
const dotenv = require('dotenv');
const { debit } = require('./walletController');
const WalletBalance = require('../models/WalletBalance');
const { generateRandomId } = require('../utils/idGenerator');
const crypto = require('crypto');
const Charges = require("../models/Charges");
const { credit } = require("./earningController");
const { ObjectId } = require('mongodb');

dotenv.config();
const secretKey = process.env.BALANCE_HASH_KEY;

function createHash(data) {
  return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
}

module.exports = (io, socket) => {

  // Listen for the event when a user wants to join an auction room
  socket.on('joinAuctionRoom', async (data) => {
    const { auctionId, userId } = data;

    try {
      // Fetch the auction to ensure it exists
      const auction = await Auction.findById(auctionId);
      if (!auction) {
        socket.emit('errorMessage', 'Auction not found');
        return;
      }

      // Add the user to the room based on the auction ID
      socket.join(auctionId);
      // console.log(`User ${userId} joined auction room ${auctionId}`);
    } catch (error) {
      console.error('Error joining auction room:', error);
      socket.emit('errorMessage', 'Error joining auction room');
    }
  });

  // Listen for the event when a message is sent in an auction room
  socket.on('sendMessageToAlL', async (data) => {
    const { sender, auctionId, content, coins } = data;
    const updatedAt = new Date();

    try {
      const senderUser = await User.findOne({ _id: sender });

      if (!senderUser) {
        socket.emit('errorMessage', 'User not found');
        return;
      }

      const balance = await WalletBalance.findOne({
        userId: senderUser._id.toString(),
      });
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());

      if (balance.hash !== hash) {
        // Quarantine user or similar action
        socket.emit('errorMessage', 'Hash verification failed');
        return;
      }

      if (balance.amount < coins) {
        socket.emit('errorMessage', 'Insufficient coins');
        return;
      }

      // Find the auction to ensure it exists and add the message to it
      let auction = await Auction.findById(auctionId);
      if (!auction) {
        socket.emit('errorMessage', 'Auction not found');
        return;
      }
      const charge = await Charges.findOne({ type: "Nob_Coins" });

      // Create a new message
      const newMessage = {
        id: generateRandomId(senderUser._id.toString(), updatedAt),
        sender: senderUser._id,
        userName: senderUser.userName,
        content: content,
        wordCount: content.split(' ').length,
        coins: coins,
        sendTime: updatedAt,
        adminApproval: 'pending',
        platformFee: charge?.charge,
        payout: coins*10-(coins*10*charge?.charge/100),
        payoutStatus: "completed",
      };
      const cred = await credit({
        body: {
          userID: auction?.HostId,
          amount: newMessage.payout,
          particulars: "Live Nob Chat",
          razorId: newMessage.id,
        },
      });
      if (cred.status !== 200) {
        return res.status(cred.status).json(cred.message);
      }

      // Add the message to the auction and save
      // Ensure only one save operation at a time for the auction document
      await Auction.updateOne(
        { _id: auctionId },
        {
          $push: { message: newMessage },
          $inc: { metrics: 20 }       // Update auction metrics
        }
      );

      auction = await Auction.findById(auctionId);

      const notification = {
        userId: auction.HostId,
        auctionId,
        type: "message",
        title: `New messages in Live Chat`,
        message: `New messages received in auction ${auction.Title}`,
        isAuctionStatus: auction.Status
      };

      await Notification.findOneAndUpdate(
        { userId: auction.HostId, auctionId, type: 'message', read: false },
        notification,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      // Deduct coins from sender
      const debitResult = await debit({
        body: {
          userID: senderUser._id.toString(),
          amount: coins,
          particulars: 'Live Chat',
          razorId: auction.message[auction.message.length - 1]._id.toString(),
        },
      });
      if (debitResult.status !== 200) {
        console.error(debitResult);
        socket.emit('errorMessage', 'Error deducting coins');
        return;
      }

      // Emit the message to everyone in the auction room
      io.to(auctionId).emit('receiveMessageToAlL', newMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('errorMessage', 'Error sending message');
    }
  });
};
