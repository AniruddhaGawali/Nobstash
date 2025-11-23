const { generateUniqueAdId } = require('../utils/generateUniqueAdId');
const UserAd = require('../models/UserAd');
const Auction = require('../models/Auction');

exports.createUserAd = async (req, res) => {
  try {
    // Extract fields from the request body
    const { image, url, userId, userType } = req.body;

    // Generate a unique adId
    const adId = await generateUniqueAdId();

    // Create a new user ad object
    const newUserAd = new UserAd({
      adId,
      image,
      url: url || '',  // Set URL to null if not provided
      userId,
      userType,
    });

    // Save the new ad in the database
    await newUserAd.save();

    // Send success response
    res.status(201).json({
      success: true,
      message: "User ad created successfully",
      data: newUserAd,
    });
  } catch (error) {
    console.error("Error creating user ad:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getUserAds = async (req, res) => {
  try {
    const { userId } = req.body; // Extract userId from the request body

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    // Fetch ads based on the userId and sort them by the timestamp in descending order
    const userAds = await UserAd.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: userAds,
    });
  } catch (error) {
    console.error('Error fetching user ads:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};


exports.getAllUserAds = async (req, res) => {
  try {
    // Fetch all user ads and sort them by the timestamp in descending order
    const userAds = await UserAd.find().sort({ createdAt: -1 }).populate('userId', 'userName'); // Populate userId to get user details if needed
    res.status(200).json({
      success: true,
      data: userAds,
    });
  } catch (error) {
    console.error('Error fetching all user ads:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};


exports.updateUserAdStatus = async (req, res) => {
  try {
    const { adId, status } = req.body;

    // Check if the status is valid
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    // Find the UserAd by adId
    const userAd = await UserAd.findOne({ adId });

    if (!userAd) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }

    // Update the status
    userAd.status = status;
    await userAd.save();

    res.status(200).json({ success: true, message: "Status updated successfully", userAd });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.addUserAd = async (req, res) => {
  const { AuctionId, image, url, userId, userType, adId, amount } = req.body;

  try {
    // Find the auction by AuctionId
    const auction = await Auction.findOne({ AuctionId });

    if (!auction) {
      return res.status(200).json({
        success: false,
        message: 'Auction ID is invalid',
      });
    }

    // Extract the positions already occupied in the adminAd array
    const occupiedPositions = auction.adminAd.map(ad => ad.position);

    // Find an available position between 1 and 12
    let position;
    const possiblePositions = Array.from({ length: 12 }, (_, i) => i + 1);
    const availablePositions = possiblePositions.filter(pos => !occupiedPositions.includes(pos));

    if (availablePositions.length > 0) {
      position = availablePositions[Math.floor(Math.random() * availablePositions.length)];
    } else {
      return res.status(200).json({
        success: false,
        message: 'No available positions for user ad',
      });
    }

    // Create the new user ad object
    const newAd = {
      adId, // Use the provided adId
      image,
      url: url || '',
      position,
      userId,
      userType,
      clicks: 0,
      uniqueViews: [],
      unAuthorizedViews: [],
      views: [],
    };

    // Push the new ad into the adminAd array
    await Auction.findOneAndUpdate(
      { AuctionId },
      { $push: { adminAd: newAd } }
    );

    // Prepare the new post object
    const newPost = {
      auctionId: AuctionId,
      amount,
      clicks: 0,
      position: position,
      uniqueViews: [],
      unAuthorizedViews: [],
      views: [],
    };

    // Find the existing userAd and push the new post
   const updatedUserAd =  await UserAd.findOneAndUpdate(
      { userId, adId },
      { $push: { posts: newPost } },
      { new: true }
    );


    return res.status(200).json({
      success: true,
      message: 'User Ad added successfully and posts updated',
      userAd: updatedUserAd
    });
  } catch (error) {
    console.error("Error adding user ad:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


exports.getAdDetails = async (req, res) => {
  try {
    const { adID } = req.body;
    // console.log(req.body);
    // Find the UserAd by adId
    const userAd = await UserAd.find({
      adId: { $in: adID },
    });
    // console.log(userAd);
    if (!userAd) {
      return res.status(404).json({ success: false, message: "Ad not found" });
    }
    res.status(200).json({ success: true, message: "Status updated successfully", userAd });
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
