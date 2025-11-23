const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Consultant = require("../models/Consultant");
const dotenv = require("dotenv");
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).send({ error: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findOne({ _id: decoded.id });
    const consultant = await Consultant.findOne({ userId: decoded.id });

    if (!user) {
      return res.status(404).send("User not found");
    }
    if (!user.isVerified) {
      return res.status(401).send("User not verified");
    }

    if (user.isBlocked === true) {
      return res.status(401).send("User is blocked");
    }

    if (user.isBlocked != false) {
      date = new Date(user.isBlocked);
      if (date.getTime() > new Date().getTime()) {
        return res
          .status(401)
          .send(
            "User is blocked for" + new Date.now() - date.getTime() + "seconds",
          );
      } else {
        await User.updateOne({ _id: decoded.id }, { isBlocked: false });
      }
    }

    if (!consultant || consultant.status !== "approved") {
      return res.status(401).send("User not consultant");
    }

    req.body.userID = decoded.id;
    req.body.consultantID = consultant._id;

    next();
  } catch (error) {
    // console.log(error, token);
    res.status(401).send("Invalid token");
  }
};
