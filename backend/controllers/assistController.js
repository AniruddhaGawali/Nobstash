const User = require("../models/User");

exports.Addreferrals = async (req, res) => {
  try {
    const { userID } = req.body;
    const { id } = req.params;
    const cuser = await User.findById(userID);
    const rbUser = await User.findOne({ UserId: id });
    if (rbUser._id.toString() === userID) {
      return res.status(400).json("You can not refer yourself");
    }
    if (cuser.referredBy) {
      return res.status(400).json("Already referred");
    }
    cuser.referredBy = rbUser._id;
    await cuser.save();
    rbUser.referredTo.push(cuser._id);
    await rbUser.save();
    res.status(200).json("Referred Successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    const referredToIds = user.referredTo;
    const referredUsers = await User.find(
      { _id: { $in: referredToIds } },
      "userName"
    );
    const referredUserNames = referredUsers.map(
      (referredUser) => referredUser.userName
    );
    res.status(200).json(referredUserNames);
  } catch (error) {
    console.error(error);
    res.status(500).json(error);
  }
};

exports.getAssists = async (req, res) => {
  try {
    const { userID } = req.body;

    const userWithAssists = await User.findById(userID)
      .populate("assistsBy.auctionId")
      .exec();

    if (!userWithAssists) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(userWithAssists.assistsBy);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getrefAssists = async (req, res) => {
  try {
    const { userID } = req.body;

    const userWithAssists = await User.findById(userID)
      .populate("refassistsBy.auctionId")
      .populate("refassistsBy.assistId")
      .exec();

    if (!userWithAssists) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(userWithAssists.refassistsBy);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
