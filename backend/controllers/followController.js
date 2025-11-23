const User = require('../models/User');
const Follow = require('../models/Follow');

// Follow a user
exports.followUser = async (req, res) => {
  const { followerId, followingId } = req.body;

  try {
    if (followerId === followingId) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const existingFollow = await Follow.findOne({ followerId, followingId });
    // console.log("followModel followUser");
    if (existingFollow) {
      return res.status(400).json({ message: 'You are already following this user.' });
    }

    const follow = new Follow({ followerId, followingId });
    await follow.save();

    await User.findByIdAndUpdate(followerId, { $inc: { following: 1 } });
    await User.findByIdAndUpdate(followingId, { $inc: { followers: 1 } });

    res.status(201).json({ message: 'Successfully followed the user.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Unfollow a user
exports.unfollowUser = async (req, res) => {
  const { followerId, followingId } = req.body;

  try {
    const existingFollow = await Follow.findOne({ followerId, followingId });

    if (!existingFollow) {
      return res.status(400).json({ message: 'You are not following this user.' });
    }
    // console.log("followModel unfollowUser");
    await Follow.deleteOne({ followerId, followingId });

    await User.findByIdAndUpdate(followerId, { $inc: { following: -1 } });
    await User.findByIdAndUpdate(followingId, { $inc: { followers: -1 } });

    res.status(200).json({ message: 'Successfully unfollowed the user.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Check if a user is following another user
exports.isFollowing = async (req, res) => {
  const { followerId, followingId } = req.params;

  try {
    const follow = await Follow.findOne({ followerId, followingId });
    // console.log("followModel isFollowing");
    if (follow) {
      res.status(200).json({ isFollowing: true });
    } else {
      res.status(200).json({ isFollowing: false });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get followers of a user
exports.getFollowers = async (req, res) => {
  const { userId } = req.params;

  try {
    const followers = await Follow.find({ followingId: userId }).populate('followerId', 'userName name');
    // console.log("followModel getFollowers");
    res.status(200).json(followers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get following users of a user
exports.getFollowing = async (req, res) => {
  const { userId } = req.params;

  try {
    const following = await Follow.find({ followerId: userId }).populate('followingId', 'userName name');
    // console.log("followModel getFollowing");
    res.status(200).json(following);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get user stats (followers and following count)
exports.getUserStats = async (req, res) => {
  const { userId } = req.params;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // console.log("followModel getUserStats");
    const { followers, following, responseRate } = user;
    res.status(200).json({ followers, following, responseRate });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};
