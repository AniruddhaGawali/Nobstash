const { sendEvent } = require('./sseSidebarController');
const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require("../models/Notification");

exports.getMessages = async (req, res) => {
  try {
    // console.log(req.body)

    const { userID: sender, receiver } = req.body;
    const messages = await Message.find({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender }
      ]
    }).sort({ timestamp: 1 });
    res.send(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

exports.readMessages = async (req, res) => {
  try {
    const { userID: sender, receiver } = req.body;
    const messages = await Message.find({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender }
      ]
    }).sort({ timestamp: 1 });

    // Update unread field to false for all unread messages
    const updatedMessages = messages.map(async (message) => {
      if (message.unread) {
        message.unread = false;
        await message.save();
      }
      return message;
    });

    // Wait for all updates to complete
    await Promise.all(updatedMessages);

    sendEvent(sender, {
      type: 'read_message',
      data: {
        unread: false
      },
    });

    res.status(200).json({status: "ok"});
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

const mongoose = require('mongoose');
exports.getResponseRate = async (req, res) => {
  try {
    const  userID  = req.params.id;
    // console.log(userID)
    async function getResponseRate2 (sender, receiver){
      try {
        // console.log(req.body)
        // const { userID: sender, receiver } = req.body;
        const messages = await Message.find({
          $or: [
            { sender: sender, receiver: receiver },
            { sender: receiver, receiver: sender }
          ]
        });
        let i=0, j=0;
        messages.map(message=>{
          if(message.receiver.toString()===userID){
        if(message.reply){
        i=i+1;}
        }
        })
        return i;
      } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).send('Error fetching messages');
      }
    };
    async function getResponseRate3 (sender, receiver){
      try {
        // console.log(req.body)
        // const { userID: sender, receiver } = req.body;
        const messages = await Message.find({
          $or: [
            { sender: sender, receiver: receiver },
            { sender: receiver, receiver: sender }
          ]
        }).sort({ timestamp: 1 });
        let i=0, j=0;
        messages.map(message=>{
          if(message.receiver.toString()===userID){
            i=i+1;
            }
        })
        return i;
      } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).send('Error fetching messages');
      }
    };
    async function getResponseRate4 (sender, receiver){
      try {
        // console.log(req.body)
        // const { userID: sender, receiver } = req.body;
        const messages = await Message.find({
          $or: [
            { sender: sender, receiver: receiver },
            { sender: receiver, receiver: sender }
          ]
        }).sort({ timestamp: 1 });
        let i=0, j=0, k=0,l=0;
        messages.map(message=>{
          if(message.receiver.toString()===userID){
            if(message.reply){
            k=k+1;}
            }
          if(message.receiver.toString()===userID){
            i=i+1;
            }
          if(message.sender.toString()===userID){
            j=j+1;
            }
          if(message.sender.toString()===userID){
            if(message.reply){
            l=l+1;}
          }
        })
        let m=[i,k,j,l]; //[received messages, replyied to recieved messages, send messages, replies for send messages]
        return m;
      } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).send('Error fetching messages');
      }
    };


    if (!mongoose.Types.ObjectId.isValid(userID)) {
      return res.status(400).json({ status: "invalid", message: "Invalid user ID" });
    }

    const userObjectId = new mongoose.Types.ObjectId(userID);

    const messages = await Message.aggregate([
  {
    $match: {
      $or: [{ sender: userObjectId }, { receiver: userObjectId }]
    }
  },
  {
    $addFields: {
      effectiveTime: {
        $cond: {
          if: { $ifNull: ["$replyTime", false] },
          then: "$replyTime",
          else: "$sendTime"
        }
      }
    }
  },
  {
    $sort: { effectiveTime: -1 }
  },
  {
    $group: {
      _id: {
        $cond: [
          { $eq: ["$sender", userObjectId] },
          { receiver: "$receiver", sender: "$sender" },
          { receiver: "$sender", sender: "$receiver" }
        ]
      },
      doc: { $first: "$$ROOT" }
    }
  },
  {
    $replaceRoot: { newRoot: "$doc" }
  },
  {
    $lookup: {
      from: "users",
      localField: "sender",
      foreignField: "_id",
      as: "sender"
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "receiver",
      foreignField: "_id",
      as: "receiver"
    }
  },
  {
    $unwind: {
      path: "$sender",
      preserveNullAndEmptyArrays: true
    }
  },
  {
    $unwind: {
      path: "$receiver",
      preserveNullAndEmptyArrays: true
    }
  },
  {
    $project: {
      sender: {
        $cond: {
          if: { $eq: ["$sender._id", userObjectId] },
          then: { _id: "$sender._id" },
          else: { _id: "$sender._id", userName: "$sender.userName", profileImage: "$sender.profileImage" ,name:"$sender.name",kycStatus:"$sender.kycStatus" }
        }
      },
      receiver: {
        $cond: {
          if: { $eq: ["$receiver._id", userObjectId] },
          then: { _id: "$receiver._id" },
          else: { _id: "$receiver._id", userName: "$receiver.userName", profileImage: "$receiver.profileImage", name:"$receiver.name",kycStatus:"$receiver.kycStatus" }
        }
      },
      replyTime: 1,
      sendTime: 1,
      unread: 1
    }
  }
]);
  let i=0,j=0,k=[0,0,0,0];
  // const totalMessages = messages.map(async message=> {
  // // console.log("sender", message.sender._id, "reciever", message.receiver._id)
  // await getResponseRate2( message.sender._id, message.receiver._id).then(res=> {
  //   j=res+j;
  // });
  // return j;

  // })
  // await Promise.all(totalMessages);
  // const totalReply = messages.map(async message=> {
  //   // console.log("sender", message.sender._id, "reciever", message.receiver._id)
  //   await getResponseRate3( message.sender._id, message.receiver._id).then(res=> {
  //     i=res+i;
  //   });
  //   return i;
  
  //   })
  //   await Promise.all(totalReply);
    const totalSend = messages.map(async message=> {
      // console.log("sender", message.sender._id, "reciever", message.receiver._id)
      await getResponseRate4( message.sender._id, message.receiver._id).then(res=> {
        // k=res+k;
        for(l=0;l<res.length;l++){
          k[l]=res[l]+k[l];
        }
      });
      return k;
    
      })
      await Promise.all(totalSend);
  // getResponseRate2(messages);
  // console.log("j Value",j)
  // console.log("i Value",i)
  // console.log("k Value",k)

  let m=k;
      // console.log(m[0])
    res.status(200).json(m);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const { userID } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userID)) {
      return res.status(400).json({ status: "invalid", message: "Invalid user ID" });
    }

    const userObjectId = new mongoose.Types.ObjectId(userID);

    const messages = await Message.aggregate([
  {
    $match: {
      $or: [{ sender: userObjectId }, { receiver: userObjectId }]
    }
  },
  {
    $addFields: {
      effectiveTime: {
        $cond: {
          if: { $ifNull: ["$replyTime", false] },
          then: "$replyTime",
          else: "$sendTime"
        }
      }
    }
  },
  {
    $sort: { effectiveTime: -1 }
  },
  {
    $group: {
      _id: {
        $cond: [
          { $eq: ["$sender", userObjectId] },
          { receiver: "$receiver", sender: "$sender" },
          { receiver: "$sender", sender: "$receiver" }
        ]
      },
      doc: { $first: "$$ROOT" }
    }
  },
  {
    $replaceRoot: { newRoot: "$doc" }
  },
  {
    $lookup: {
      from: "users",
      localField: "sender",
      foreignField: "_id",
      as: "sender"
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "receiver",
      foreignField: "_id",
      as: "receiver"
    }
  },
  {
    $unwind: {
      path: "$sender",
      preserveNullAndEmptyArrays: true
    }
  },
  {
    $unwind: {
      path: "$receiver",
      preserveNullAndEmptyArrays: true
    }
  },
  {
    $project: {
      sender: {
        $cond: {
          if: { $eq: ["$sender._id", userObjectId] },
          then: { _id: "$sender._id" },
          else: { _id: "$sender._id", userName: "$sender.userName", profileImage: "$sender.profileImage" ,name:"$sender.name",kycStatus:"$sender.kycStatus",responseRate:"$sender.responseRate",showResponseRate:"$sender.showResponseRate" }
        }
      },
      receiver: {
        $cond: {
          if: { $eq: ["$receiver._id", userObjectId] },
          then: { _id: "$receiver._id" },
          else: { _id: "$receiver._id", userName: "$receiver.userName", profileImage: "$receiver.profileImage", name:"$receiver.name",kycStatus:"$receiver.kycStatus",responseRate:"$receiver.responseRate",showResponseRate:"$receiver.showResponseRate" }
        }
      },
      replyTime: 1,
      sendTime: 1,
      unread: 1
    }
  }
]);

    res.status(200).json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

exports.hasUnread = async (req, res) => {
  try {
    const { userID } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userID)) {
      throw new Error("Invalid user ID");
    }

    const userObjectId = new mongoose.Types.ObjectId(userID);

    const messageExists = await Message.exists({
      $or: [
        {
          replyTime: { $exists: false },
          receiver: userID,
          unread: true
        },
        {
          replyTime: { $exists: true },
          sender: userID,
          unread: true
        }
      ]
    });

    if (messageExists) {
      res.status(200).json(true);
    } else {
      res.status(200).json(false);
    }
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).send('Error fetching messages');
  }
};

exports.getRecievedChat = async (req, res) => {
    try {
        const { id: userID } = req.params;

        const messages = await Message.find({ receiver: userID }, 'sender receiver content id coins sendTime adminApproval payout platformFee payoutStatus').populate('sender', 'userName');

        res.status(200).json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).send('Error fetching messages');
    }
};

exports.getReceiversAdmin = async (req, res) => {
  try {
    // Find all messages and select their receiver, sendTime, and adminApproval
    const messages = await Message.find().select('receiver sendTime adminApproval');

    if (!messages || messages.length === 0) {
      return res.status(404).send({ error: 'Receivers not found' });
    }

    // Extract unique receiver IDs
    const receiverIds = [...new Set(messages.map(msg => msg.receiver))];

    // Find users based on receiver IDs
    const receivers = await User.find({ 
      _id: { $in: receiverIds } 
    }).select('userName');

    if (!receivers || receivers.length === 0) {
      return res.status(404).send({ error: 'Receivers not found' });
    }

    // Create a map to store timestamps for each receiver
    const timestampsMap = receiverIds.reduce((acc, receiverId) => {
      acc[receiverId] = messages
        .filter(msg => msg.receiver.toString() === receiverId.toString())
        .map(msg => ({
          sendTime: msg.sendTime,
          adminApproval: msg.adminApproval
        }));
      return acc;
    }, {});

    // Map receivers and add Timestamps
    const receiversWithTimestamps = receivers.map(receiver => {
      return {
        ...receiver.toObject(),
        Timestamps: timestampsMap[receiver._id.toString()] || [],
      };
    });

    return res.status(200).send({ receivers: receiversWithTimestamps });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.updateChatStatusAdmin = async (req, res) => {
  try {
    const { chatIds, status, fromDate, toDate, amount } = req.body;

    if (!chatIds || !Array.isArray(chatIds) || chatIds.length === 0) {
      return res.status(400).json({ status: "invalid", message: "Invalid chatIds" });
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
    const result = await Message.updateMany(
      { id: { $in: chatIds } },
      { $set: { adminApproval: status } }
    );

    if (result.nModified === 0) {
      return res.status(404).json({ status: "already updated", message: "No chats found to update" });
    }

    // Fetch one of the messages to get the receiver's userId
    const message = await Message.findOne({ id: { $in: chatIds } });

    if (!message) {
      return res.status(404).json({ status: "not found", message: "Message not found" });
    }

    const userId = message.receiver;

    const notification = new Notification({
      userId,
      message: `Payout for your personal chats from ${formatDate(fromDate)} to ${formatDate(toDate)}, amount of Rs. ${amount}/- has been ${status}`,
      title: `Personal Chats Payout`,
      type: `settlement`
    });

    await notification.save();

    res.status(200).json({ status: "ok", message: "Chats updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};