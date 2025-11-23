const express = require('express');
const router = express.Router();
const FollowController = require('../controllers/followController')
const auth = require('../middleware/authenticate');


router.post('/follow', auth, FollowController.followUser);

router.post('/unfollow', auth, FollowController.unfollowUser);

router.get('/followers/:userId', auth, FollowController.getFollowers);

router.get('/following/:userId', auth, FollowController.getFollowing);

router.get('/stats/:userId', auth, FollowController.getUserStats);

router.get('/isFollowing/:followerId/:followingId', auth, FollowController.isFollowing);

module.exports = router;
