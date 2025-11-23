const Auction = require("../models/Auction");
// const AuctionRoom = require("../models/AuctionRoom");
const Bid = require("../models/Bid");
const Balance = require("../models/Balance");
const Transaction = require("../models/Transaction");
const Bidder = require("../models/Bidder");
const validator = require("validator");
const crypto = require("crypto");
const { debit, credit } = require("./paymentController");
const { debit: wdebit } = require("./walletController");
const Notification = require("../models/Notification");
const CryptoJS = require("crypto-js");
const { encrypt, decrypt } = require('../utils/cryptoUtils');
const Charges = require("../models/Charges");
const { credit: Ecredit } = require("./earningController");
const { ObjectId } = require('mongodb');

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
exports.getBidsByAuctionId = async (req, res) => {
  try {
    const bids = await Bid.find({ auctionID: req.params.id }).sort({ time: 1 });

    // ----------------HASH VERIFICATION SECTION START-----------------------

    bids.filter((bid) => {
      const hash = createHash(
        bid.userID.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      return bid.hash === hash;
    });

    // ----------------HASH VERIFICATION SECTION END-----------------------

    res.status(200).send(bids);
  } catch (err) {
    res.status(500).send(err);
  }
};

function getRelevantBid(highestBids, auctionQty) {
  let totalQuantity = 0;
  for (let i = 0; i < highestBids.length; i++) {
    totalQuantity += highestBids[i].Quantity;
    if (totalQuantity >= auctionQty) {
      return highestBids[i];
    }
  }
  return highestBids[highestBids.length - 1];
}

function getRelevantquantity(highestBids, auctionQty) {
  let totalQuantity = 0;

  for (let i = 0; i < highestBids.length; i++) {
    totalQuantity += highestBids[i].Quantity;
    if (totalQuantity >= auctionQty) {
      return totalQuantity;
    }
  }
  return totalQuantity;
}
exports.placeBid = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const {
      amount,
      userID: userId,
      auctionQty,
      Quantity,
      genuserId,
    } = req.body;
    const auction = await Auction.findById(auctionId);
    const endTime = new Date(auction.EndTime);
    const remainingTime = endTime - new Date();
    const twohours = 1 * 60 * 60 * 1000; // Changed to 2 hours
    const currprice = auction.current_price;
    let bidIncrement=(auction?.bidIncrement ? auction?.bidIncrement: 0);
    if (new Date() > new Date(auction.EndDate)) {
      return res.status(403).json("Auction has ended");
    }
    if (new Date() < new Date(auction.StartDate)) {
      return res.status(403).json("Auction is yet to start");
    }
    if (amount % 100 != 0) {
      return res.status(403).json("Bid amount should be in multiple of 100");
    }
    if (auction.Quantity !== auctionQty) {
      return res.status(403).json("Wrong Data");
    }

    let highestBids;
    try {
      highestBids = await Bid.find({
        auctionID: auctionId,
        Status: { $ne: "canceled" },
      })
        .sort({ bidAmount: -1 })
        .limit(auctionQty);
      // console.log("highestBids"+highestBids);
      // ----------------HASH VERIFICATION SECTION START-----------------------

      highestBids.filter((bid) => {
        const hash = createHash(
          bid.userID.toString() +
          bid.bidAmount.toString() +
          bid.timestamp.toISOString()
        );
        return bid.hash === hash;
      });

      // ----------------HASH VERIFICATION SECTION END-----------------------
    } catch (error) {
      console.error(error);
      return res.status(500).json(error);
    }
    const relevantBid = getRelevantBid(highestBids, auctionQty);
    const relevantquantity = getRelevantquantity(highestBids, auctionQty);
    
    
    // const amount= amount;
    // console.log("relevantBid"+relevantBid);
    // console.log("relevantQuantity"+relevantquantity);
        // console.log(amount, typeof(amount))
    if (relevantquantity < auctionQty) {
      if(amount<auction.reserved_price){
        return res.status(401).json(`Bid price should be Rs.${auction.reserved_price}/-`);
      }
    }
    if (relevantquantity >= auctionQty) {
      if (amount < (Math.floor((relevantBid.bidAmount + (auction?.bidIncrement ? auction?.bidIncrement :  0 ))))) {
        // console.log(amount, typeof(amount))
        let valu=Math.floor(relevantBid.bidAmount + (auction?.bidIncrement ? auction?.bidIncrement :  0 ));
        return res.status(401).json(`Bid Price should be minimum Rs.${valu}/-`);
      }
    }
    if (relevantBid === undefined) {
      if (amount < auction.reserved_price) {
        return res.status(401).json(`Place bid for reserve price Rs.${auction.reserved_price}/-`);
      }
    }
    if (amount < auction.reserved_price) {
      return res.status(401).json(`Place bid for reserve price Rs.${auction.reserved_price}/-`);
    }
    // if (remainingTime < twohours && relevantBid != null) {
    //   let nextbidamount = relevantBid.bidAmount;
    //   if (relevantquantity >= auctionQty) {
    //     nextbidamount =
    //       relevantBid.bidAmount + ((relevantBid.bidAmount * 10) / 100)+(auction?.bidIncrement ? auction?.bidIncrement :  0 );
    //   }
    //   if (nextbidamount > amount) {
    //     return res.status(401).json("Bid Price isn't high enough nextbid");
    //   }
    // }
    
    if (
      !relevantBid ||
      relevantBid.bidAmount <= amount ||
      (relevantBid.bidAmount >= amount &&
        relevantquantity < auctionQty &&
        amount >= auction.reserved_price)
    ) {
      const existingBidder = await Bidder.findOne({
        auctionID: auctionId,
        userID: userId,
      });

      const {
        userName,
        State,
        Pincode,
        Address,
        Email,
        MobileNo,
        BidderId,
        BidderRegistrationId,
        bidderEmd,
        emdPercent,
        auctionType,
        regType,
      } = existingBidder || {};

      // Calculate bidAmount and collectedAmount based on bidderEmd
      const bidAmount = Quantity * amount;
      const collectedAmount = bidderEmd
        ? bidAmount * emdPercent * 0.01
        : bidAmount;

      const balance = await Balance.findOne({ userId: userId });
      if (!balance || balance.amount < collectedAmount) {
        return res.status(400).send("Not enough amount! Please Add funds");
      }

      // ----------------HASH VERIFICATION SECTION START-----------------------
      const hash = createHash(
        balance.userId.toString() +
        balance.amount.toString() +
        balance.updatedAt.toISOString()
      );

      if (balance.hash !== hash) {
        // Quarantine user or something...
        return res.status(405).send("Hash verification failed");
      }
      // ----------------HASH VERIFICATION SECTION END-----------------------

      const updatedAt = new Date();
      const nbid = new Bid({
        userID: userId,
        bidAmount: amount,
        collectedAmount: collectedAmount,
        auctionID: auctionId,
        userName: userName,
        timestamp: updatedAt,
        State,
        Pincode,
        Address,
        Email,
        MobileNo,
        Quantity,
        BidderId,
        BidderRegistrationId,
        bidderEmd,
        emdPercent,
        auctionType,
        regType: regType,
        OTP: encrypt(String(Math.floor(1000 + Math.random() * 9000))),
        hash: createHash(
          userId.toString() + amount.toString() + updatedAt.toISOString()
        ),
      });

      // ----------------DEBIT BALANCE AND ADD TRANSACTION SECTION START-----------------------
      const debitResult = await debit({
        body: {
          userID: userId,
          amount: collectedAmount,
          particulars: "Bid Placed",
          razorId: nbid._id.toString(),
        },
      });
      if (debitResult.status !== 200) {
        return res.status(debitResult.status).json(debitResult.message);
      }
      // ----------------DEBIT BALANCE AND ADD TRANSACTION SECTION END-----------------------


      const tnbid = await nbid.save();

      // Increase metrics by 1000 for every successful bid
      await Auction.updateOne(
        { _id: auctionId },
        { $inc: { metrics: 1000 } }
      );

      const tenMinutes = auction?.timeReset ? (auction?.timeReset * 60 * 1000): 10 * 60 * 1000;
      const currentTimeIST = new Date().getTime();
      if (remainingTime < tenMinutes) {
        const newEndTimeIST = new Date(currentTimeIST + tenMinutes); // New end time 10 minutes from now
        auction.EndTime = newEndTimeIST;
        auction.EndDate = newEndTimeIST;
        await auction.save();
      }
      
      // Updating the bids alloted quantity
      var Bids = await Bid.find({
        auctionID: auctionId,
        Status: { $ne: "canceled" },
      }).sort({
        bidAmount: -1,
        timestamps: 1,
      });

      let remainingQuantity = auctionQty;
      for (const bid of Bids) {
        const desiredQuantity = bid.Quantity;
        const allocation = Math.min(desiredQuantity, remainingQuantity);
        bid.AllotedQuantity = allocation;
        if (allocation > 0 && allocation === bid.Quantity) {
          if (bid.Status !== "successful") {
            bid.Status = "successful";
            try {
              const notification = new Notification({
                userId: bid.userID,
                type: "bid",
                auctionId: auctionId,
                title: "Bid placed",
                message: `You have placed a winning bid with Bid Id: ${bid.BidId}.`,
              });
              await notification.save();
            } catch (error) {
              console.log(error);
            }
          }
        } else if (allocation > 0 && allocation < bid.Quantity) {
          if (bid.Status !== "Partially successful") {
            bid.Status = "Partially successful";
            try {
              const notification = new Notification({
                userId: bid.userID,
                auctionId: auctionId,
                type: "bid",
                title: "Bid placed and Partially successful",
                message: `You have placed a partially winning bid with Bid Id: ${bid.BidId}.`,
              });
              await notification.save();
            } catch (error) {
              console.log(error);
            }
          }
        } else {
          if (bid.Status !== "unsuccessful") {
            bid.Status = "unsuccessful";
            try {
              const notification = new Notification({
                userId: bid.userID,
                type: "bid",
                auctionId: auctionId,
                title: "Bid lost",
                message: `You have lost the bid with Bid Id: ${bid.BidId}.`,
              });
              await notification.save();
            } catch (error) {
              console.log(error);
            }
          }
        }
        remainingQuantity = Math.max(0, remainingQuantity - allocation);
        try {
          await bid.save();
        } catch (error) {
          console.log("Error in updating bid allotedQuantity " + error);
        }
      }

      // ----------------BID REFUND AND ADD TRANSACTION SECTION START-----------------------


      highestBids = await Bid.find({
        auctionID: auctionId,
        Status: { $ne: "canceled" },
      })
        .sort({ bidAmount: -1 });
        // console.log("newHighestBids"+highestBids);
        const highestPrice = getRelevantBid(highestBids,auctionQty);
        // console.log(highestPrice.bidAmount)
        if(highestPrice.bidAmount){
          let a=highestPrice.bidAmount;
          if(a<1000){
            bidIncrement=100;
          }else if(a<5000 && a>=1000){
            bidIncrement=200;
          }else if(a<10000 && a>=5000){
            bidIncrement=500;
          }else if(a<20000 && a>=10000){
            bidIncrement=1000;
          }else if(a<100000 && a>=20000){
            bidIncrement=2000;
          }else if(a<200000 && a>=100000){
            bidIncrement=5000;
          }else if(a<500000 && a>=200000){
            bidIncrement=10000;
          }else if(a<2000000 && a>=500000){
            bidIncrement=20000;
          }else if(a<5000000 && a>=2000000){
            bidIncrement=50000;
          }else if(a<10000000 && a>=5000000){
            bidIncrement=100000;
          }else if(a<20000000 && a>=10000000){
            bidIncrement=200000;
          }else if(a<50000000 && a>=20000000){
            bidIncrement=500000;
          }else if(a<100000000 && a>=50000000){
            bidIncrement=1000000;
          }else if(a<200000000 && a>=100000000){
            bidIncrement=2000000;
          }else if(a<500000000 && a>=200000000){
            bidIncrement=5000000;
          }else if(a>=500000000){
            bidIncrement=10000000;
          }
        }
        // console.log(bidIncrement)
        await Auction.findByIdAndUpdate(auctionId, {
          current_price: Math.max(amount, currprice),
          bidIncrement: bidIncrement,
        });

      for (let i = 0; i < highestBids.length; i++) {
        // let totalQuantity = 0;

        for (let j = (highestBids[i].Refund)/(highestBids[i].bidAmount * highestBids[i].emdPercent * 0.01); j < (highestBids[i].Quantity - highestBids[i].AllotedQuantity); j++) {
          // totalQuantity += 1;

          // if (totalQuantity > auctionQty + Quantity) {
          //   break;
          // }
          // console.log("newHighestBidsrefund"+highestBids[i]);
          
          
            const refundAmount = highestBids[i].bidderEmd
              ? highestBids[i].bidAmount * highestBids[i].emdPercent * 0.01
              : highestBids[i].bidAmount;

            const maxRefundAllowed = highestBids[i].collectedAmount; // New refund cap is collectedAmount
            const currentRefund = highestBids[i].Refund || 0;

            if (currentRefund + refundAmount <= maxRefundAllowed) {
              const creditResult = await credit({
                body: {
                  userID: highestBids[i].userID,
                  amount: refundAmount,
                  particulars: "Bid Lost",
                  razorId: highestBids[i].BidId.toString(),
                },
              });

              if (creditResult.status !== 200) {
                return res
                  .status(creditResult.status)
                  .json(creditResult.message);
              }

              // Update the Refund field
              highestBids[i].Refund = currentRefund + refundAmount;

              await highestBids[i].save();
            }
          
        }
      }
      // ----------------BID REFUND AND ADD TRANSACTION SECTION END-----------------------

      

      // Emit event to update top bidders and current price
      req.io.emit("bidUpdate", {
        auctionId: auctionId,
        topBidders: await Bid.find({ auctionID: auctionId })
          .sort({
            bidAmount: -1,
          })
          .populate("userID"),
        currentPrice: Math.max(amount, currprice),
        auctionendDate: auction.EndDate,
        bidIncrement: bidIncrement,
      });

      return res.status(200).json(tnbid);
    } else {
      // console.log("check");
      return res.status(401).json("Bid amount isn't high enough");
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json(err);
  }
};
exports.registerBid = async (req, res) => {
  try {
    const aid = req.params.id;
    const {
      uid,
      username,
      state,
      pincode,
      address,
      mobilenumber,
      email,
      bidderid,
      nobFees,
      anonymousFees,
      bidderEmd,
      emdPercent,
      auctionType,
      regType,
    } = req.body.data;
    // Validate pincode (assuming it should be a 6-digit number)
    const auction = await Auction.findById(aid);
    if (new Date() > new Date(auction.EndDate)) {
      return res.status(403).json("Auction has ended");
    }
    const isalreadyExist = await Bidder.find({ auctionID: aid, userID: uid });
    if (isalreadyExist.length != 0) {
      return res.status(400).json("Already Registered to this auction");
    }
    if (
      !validator.isLength(pincode, { min: 6, max: 6 }) ||
      !validator.isNumeric(pincode)
    ) {
      return res.status(400).json({ error: "Invalid pincode" });
    }

    // Validate mobile number (assuming it should be a 10-digit number)
    if (
      !validator.isLength(mobilenumber, { min: 10, max: 10 }) ||
      !validator.isNumeric(mobilenumber)
    ) {
      return res.status(400).json({ error: "Invalid mobile number" });
    }

    // Validate email
    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Invalid email" });
    }

    const charge = await Charges.findOne({ type: "Nob_Coins" });
    let fee=0;
    if (bidderid === "username"){
      fee=nobFees;
    };
    if (bidderid === "random"){
      fee=anonymousFees;
    };

    const bidder = new Bidder({
      userID: uid,
      auctionID: aid,
      userName: encrypt(username),
      State: encrypt(state),
      Pincode: encrypt(pincode),
      Address: encrypt(address),
      Email: encrypt(email),
      MobileNo: encrypt(String(mobilenumber)),
      BidderId: bidderid,
      bidderEmd: bidderEmd,
      emdPercent: emdPercent,
      auctionType: auctionType,
      regType: regType,
      platformFee: charge?.charge,
      payout: fee*10-(fee*10*charge?.charge/100),
      payoutStatus: "completed",
    });
    if (bidderid === "username") {
      const debitResult = await wdebit({
        body: {
          userID: uid,
          amount: nobFees,
          razorId: "id",
          particulars: "Registering Auctions",
        },
      });
      if (debitResult.status !== 200) {
        return res.status(debitResult.status).json(debitResult.message);
      }
    }

    if (bidderid === "random") {
      const debitResult = await wdebit({
        body: {
          userID: uid,
          amount: anonymousFees,
          razorId: "id",
          particulars: "Registering Auctions",
        },
      });
      if (debitResult.status !== 200) {
        return res.status(debitResult.status).json(debitResult.message);
      }
    }
    await bidder.save();
    
    const cred = await Ecredit({
      body: {
        userID: auction?.HostId,
        amount: bidder.payout,
        particulars: "Auction Registration",
        razorId: bidder.BidderRegistrationId,
      },
    });
    if (cred.status !== 200) {
      return res.status(cred.status).json(cred.message);
    }


    if (!auction.Users.includes(uid)) {
      await auction.updateOne({ $push: { Users: uid } });
    } else {
      return res.status(403).json("User has already registered");
    }
    const notification = new Notification({
      userId: uid,
      auctionId: auction._id,
      type: "registration",
      title: "Registration Successful",
      message: `You are successfully registered to auction "${auction.Title}" with auction id: ${auction.AuctionId}.`,
    });
    await notification.save();
    const notification1 = new Notification({
      userId: auction.HostId,
      auctionId: auction._id,
      type: "registration",
      title: "Registered to Auction",
      message: `User with username : ${username} registered to auction "${auction.Title}" with auction id: ${auction.AuctionId}.`,
    });
    await notification1.save();

    // Increase metrics by 10 for every successful register
    await Auction.updateOne(
      { _id: aid },
      { $inc: { metrics: 10 } }
    );

    res.status(200).json("Registered Succesfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.getBidofuser = async (req, res) => {
  try {
    const userId = req.params.id;
    const bids = await Bid.find({ userID: userId })
      .sort({ createdAt: -1 })
      .populate("auctionID");
    for (const bid of bids) {
      const hash = createHash(
        bid.userID.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    res.status(200).json(bids);
  } catch (error) {
    res.status(500).json(err);
  }
};

exports.gettopBidders = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const bids = await Bid.find({ auctionID: auctionId })
      .sort({
        bidAmount: -1,
      });
    //  console.log("bidsModel gettopBidders");
    // Filter out bids with invalid hashes
    const verifiedBids = bids.filter((bid) => {
      const hash = createHash(
        bid.userID._id.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      return bid.hash === hash;
    });
    bids.map(bid=>{
      if(bid.BidderId==="username"){
        bid.userName=decrypt(bid.userName)
      }
    })
    // console.log(verifiedBids.length);
    res.status(200).json(verifiedBids);
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.getallocatedQuant = async (req, res) => {
  try {
    const { userID } = req.body;
    const auctionId = req.params.id;
    const bids = await Bid.find({
      userID: userID,
      auctionID: auctionId,
      Status: { $ne: "canceled" },
    });
    // console.log("bidModel getallocatedQuant");
    let quantity = 0;
    for (bid of bids) {
      quantity += bid.AllotedQuantity;
    }
    res.status(200).json(quantity);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getsuccessfullBidsofAuctionSecure = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bids = await Bid.find({
      auctionID: auctionId,
      AllotedQuantity: { $gt: 0 },
    })
      .sort({ createdAt: -1 })
    for (const bid of Bids) {
      const hash = createHash(
        bid.userID._id.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    Bids.map(bidder=>(
      bidder.Email=decrypt(bidder.Email),
      bidder.MobileNo=decrypt(bidder.MobileNo),
      bidder.Address=decrypt(bidder.Address),
      bidder.Pincode=decrypt(bidder.Pincode),
      bidder.State=decrypt(bidder.State),
      bidder.userName=decrypt(bidder.userName)
    ));
    res.status(200).json(Bids);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getsuccessfullBidsofAuction = async (req, res) => {
  try {
    const auctionId = req.params.id;
    const Bids = await Bid.find({
      auctionID: auctionId,
      AllotedQuantity: { $gt: 0 },
    })
      .sort({ createdAt: -1 })
      .populate("userID");
    for (const bid of Bids) {
      const hash = createHash(
        bid.userID._id.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    res.status(200).json(Bids);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getSuccesfullbidsofUserandAuction = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const { userID } = req.body;
    const bids = await Bid.find({
      userID: userID,
      auctionID: auctionid,
      AllotedQuantity: { $gt: 0 },
    }).sort({ createdAt: -1 });
    for (const bid of bids) {
      const hash = createHash(
        bid.userID.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    bids.map(bidder=>(
      bidder.Email=decrypt(bidder.Email),
      bidder.MobileNo=decrypt(bidder.MobileNo),
      bidder.Address=decrypt(bidder.Address),
      bidder.Pincode=decrypt(bidder.Pincode),
      bidder.State=decrypt(bidder.State),
      bidder.userName=decrypt(bidder.userName),
      bidder.OTP=decrypt(bidder.OTP)
    ));
    res.status(200).json(bids);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getAllbidsofUserandAuction = async (req, res) => {
  try {
    const auctionid = req.params.id;
    const { userID } = req.body;
    const bids = await Bid.find({
      userID: userID,
      auctionID: auctionid,
    }).sort({ createdAt: -1 });
    for (const bid of bids) {
      const hash = createHash(
        bid.userID.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    bids.map(bidder=>(
      bidder.Email=decrypt(bidder.Email),
      bidder.MobileNo=decrypt(bidder.MobileNo),
      bidder.Address=decrypt(bidder.Address),
      bidder.Pincode=decrypt(bidder.Pincode),
      bidder.State=decrypt(bidder.State),
      bidder.userName=decrypt(bidder.userName)
    ));
    res.status(200).json(bids);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.updateBid = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    const bid = await Bid.findById(id);
    const biddoc = await Bid.findByIdAndUpdate(id, { DeliveryStatus: status });
    res.status(200).json(biddoc);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getAuctionofBidder = async (req, res) => {
  try {
    const userId = req.params.id;

    const bidderRegistrations = await Bidder.find({ userID: userId })
      .sort({ createdAt: -1 })
      .populate("auctionID");

    const auctions = bidderRegistrations
      .map((registration) => registration.auctionID)
      .filter((auction) => auction !== null) // Ensure auctionID is not null
      .filter(
        (auction, index, self) =>
          self.findIndex((a) => a._id.toString() === auction._id.toString()) ===
          index
      );

    res.status(200).json(auctions);
  } catch (error) {
    console.error("Error in getAuctionofBidder:", error);
    res.status(500).json(error);
  }
};

exports.getBidsofauction = async (req, res) => {
  try {
    const id = req.params.id;
    const bids = await Bid.find({ auctionID: id });
    res.status(200).json(bids.length);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getBids = async (req, res) => {
  try {
    const bids = await Bid.find({ DeliveryStatus: "Delivered" }).populate(
      "auctionID"
    );
    for (const bid of bids) {
      const hash = createHash(
        bid.userID.toString() +
        bid.bidAmount.toString() +
        bid.timestamp.toISOString()
      );
      if (bid.hash !== hash) {
        return res
          .status(405)
          .send("Hash verification failed for bid ID: " + bid._id);
      }
    }
    res.status(200).json(bids);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getSingleBid = async (req, res) => {
  try {
    const id = req.params.id;
    const bid = await Bid.findById(id).populate("auctionID").populate("userID");
    res.status(200).json(bid);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.updateBidsPayoutStatustoInitiated = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedBid = await Bid.findByIdAndUpdate(
      id,
      { BidsPayoutStatus: "Initiated" },
      { new: true }
    );

    if (!updatedBid) {
      return res.status(404).json({ message: "Bid not found" });
    }
    const auction = await Auction.findById(updatedBid.auctionID);
    const notification = new Notification({
      userId: auction.HostId,
      type: "AdminAuction",
      title: "Bids Payout",
      message: `Initiated payout for bid:${updatedBid.BidId} of auction:${auction.AuctionId
        } for amount : Rs.${updatedBid.bidAmount * updatedBid.AllotedQuantity -
        (auction.commission *
          updatedBid.bidAmount *
          updatedBid.AllotedQuantity) /
        100
        }/-.`,
    });
    await notification.save();
    res.status(200).json({ message: "Updated successfully", bid: updatedBid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error });
  }
};
exports.updateBidsPayoutStatustoSuccessful = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedBid = await Bid.findByIdAndUpdate(
      id,
      { BidsPayoutStatus: "Successful" },
      { new: true }
    );

    if (!updatedBid) {
      return res.status(404).json({ message: "Bid not found" });
    }
    const auction = await Auction.findById(updatedBid.auctionID);
    const notification = new Notification({
      userId: auction.HostId,
      type: "AdminAuction",
      title: "Bids Payout",
      message: `Completed payout for bid:${updatedBid.BidId} of auction:${auction.AuctionId
        } for amount : Rs.${updatedBid.bidAmount * updatedBid.AllotedQuantity -
        (auction.commission *
          updatedBid.bidAmount *
          updatedBid.AllotedQuantity) /
        100
        }/-.`,
    });
    await notification.save();
    res.status(200).json({ message: "Updated successfully", bid: updatedBid });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error });
  }
};

exports.getAuctionsAdmin = async (req, res) => {
  try {
    const bids = await Bid.find({}, "auctionID Status timestamp").populate(
      "auctionID",
      "AuctionId"
    );

    if (!bids || bids.length === 0) {
      return res.status(404).send({ meessage: "Bids not found" });
    }

    const groupedBids = bids.reduce((acc, bid) => {
      const auctionId = bid?.auctionID?.AuctionId;
      if (!auctionId) return acc;

      if (!acc[auctionId]) {
        acc[auctionId] = { AuctionId: auctionId, Timestamps: [] };
      }

      acc[auctionId].Timestamps.push({
        timestamp: bid.timestamp,
        status: bid.Status,
      });

      return acc;
    }, {});

    const auctions = Object.values(groupedBids);

    return res.status(200).send(auctions);
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Internal server error" });
  }
};

exports.getBidsAdmin = async (req, res) => {
  try {
    const AuctionId = req.params.AuctionId;
    const auction = await Auction.findOne({ AuctionId }, "_id");
    const bids = await Bid.find(
      { auctionID: auction._id },
      "BidId Status timestamp"
    );

    if (!bids || bids.length === 0) {
      return res.status(404).send({ message: "Bids not found" });
    }

    return res.status(200).send(bids);
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getBidDetailsAdmin = async (req, res) => {
  try {
    const BidId = req.params.BidId;

    const bid = await Bid.findOne(
      { BidId },
      "-userID -hash -auctionID -OTP"
    );

    if (!bid) {
      return res.status(404).json({ message: "Bid not found" });
    }

    if (/[^\w.@-]/.test(bid.Email)) {
      bid.Email = decryptEmail(bid.Email);
    }

    // Check if MobileNo is encrypted and decrypt if necessary
    if (bid.MobileNo.length > 10) {
      bid.MobileNo = CryptoJS.AES.decrypt(bid.MobileNo, PHONE_SECRET).toString(
        CryptoJS.enc.Utf8
      );
    }

    res.status(200).send(bid);
  } catch (error) {
    console.error("Error fetching bid details:", error);
    res.status(500).json({ message: "Error fetching bid details" });
  }
};

exports.updateBidStatusAdmin = async (req, res) => {
  try {
    const { BidId, action } = req.params;

    const bid = await Bid.findOne(
      { BidId },
      "Quantity AllotedQuantity collectedAmount bidAmount Refund Status BidId userID BidsPayoutStatus auctionID bidderEmd emdPercent"
    );

    if (!bid) {
      return res.status(404).json({ message: "Bid not found" });
    }

    let notification;
    let updateFields = {};

    switch (action) {
      case "approve":
        updateFields.Status = "successful";

        notification = new Notification({
          userId: bid.userID,
          type: "bid",
          auctionId: bid.auctionID,
          title: "Bid Approved",
          message: `You bid: ${bid.BidId} has been approved.`,
        });

        break;
      case "cancel-refund":
        if (bid.BidsPayoutStatus !== "Pending") {
          res.status(400).json({ message: "Bid payout status isn't pending" });
        }

        const remainingBidAmount = bid.AllotedQuantity * bid.bidAmount;
        const collectedAmount = bid.bidderEmd
          ? remainingBidAmount * bid.emdPercent * 0.01
          : remainingBidAmount;

        if (
          remainingBidAmount + bid.Refund >
          bid.collectedAmount
        ) {
          res
            .status(400)
            .json({ message: "Refund value higher than allowed refund" });
        }

        updateFields.Status = "canceled";
        const creditResult = await credit({
          body: {
            userID: bid.userID,
            amount: remainingBidAmount,
            particulars: "Bid Revoked by NobStash",
            razorId: bid._id,
          },
        });

        if (creditResult.status !== 200) {
          return res.status(creditResult.status).json(creditResult.message);
        }

        notification = new Notification({
          userId: bid.userID,
          type: "bid",
          auctionId: bid.auctionID,
          title: "Bid Refunded",
          message: `You bid: ${bid.BidId
            } has been revoked by NobStash and initiated a refund of Rs.${remainingBidAmount
            }/-, that has been credited to your trading account balance.`,
        });
        updateFields.AllotedQuantity = 0;

        break;
      case "reject":
        updateFields.Status = "unsuccessful";

        notification = new Notification({
          userId: bid.userID,
          type: "bid",
          auctionId: bid.auctionID,
          title: "Bid Revoked",
          message: `You bid: ${bid.BidId} has been revoked by NobStash.`,
        });

        break;
      default:
        return res.status(400).json({ message: "Invalid action" });
    }

    const updatedBid = await Bid.findByIdAndUpdate(bid._id, updateFields, {
      new: false,
    });

    if (!updatedBid) {
      return res.status(404).json({ message: "Bid didn't update" });
    }
    const auctionid = updatedBid.auctionID;
    const auction = await Auction.findById(auctionid);
    var Bids = await Bid.find({
      auctionID: auctionid,
      Status: { $ne: "canceled" },
    }).sort({
      bidAmount: -1,
      timestamps: 1,
    });
    let remainingQuantity = auction.Quantity;
    for (const bid of Bids) {
      const desiredQuantity = bid.Quantity;
      const allocation = Math.min(desiredQuantity, remainingQuantity);
      bid.AllotedQuantity = allocation;
      if (allocation > 0 && allocation === bid.Quantity) {
        bid.Status = "successful";
      } else if (allocation > 0 && allocation < bid.Quantity) {
        bid.Status = "unsuccessful";
      } else {
        bid.Status = "Partially successful";
      }
      remainingQuantity = Math.max(0, remainingQuantity - allocation);
      try {
        await bid.save();
      } catch (error) {
        console.log("Error in updating bid allotedQuantity " + error);
      }
    }

    if (notification) {
      await notification.save();
    }

    res.json({ message: "Bid updated successfully", bid: updatedBid });
  } catch (error) {
    console.error("Error updating bid status:", error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.offlinePlaceBid = async (req, res) => {
  try {
    const { id } = req.params;
    let { quantity, bidAmount, auctionId } = req.body;
    const bidder = await Bidder.findOne({ BidderRegistrationId: id });
    bidAmount = Number(bidAmount);
    if (bidAmount == 0) {
      return res.status(400).json("Bid amount should be greater than 0");
    }
    if (id == null) {
      return res.status(400).json("select bidder");
    }
    const {
      userID,
      userName,
      State,
      Pincode,
      Address,
      Email,
      MobileNo,
      BidderId,
      BidderRegistrationId,
      bidderEmd,
      emdPercent,
      auctionType,
      regType,
    } = bidder;
    const updatedAt = new Date();
    const collectedAmount = bidderEmd
      ? bidAmount * emdPercent * 0.01
      : bidAmount;
    const nbid = new Bid({
      userID: userID,
      bidAmount: bidAmount,
      collectedAmount: collectedAmount,
      auctionID: auctionId,
      userName: userName,
      timestamp: updatedAt,
      State,
      Pincode,
      Address,
      Email,
      MobileNo,
      Quantity: quantity,
      BidderId,
      BidderRegistrationId,
      bidderEmd,
      emdPercent,
      auctionType,
      regType: regType,
      OTP: Math.floor(1000 + Math.random() * 9000),
      hash: createHash(
        userID.toString() + bidAmount.toString() + updatedAt.toISOString()
      ),
    });
    const newbid = await nbid.save();
    const bids = await Bid.find({ auctionID: auctionId }).sort({
      bidAmount: -1,
    });

    await Auction.findByIdAndUpdate(auctionId, {
      current_price: bids[0].bidAmount,
    });
    let remQuantity = quantity;
    for (bid of bids) {
      if (remQuantity > 0) {
        bid.Status = "successful";
      } else {
        bid.Status = "unsuccessful";
      }
      bid.AllotedQuantity = remQuantity;
      remQuantity -= quantity;
      remQuantity = Math.max(remQuantity, 0);
      try {
        await bid.save();
      } catch (error) {
        console.log("Error in updating bid allotedQuantity " + error);
      }
    }
    req.io.emit("offlinebidUpdate", {
      auctionId: auctionId,
      topBidders: await Bid.find({ auctionID: auctionId })
        .sort({
          bidAmount: -1,
        })
        .populate("userID"),
    });
    res.status(200).json(newbid);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.deleteOfflineBid = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, auctionId } = req.body;
    await Bid.findByIdAndDelete(id);
    const bids = await Bid.find({ auctionID: auctionId }).sort({
      bidAmount: -1,
    });
    await Auction.findByIdAndUpdate(auctionId, {
      current_price: bids[0].bidAmount,
    });
    let remQuantity = quantity;
    for (bid of bids) {
      if (remQuantity > 0) {
        bid.Status = "successful";
      } else {
        bid.Status = "unsuccessful";
      }
      bid.AllotedQuantity = remQuantity;
      remQuantity -= quantity;
      remQuantity = Math.max(remQuantity, 0);
      try {
        await bid.save();
      } catch (error) {
        console.log("Error in updating bid allotedQuantity " + error);
      }
    }
    req.io.emit("offlinebidUpdate", {
      auctionId: auctionId,
      topBidders: await Bid.find({ auctionID: auctionId })
        .sort({
          bidAmount: -1,
        })
        .populate("userID"),
    });
    res.status(200).json("Bid Deleted Successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.registerOfflineBidder = async (req, res) => {
  try {
    const { id } = req.params;
    const { uid, username, state, pincode, address, mobilenumber } =
      req.body.data;
    const auction = await Auction.findById(id);
    if (
      !validator.isLength(pincode, { min: 6, max: 6 }) ||
      !validator.isNumeric(pincode)
    ) {
      return res.status(400).json({ error: "Invalid pincode" });
    }

    // Validate mobile number (assuming it should be a 10-digit number)
    if (
      !validator.isLength(mobilenumber, { min: 10, max: 10 }) ||
      !validator.isNumeric(mobilenumber)
    ) {
      return res.status(400).json({ error: "Invalid mobile number" });
    }
    const bidder = new Bidder({
      userID: uid,
      auctionID: id,
      userName: username,
      State: state,
      Pincode: pincode,
      Address: address,
      BidderId: "username",
      Email: "NA",
      MobileNo: mobilenumber,
      bidderEmd: false,
      emdPercent: 100,
      auctionType: "offline",
      regType: "host",
    });
    const b = await bidder.save();
    await auction.updateOne({ $push: { Users: uid } });
    res.status(200).json("saved successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.cancelOfflineRegistration = async (req, res) => {
  try {
    const { auctionid } = req.body;
    // console.log(auctionid);
    const { id } = req.params;
    const bidder = await Bidder.findById(id);
    const auction = await Auction.findById(auctionid);
    // console.log(auction);
    const userid = bidder.userID;
    if (auction.Users.includes(userid) && bidder.regType === "self") {
      await auction.updateOne({ $pull: { Users: userid } });
    }
    await Bidder.findByIdAndDelete(id);
    res.status(200).json("Deleted succesfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
