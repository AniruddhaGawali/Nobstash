const { v4: uuidv4 } = require("uuid");
const Referral = require("../models/Referral");
const Auction = require("../models/Auction");
const Notification = require("../models/Notification");
const User = require("../models/User");
exports.generateReferralLink = async (req, res) => {
  try {
    const productId = req.params.id;
    const { userID } = req.body;
    const referralCode = uuidv4().substring(0, 10);
    const baseUrl = req.protocol + '://' + req.get('host');
    const referralLink = `https://www.nobstash.com/#/home-bidding/${productId}?ref=${userID}-${referralCode}`;
    console.log(referralLink)
    const existingReferral = await Referral.findOne({
      userId: userID,
      productId: productId,
    });
    if (existingReferral) {
      return res.status(400).json("Affiliation already exist");
    }
    const auction = await Auction.findById(productId);
    const user = await User.findById(userID);
    if (auction.EndDate < new Date()) {
      return res.status(400).json("Auction has Ended");
    }
    const newReferral = new Referral({
      userId: userID,
      productId,
      referralCode,
      commision: auction.commision,
      auctionId: auction.AuctionId,
      referralLink: referralLink,
    });
    await newReferral.save();
    const notification = new Notification({
      userId: auction.HostId,
      type: "affiliation",
      title: "Affiliation created",
      message: `User with uername:${user.userName} created affiliation of auction with auction Id : ${auction.AuctionId}.`,
    });
    await notification.save();
    const notification1 = new Notification({
      userId: userID,
      type: "affiliation",
      title: "Affiliation created",
      message: `You had created affiliation of auction with auction Id : ${auction.AuctionId}.`,
    });
    await notification1.save();
    res.status(200).json(referralLink);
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
exports.getAllReferralOfUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { userID } = req.body;
    const referrals = await Referral.find({ userId: id })
      .sort({ createdAt: -1 })
      .populate("productId");
    res.status(200).json(referrals);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getParticularReferralInfo = async (req, res) => {
  try {
    const id = req.params.id;
    const referral = await Referral.findById(id).populate("productId");
    res.status(200).json(referral);
  } catch (error) {
    console.log(error);
    res.status(500).jsno(error);
  }
};
exports.views = async (req, res) => {
  try {
    const refCode = req.params.id;
    const { userID } = req.body;
    const referral = await Referral.findOne({ referralCode: refCode });
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    referral.visits.push({
      userId: userID,
      viewedAt: new Date(),
    });
    await referral.save();
    res.status(200).json("visits updated succesfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.endAffiliation = async (req, res) => {
  try {
    const id = req.params.id;
    const referral = await Referral.findById(id);

    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    referral.Status = "Disabled";
    await referral.save();
    const notification = new Notification({
      userId: referral.userId,
      type: "affiliation",
      title: "Affiliation Ended",
      message: `You had ended affiliation with affiliation Id : ${referral.AffiliationID}.`,
    });
    await notification.save();
    res.status(200).json("Affiliation Ended successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.bidReferral = async (req, res) => {
  try {
    const refCode = req.params.id;
    const {  bid } = req.body;
    const referral = await Referral.findOne({ referralCode: refCode });
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    
    referral.Bids.push(bid);
    await referral.save();

    res.status(200).json("Referral bid updated successfully");
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getSuccesfullreferralBids = async (req, res) => {
  try {
    const id = req.params.id;
    const referral = await Referral.findById(id).populate({
      path: "Bids",
      match: { AllotedQuantity: { $gt: 0 } }, // Filtering Bids with allotedQuantity > 0
    });
    if (!referral) {
      return res.status(404).json({ message: "Referral not found" });
    }
    res.status(200).json(referral.Bids);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.referralValidation = async (req, res) => {
  try {
    const refCode = req.params.id;
    const referral = await Referral.findOne({ referralCode: refCode });
    if (!referral) {
      return res.status(404).json("Referral not found");
    }
    res.status(200).json("Referral found");
  } catch (error) {
    res.status(500).json(error);
  }
};
