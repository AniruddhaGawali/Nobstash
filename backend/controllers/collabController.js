const Auction = require("../models/Auction");
const Collab = require("../models/Collab");
const User = require("../models/User");
const ObjectId = require("mongoose").Types.ObjectId;
const Notification = require("../models/Notification");
const crypto = require('crypto');
const Notify = require("../models/Notify");
const { generateUniqueAdId } = require('../utils/generateUniqueAdId');

exports.getCollabInfo = async (req, res) => {
  try {
    // console.log(req.body,req.params)
    const userID = req.body.userID;
    const productId = req.params.id;
    const product = await Auction.findOne({ AuctionId: productId, collabs: userID });
    // console.log(product)
    if (!product) {
      return res.status(400).json("Collab does not exist");
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getYourCollabs = async (req, res) => {
  try {
    //  console.log(req.body,req.params)
    const userID = req.body.userID;
    const existingCollab = await Collab.find({
      $or: [
        { UserId: userID },
      ],
    }).populate("AuctionId");
    //  console.log(existingCollab)
    if (!existingCollab) {
      return res.status(400).json("No Auction Collabs");
    }
    res.status(200).json(existingCollab);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getCollabsById = async (req, res) => {
  try {
    //  console.log(req.body,req.params)
    const userID = req.params.id;
    const existingCollab = await Collab.find({
      $or: [
        { UserId: userID },
      ],
    }).populate("AuctionId").sort({createdAt:-1});
    //  console.log(existingCollab)
    if (!existingCollab) {
      return res.status(400).json("No Auction Collabs");
    }
    res.status(200).json(existingCollab);
  } catch (error) {
    res.status(500).json(error);
  }
};

// New controller to add a particular user to collabRequests
exports.addCollabRequests = async (req, res) => {
  try {
    console.log(req.body)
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
        .json({ message: "Auction not found or user already collaborated" });
    }

    // Update the auction to add the user to allowedUsers
    await Auction.updateOne(
      { _id: auctionId },
      { $push: { allowedUsers: UserId } }
    );

    res.status(200).json({ message: "Collaboration Created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.collaborate = async (req, res) => {
    try {
      // console.log(req.body,req.params)
      const AuctionID = req.params.id;
      const CollabCommission = req.params.val;
      const HostID = req.params.host;
      const { userID } = req.body;
       console.log(req.body,AuctionID,CollabCommission)
      const existingCollab = await Collab.findOne({
        UserId: userID,
        AuctionId: AuctionID,
      });
      if (existingCollab) {
        return res.status(400).json("Collab already exist");
      }
      const auction = await Auction.findById(AuctionID);
      if (auction.EndDate < new Date()) {
        return res.status(400).json("Auction has Ended");
      }
      const newCollab = new Collab({
        UserId: userID,
        AuctionId: AuctionID,
        CollabCommission: CollabCommission,
        HostId: HostID,
      });
      await newCollab.save();
      await Auction.updateOne(
        { _id: AuctionID },
        { $inc: { metrics: 5000 } ,
          CollabStatus: "Successful",
        }
      );
      res.status(200).json(newCollab);
    } catch (error) {
      console.log(error);
      res.status(500).json(error);
    }
};
exports.getAllreferral = async (req, res) => {
    try {
      const { userID } = req.body;
      const referrals = await Referral.find({ userId: userID })
        .sort({ createdAt: -1 })
        .populate("productId");
      res.status(200).json(referrals);
    } catch (error) {
      console.log(error);
      res.status(500).json(error);
    }
};