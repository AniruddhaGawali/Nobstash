const jwt = require("jsonwebtoken");
const User = require("../models/User");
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
    // console.log(token,decoded,user);

    if (!user) {
      return res.status(404).send("User not found");
    }
    if (!user.isVerified) {
      return res.status(401).send("User not verified");
    }

    if (user.isBlocked === true) {
      return res.status(401).send("User is blocked");
    }

    if (user.isBlocked !== false) {
      const blockedUntil = new Date(user.isBlocked);
      const timeLeft = blockedUntil.getTime() - new Date().getTime();

      if (timeLeft > 0) {
        const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        
        return res.status(401).send(
          `User is blocked for ${days} day(s), ${hours} hour(s), and ${minutes} minute(s)`
        );
      } else {
        await User.updateOne({ _id: decoded.id }, { isBlocked: false });
      }
    }

    req.body.userID = decoded.id;
    next();
  } catch (error) {
    console.log(error, token);
    res.status(401).send("Invalid token");
  }
};
