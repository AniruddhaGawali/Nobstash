const Bidder = require("../models/Bidder");
const Auction = require("../models/Auction");
const { encrypt, decrypt } = require('../utils/cryptoUtils');
const Notification = require("../models/Notification");
exports.getBiddersSecureData = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const regist = await Bidder.find({ auctionID: auctionid })
    
    // console.log(regist)

    regist.map(bidder=>(
      bidder.Email=decrypt(bidder.Email),
      bidder.MobileNo=decrypt(bidder.MobileNo),
      bidder.Address=decrypt(bidder.Address),
      bidder.Pincode=decrypt(bidder.Pincode),
      bidder.State=decrypt(bidder.State),
      bidder.userName=decrypt(bidder.userName)
    ));
    res.status(200).json(regist);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getAllBiddersofAuctionSecure = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bidders = await Bidder.find({ auctionID: auctionId });
    Bidders.map(bidder=> {
      if (bidder.BidderId==="username"){
        bidder.userName=decrypt(bidder.userName)
      }
    });
    // console.log("bidderModel getAllBiddersofAuction");
    res.status(200).json(Bidders);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getBiddersofAuction = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bidders = await Bidder.find(
      { auctionID: auctionId },
      { AllotedQuantity: { $gte: 1 } }
    );
    res.status(200).json(Bidders);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getAllBiddersofAuction = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bidders = await Bidder.find({ auctionID: auctionId });
    // console.log("bidderModel getAllBiddersofAuction");
    res.status(200).json(Bidders);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getAllBiddersofAuctionHost = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bidders = await Bidder.find({ auctionID: auctionId });
    Bidders.map(bidder=>(
      bidder.Email=decrypt(bidder.Email),
      bidder.MobileNo=decrypt(bidder.MobileNo),
      bidder.Address=decrypt(bidder.Address),
      bidder.Pincode=decrypt(bidder.Pincode),
      bidder.State=decrypt(bidder.State),
      bidder.userName=decrypt(bidder.userName)
    ));
    res.status(200).json(Bidders);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getUsernameornot = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const uid = req.params.uid;
    const bidder = await Bidder.findOne({
      userID: uid,
      auctionID: auctionid,
    });
    
      bidder.Email=decrypt(bidder.Email);
      bidder.MobileNo=decrypt(bidder.MobileNo);
      bidder.Address=decrypt(bidder.Address);
      bidder.Pincode=decrypt(bidder.Pincode);
      bidder.State=decrypt(bidder.State);
      bidder.userName=decrypt(bidder.userName);

    // console.log(bidder)
    res.status(200).json(bidder);
  } catch (error) {
    // console.log(error)
    res.status(500).json(error);
  }
};
exports.getRegistrationInfo = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const regist = await Bidder.find({ auctionID: auctionid }).populate(
      "userID"
    );
    res.status(200).json(regist);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getExistingBidder = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const { userID } = req.body;
    const bidder = await Bidder.find({ auctionID: auctionId, userID: userID });
    res.status(200).json(bidder);
  } catch (error) {
    return res.status(500).jsno(error);
  }
};

// Controllers for admin for settlements
exports.getAuctions = async (req, res) => {
  try {
    const auctions = await Auction.find({
      Users: { $ne: [] },
      Status: "Closed",
    });
    res.status(200).json(auctions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};
exports.updatedRegistrationPayouttoInitiated = async (req, res) => {
  try {
    const id = req.params.id;
    const auction = await Auction.findByIdAndUpdate(id, {
      RegistrationPayoutStatus: "Initiated",
    });
    const notification = new Notification({
      userId: auction.HostId,
      type: "AdminBr",
      title: "Auction Registration Payout",
      message: `Initiated payout for bid registration of auction : ${auction.AuctionId}.`,
    });
    await notification.save();
    res.status(200).json("Updated succesfully");
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.updatedRegistrationPayouttoSuccessful = async (req, res) => {
  try {
    const id = req.params.id;
    const auction = await Auction.findByIdAndUpdate(id, {
      RegistrationPayoutStatus: "Successful",
    });
    const notification = new Notification({
      userId: auction.HostId,
      type: "AdminBr",
      title: "Auction Registration Payout",
      message: `Completed payout for bid registration of auction : ${auction.AuctionId}.`,
    });
    await notification.save();
    res.status(200).json("Updated succesfully");
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.updateBidderEmdStatus = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ error: "Auction not found" });
    }
    // console.log(auction.commission);
    if (auction.emdPrivilege === "all") {
      // Update all bidders' bidderEmd to true and set emdPercent to auction commission
      await Bidder.updateMany(
        { auctionID: auctionId },
        { $set: { bidderEmd: true, emdPercent: auction.emdPercent } }
      );
      // console.log("All bidders' bidderEmd set to true with corresponding emdPercent");
      res.status(200).json({ message: "All bidders' bidderEmd set to true with corresponding emdPercent" });
    } else if (auction.emdPrivilege === "selected") {
      // Handle toggle for individual bidderEmd based on frontend input
      const { bidderId, bidderEmdStatus } = req.body;

      const emdPercent = bidderEmdStatus ? auction.emdPercent : 100;

      const bidder = await Bidder.findOneAndUpdate(
        { _id: bidderId, auctionID: auctionId },
        { $set: { bidderEmd: bidderEmdStatus, emdPercent: emdPercent } },
        { new: true }
      );

      if (!bidder) {
        return res.status(404).json({ error: "Bidder not found" });
      }

      res.status(200).json({
        message: `Bidder ${bidder.userName}'s bidderEmd set to ${bidderEmdStatus} with emdPercent set to ${emdPercent}`,
        bidder,
      });
    } else {
      res.status(400).json({ error: "Invalid emdPrivilege setting" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

