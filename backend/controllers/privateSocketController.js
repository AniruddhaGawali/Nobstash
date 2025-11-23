const { sendEvent } = require('./sseSidebarController');
const Notification = require("../models/Notification");
const Message = require('../models/Message');
const User = require('../models/User');
const cors = require('cors');
const dotenv = require('dotenv');
const { debit } = require('./walletController');
const WalletBalance = require('../models/WalletBalance');
const { generateRandomId, generateRoomId } = require('../utils/idGenerator');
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
  socket.on('joinPrivateRoom', async (data) => {
    const { roomId } = data;

    try {
      // Add the user to the room based on the auction ID
      socket.join(roomId);
      // console.log(`A User joined chat room ${roomId}`);
    } catch (error) {
      console.error('Error joining auction room:', error);
      socket.emit('errorMessage', 'Error joining auction room');
    }
  });

  socket.on('sendMessage', async (data) => {
    const { sender, receiver, content, coins } = data;
    const updatedAt = new Date();

    try {
      const senderUser = await User.findOne({ _id: sender });
      const receiverUser = await User.findOne({ _id: receiver });

      if (!senderUser || !receiverUser) {
        socket.emit('errorMessage', 'User not found');
        return;
      }

      const balance = await WalletBalance.findOne({ userId: senderUser._id.toString() });
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());

      if (balance.hash !== hash) {
        // Quarentine user or smth...
        return res.status(405).send('Hash verification failed');
      }
      
      if (balance.amount < coins) {
        socket.emit('errorMessage', 'Insufficient coins');
        return;
      }

      const isReceiverConnected = (io.sockets.adapter.rooms.get(generateRoomId(sender, receiver)).length > 1) ? true : false;

      if (!isReceiverConnected) {
        sendEvent(receiver, {
          type: 'new_message',
          data: {
            unread: true
          },
        });

        const notification = new Notification({
          userId: receiver,
          message: `@${senderUser.userName} sent you a new message`,
          title: `New message`,
          type: `message`
        });
        await notification.save();
      }
      const charge = await Charges.findOne({ type: "Nob_Coins" });

      const message = new Message({ 
        id: generateRandomId(senderUser._id.toString(), updatedAt), 
        sender, 
        receiver, 
        content,
        coins: coins,
        sendTime: updatedAt,
        unread: !isReceiverConnected,
        adminApproval: 'pending',
        platformFee: charge?.charge,
        payout: coins*10-(coins*10*charge?.charge/100),
        payoutStatus: "completed",
      });
      await message.save();


      const cred = await credit({
        body: {
          userID: receiver,
          amount: message.payout,
          particulars: "Nob Chat",
          razorId: message.id,
        },
      });
      if (cred.status !== 200) {
        return res.status(cred.status).json(cred.message);
      }

      // Deduct coins from sender
      const debitResult = await debit({ body: { userID: senderUser._id.toString(), amount: coins, particulars: 'Private Chat', razorId: message._id.toString() } });
      if (debitResult.status !== 200) {
        socket.emit('errorMessage', 'Error deducting coins');
        return;
      }

      io.to(generateRoomId(sender, receiver)).emit('receiveMessage', { ...message._doc, timestamp: message.sendTime });

     // socket.emit('receiveMessage', { ...message._doc, timestamp: message.sendTime });
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('errorMessage', 'Error sending message');
    }
  });

  socket.on('sendReply', async (data) => {
    const { messageId, reply, replierId } = data;

    try {
      const originalMessage = await Message.findById(messageId);
      if (!originalMessage) {
        socket.emit('errorMessage', 'Original message not found');
        return;
      }

      const replierUser = await User.findById(replierId);
      if (!replierUser) {
        socket.emit('errorMessage', 'Replier not found');
        console.error('Replier not found');
;        return;
      }
      const isReceiverConnected = (io.sockets.adapter.rooms.get(generateRoomId(originalMessage.sender, originalMessage.receiver)).length > 1) ? true : false;

      if (!isReceiverConnected) {
        sendEvent(originalMessage.sender, {
          type: 'new_message',
          data: {
            unread: true
          },
        });

        const notification = new Notification({
          userId: originalMessage.sender,
          message: `@${replierUser.userName} replied to your message`,
          title: `New reply`,
          type: `message`
        });
        await notification.save();
      }

      originalMessage.reply = reply;
      originalMessage.unread = !isReceiverConnected;
      originalMessage.replyTime = new Date();
      await originalMessage.save();

      io.to(generateRoomId(originalMessage.sender, originalMessage.receiver)).emit('receiveReply', { ...originalMessage._doc, timestamp: originalMessage.replyTime });

    } catch (error) {
      console.error('Error sending reply:', error);
      socket.emit('errorMessage', 'Error sending reply');
    }
  });
};
