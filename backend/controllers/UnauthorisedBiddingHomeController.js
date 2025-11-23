const AdsBanner = require("../models/AdsBanner");
const Analytics = require("../models/Analytics");
const Auction = require("../models/Auction");
const Bid = require("../models/Bid");
const Bidder = require("../models/Bidder");
const User = require("../models/User");
const CryptoJS = require("crypto-js");
const crypto = require("crypto");
require("dotenv").config();

const PHONE_SECRET = process.env.PHONE_SECRET;
const EMAIL_SECRET = process.env.EMAIL_SECRET;

const IV = CryptoJS.enc.Hex.parse("00000000000000000000000000000000");

function decryptEmail(encryptedEmail) {
  const decrypted = CryptoJS.AES.decrypt(
    encryptedEmail,
    CryptoJS.enc.Utf8.parse(EMAIL_SECRET),
    {
      iv: IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );
  return decrypted.toString(CryptoJS.enc.Utf8);
}

const secretKey = process.env.BALANCE_HASH_KEY;
// const { getIO } = require("../utils/socket");
function createHash(data) {
  return crypto.createHmac("sha256", secretKey).update(data).digest("hex");
}
exports.getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id);
    // console.log(auction);
    res.status(200).send(auction);
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};
exports.getAnalytics = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const analytics = await Analytics.findOne({ auctionId });
    req.io.emit("analytics", {
      auctionId: auctionId,
      analytics: analytics,
    });
    res.status(200).json(analytics);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.gettopBidders = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const bids = await Bid.find({ auctionID: auctionId })
      .sort({
        bidAmount: -1,
      })
      .populate("userID");
    // console.log("hit");
    // Filter out bids with invalid hashes
    const verifiedBids = bids.filter((bid) => {
      const hash = createHash(
        bid.userID._id.toString() +
          bid.bidAmount.toString() +
          bid.timestamp.toISOString()
      );
      return bid.hash === hash;
    });
    res.status(200).json(verifiedBids);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.latestAdsBanner = async (req, res) => {
  try {
    const adsBanners = await AdsBanner.find().sort({ createdAt: -1 }).limit(2);
    res.status(200).json(adsBanners);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getAuctionOfUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const auctions = await Auction.find({
      HostId: userId,
      Status: { $in: ["Approved", "Hosted", "Live", "Closed"] },
    }).sort({ createdAt: -1 });
    res.status(200).json(auctions);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getUserData = async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select(
      "-password -__v -createdAt -updatedAt -otp -address -email -phone"
    );

    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    // user.email = decryptEmail(user.email);
    // user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
    //   CryptoJS.enc.Utf8
    // );

    return res.status(200).send({ user });
  } catch (error) {
    // console.error(error);
    res.status(500).send({ error: "Internal server error" });
  }
};
exports.getUserStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { followers, following } = user;
    res.status(200).json({ followers, following });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
exports.getAllBiddersofAuction = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bidders = await Bidder.find({ auctionID: auctionId });
    res.status(200).json(Bidders);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.updateAuctionMetrics = async (req, res) => {
  try {
    const { auctionId, metrics } = req.body;

    // Validate the input
    if (!auctionId || metrics === undefined) {
      return res
        .status(400)
        .json({ error: "auctionId and metrics are required" });
    }

    // Find the auction by its ID and update the metrics
    const updatedAuction = await Auction.findByIdAndUpdate(
      auctionId,
      { metrics },
      { new: true } // This option returns the updated document
    );

    if (!updatedAuction) {
      return res.status(404).json({ error: "Auction not found" });
    }

    res.status(200).json(updatedAuction);
  } catch (error) {
    // console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
exports.unauthorisedViews = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const analytics = await Analytics.findOne({ auctionId });
    if (!analytics) {
      return res.status(404).json({ message: "Analytics not found" });
    }
    analytics.unauthorisedViews.push({
      viewedAt: new Date(),
    });

    await analytics.save();
    res.status(200).json("viewed successfully");
  } catch (error) {
    res.status(500).json(error);
  }
};
