const User = require("../models/User");
const Notification = require("../models/Notification");
const CryptoJS = require('crypto-js');
const axios = require('axios');
const { ReclaimProofRequest } = require('@reclaimprotocol/js-sdk');
const { encrypt, decrypt, decryptEmail, decryptPhone } = require('../utils/cryptoUtils');

const providerMap = new Map([
  ['Instagram', 'PROVIDER_ID_INSTAGRAM'],
  ['YouTube', '199896d3-e485-4edf-862d-77268f8b6a39'],
  ['X', 'PROVIDER_ID_TWITTER']
]);

// const getInstagramFollowers = async (username) => {
//   try {
//     const post = await axios({
//       method: 'get',
//       url: `https://www.instagram.com/${username}/`
//     })

//     if(post.data.indexOf(("meta property=\"og:description\" content=\"")) != -1){
//       console.log("followers:", post.data.split("meta property=\"og:description\" content=\"")[1].split("Followers")[0])
//     }
//   } catch (err) {
//     console.log(err)
//   }
// }

const saveSocial = async (req, res) => {
  const { userID: userId, social, link } = req.body;

  try {
    const newSocial = {
      social,
      link,
      status: 'pending'
    };

    // Check if the social already exists
    const user = await User.findOne({ _id: userId, 'socials.social': social, 'socials.link': link });
    if (user) {
      return res.status(201).json({ status: 'duplicate', message: 'Social link already exists' });
    }

    // If it does not exist, update the user
    await User.updateOne(
      { _id: userId },
      { $push: { socials: newSocial } }
    );

    const notification = new Notification({
      userId,
      message: `Your social handle "${social}" is under review`,
      title: `Social Handle Created`,
      type: `social`
    });
    await notification.save();

    res.status(201).json({ status: 'ok', message: 'Socials updated successfully', newSocial });
  } catch (error) {
    console.error('Error saving settings:', error);
    res.status(201).json({ status: 'failed', message: 'Server error', error });
  }
};

const getSocials = async (req, res) => {
  const {  userID: userId } = req.body;

  try {
    const user = await User.findOne({ _id: userId });

    if (!user) {
      return res.status(201).json({ status: 'not found', message: 'User not found' });
    }

    res.status(201).json({ status: 'ok', socials: user.socials });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Server error', error });
  }
};

const deleteSocial = async (req, res) => {
  const { userID: userId, social, link } = req.body;

  try {
    await User.updateOne(
      { _id: userId },
      { $pull: { socials: { social, link } } }
    );

    const notification = new Notification({
      userId,
      message: `Your social handle "${social}" has been deleted`,
      title: `Social Handle Deleted`,
      type: `social`
    });
    await notification.save();

    res.status(200).json({ status: 'ok', message: 'Social link deleted successfully' });
  } catch (error) {
    console.error('Error deleting social link:', error);
    res.status(500).json({ status: 'failed', message: 'Server error', error });
  }
};

const getSocialsAdmin = async (req, res) => {
  try {
    const users = await User.find({
      $or: [
        { socials: { $exists: true, $ne: [] } }, // Check if socials exist and are not empty
      ]
    }).select('userName email phone socials');

    if (!users || users.length === 0) {
      return res.status(404).send({ error: 'Users not found' });
    }

    const socialDetails = [];

    users.forEach(user => {
      user.socials.forEach(social => {
        socialDetails.push({
          _id: social._id,
          userName: user.userName,
          email: decryptEmail(user.email),
          phone: decryptPhone(user.phone),
          social: social.social,
          link: social.link,
          status: social.status
        });
      });
    });

    return res.status(200).send({ socials: socialDetails });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

const verifySocial = async (req, res) => {
  const { socialId } = req.params;
  const RECLAIM_PLATFORMS = new Set(providerMap.keys());

  try {

    const user = await User.findOne({ 'socials._id': socialId });

    if (!user) {
      return res.status(404).json({ message: `${socialId} link not found for user.` });
    }

    const socialToUpdate = user.socials.find(social => social._id.toString() === socialId);
    if (!socialToUpdate) {
      return res.status(404).json({ message: `Social handle not found for the provided ID.` });
    }

    // // For Reclaim platforms: Instagram, YouTube, and X
    // if (RECLAIM_PLATFORMS.has(socialToUpdate.social)) {
    //   const requestUrl = await getVerificationReq(socialToUpdate._id, socialToUpdate.social, user._id); // Pass socialId to Reclaim
    //   return res.status(200).json({ requestUrl });
    // }

    // For other platforms, directly update the status without Reclaim
    await User.findOneAndUpdate(
      { 'socials._id': socialId },
      { $set: { 'socials.$.status': 'verified', 'socials.$.username': null, 'socials.$.followers': null } },
      { new: true }
    );

    const social = socialToUpdate.social;
    const notification = new Notification({
      userId: user._id,
      message: `Your social handle "${social}" has been verified`,
      title: `Social Handle Verified`,
      type: `social`
    });

    await notification.save();

    res.status(200).json({ status: 'ok', message: 'Social link verified successfully' });
  } catch (error) {
    console.error(`Error verifying ${socialId} link:`, error);
    res.status(500).json({ status: 'failed', message: 'Server error', error });
  }
};

// Reclaim Proof Request with socialId and platform
const getVerificationReq = async (socialId, platform, userId) => {
  const APP_ID = "0x09EEEda80B20Adb11593483dcea612E661e0dd75";
  const APP_SECRET = "0x08e6b258744048d24b0a4484a6a8a19a6127b3486a5d83fe3ef569caf28c214d";

  // Retrieve the provider ID for the platform from the map
  const PROVIDER_ID = providerMap.get(platform);

  if (!PROVIDER_ID) {
    throw new Error(`No provider ID found for the platform: ${platform}`);
  }

  const reclaimProofRequest = await ReclaimProofRequest.init(APP_ID, APP_SECRET, PROVIDER_ID);

  const requestUrl = await reclaimProofRequest.getRequestUrl();
  console.log('Request URL:', requestUrl); 

  const statusUrl = reclaimProofRequest.getStatusUrl();
  console.log('Status URL:', statusUrl);

  await reclaimProofRequest.startSession({
    onSuccess: async (proofs) => {
      console.log('Verification success');
      try {
        const parsedData = JSON.parse(proofs.claimData.context);
        const username = parsedData.extractedParameters.username;
        const followers = parsedData.extractedParameters.follower_count;

        console.log("Username:", username);
        console.log("Followers count:", followers);

        // Call social verification logic
        await verifySocialWithReclaim(socialId, username, followers, platform, userId);
      } catch (error) {
        console.error('Invalid JSON string', error);
      }
    },
    onFailure: (error) => {
      console.error('Verification failed', error);
    }
  });

  return requestUrl;
};

// Update social data with Reclaim info (username, followers)
const verifySocialWithReclaim = async (socialId, username, followers, platform, userId) => {
  const extractFollowersCount = (followersString) => {
    const match = followersString.match(/\d+/); // Extract numeric part from the string
    return match ? parseInt(match[0], 10) : 0;  // Convert to integer or return 0 if no match
  };

  try {
    const updateData = {
      'socials.$.status': 'verified',
      'socials.$.username': username,
      'socials.$.followers': extractFollowersCount(followers),
    };

    await User.findOneAndUpdate(
      { 'socials._id': socialId },
      { $set: updateData },
      { new: true }
    );

    const notification = new Notification({
      userId: userId,
      message: `Your social handle "${platform}" has been verified`,
      title: `Social Handle Verified`,
      type: `social`
    });

    await notification.save();


    console.log(`Social verification for ${platform} completed.`);
  } catch (error) {
    console.error('Error updating social after Reclaim:', error);
  }
};

const rejectSocial = async (req, res) => {
  const { socialId } = req.params;

  try {
    const user = await User.findOneAndUpdate(
      { 'socials._id': socialId },
      { $set: { 'socials.$.status': 'rejected' } },
      { new: true } // Return the updated document
    );

    if (user) {
      const userId = user._id;

      const socialObject = user.socials.find(social => social._id.toString() === socialId);
      const social = socialObject ? socialObject.social : 'your social';

      const notification = new Notification({
        userId,
        message: `Your social handle "${social}" has been rejected. For further complaints raise a ticket.`,
        title: `Social Handle Rejected`,
        type: `social`
      });
      await notification.save();

      res.status(200).json({ status: 'ok', message: 'Social link rejected successfully' });
    }
  } catch (error) {
    console.error('Error rejecting social link:', error);
    res.status(500).json({ status: 'failed', message: 'Server error', error });
  }
};

module.exports = {
  saveSocial,
  getSocials,
  deleteSocial,
  getSocialsAdmin,
  verifySocial,
  rejectSocial,
  getVerificationReq
};