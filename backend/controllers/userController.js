const User = require('../models/User');
const CryptoJS = require('crypto-js');

const dotenv = require('dotenv');
dotenv.config();
dotenv.config({ path: '.env.local' });

const PHONE_SECRET = process.env.PHONE_SECRET; // change this to your phone secret and  keep it in .env file
const EMAIL_SECRET = process.env.EMAIL_SECRET; // change this to your email secret and  keep it in .env file

const IV = CryptoJS.enc.Hex.parse('00000000000000000000000000000000'); // A fixed IV (not secure, but necessary for consistent output)

// Function to encrypt email
function encryptEmail(email) {
  const encrypted = CryptoJS.AES.encrypt(
    email,
    CryptoJS.enc.Utf8.parse(EMAIL_SECRET),
    {
      iv: IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );
  return encrypted.toString();
}

// Function to decrypt email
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

exports.updateUserData = async (req, res) => {
  try {
    const id = req.body.userID;
    const { name, address, pincode, bio, profileImage, socials } = req.body;

    let user = await User.findByIdAndUpdate(
      id,
      {
        name,
        address,
        pincode,
        bio,
        profileImage,
        socials,
      },
      { new: true }
    ).select('-password -__v -createdAt -updatedAt -isVerified -otp');

    if (user) {
      user.email = decryptEmail(user.email);
      user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
        CryptoJS.enc.Utf8
      );
    }

    return res.status(200).send({ message: 'User updated successfully', user });
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.searchUser = async (req, res) => {
  try {
    const { q } = req.query;
    const user = await User.findOne({
      $or: [
        { userName: { $regex: q, $options: 'i' } },
        { email: { $regex: encryptEmail(q), $options: 'i' } },
      ],
    }).select('-password -__v -createdAt -updatedAt -isVerified -otp');

    console.log(user);

    user.email = decryptEmail(user.email);
    user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
      CryptoJS.enc.Utf8
    );

    if (user) {
      return res.status(200).send({ message: 'User found', user });
    } else {
      return res.status(404).send({ message: 'User not found' });
    }
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

// Get user data controller
exports.getUserData = async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select(
      'name userName _id UserId following followers isVerified bio profileImage'
    );
    // console.log("userModel");

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    // user.email = decryptEmail(user.email);
    // user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
    //   CryptoJS.enc.Utf8
    // );

    return res.status(200).send({ user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.getUserSecureData = async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select(
      '-password -__v -createdAt -updatedAt -otp -amount -email -phone'
    );

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    user.email = decryptEmail(user.email);
    user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
      CryptoJS.enc.Utf8
    );

    return res.status(200).send({ user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.updateResponseRate = async (req, res) => {
  //  console.log(req.body)
  const { responseRate, userId } = req.body;
  try {
    await User.findByIdAndUpdate(userId, { responseRate: responseRate });
    res.status(201).json({ message: 'Successfully updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

// Get all users data controller
exports.getAllUserData = async (req, res) => {
  try {
    const users = await User.find();

    if (!users) {
      return res.status(404).send({ error: 'User not found' });
    }

    return res.status(200).send({ users });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.setUserImportantDetails = async (req, res) => {
  try {
    const { id, userName, email, phone } = req.body;

    const emailReg = new RegExp(
      /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/
    );
    const phoneReg = new RegExp(/^[0-9]{10}$/);
    const userNameReg = new RegExp(/^[a-zA-Z0-9_]{3,50}$/);

    if (!emailReg.test(email)) {
      return res.status(400).send({ error: 'Invalid email' });
    }

    if (!phoneReg.test(phone)) {
      return res.status(400).send({ error: 'Invalid phone' });
    }

    if (!userNameReg.test(userName)) {
      return res.status(400).send({ error: 'Invalid username' });
    }

    const existUser = await User.findOne({
      $or: [{ userName: userName }, { email: encryptEmail(email) }],
    });

    if (existUser) {
      if (existUser.userName === userName && existUser.id !== id) {
        return res.status(400).send({ error: 'Username already exists' });
      }
      if (existUser.email === encryptEmail(email) && existUser.id !== id) {
        return res.status(400).send({ error: 'Email already exists' });
      }
    }

    const user = await User.findByIdAndUpdate(
      id,
      {
        userName,
        email: encryptEmail(email),
        phone: CryptoJS.AES.encrypt(phone, PHONE_SECRET).toString(),
      },
      { new: true }
    ).select('-password -__v -createdAt -updatedAt -isVerified -otp ');

    user.email = decryptEmail(user.email);
    user.phone = CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
      CryptoJS.enc.Utf8
    );

    return res.status(200).send({ message: 'User updated successfully', user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.searchUserStartWith = async (req, res) => {
  try {
    const { q } = req.query;
    const { userID } = req.body;
    const users = await User.find({
      _id: { $ne: userID },
      userName: { $regex: `^${q}`, $options: 'i' },
      $or: [{ isAdmin: false }],
    })
      .select(
        'name userName _id UserId following followers isVerified bio profileImage'
      )
      .limit(10);

    if (users) {
      return res.status(200).send({ message: 'User found', users });
    } else {
      return res.status(404).send({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

// Get user by username controller
exports.getUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ userName: username }).select(
      'name userName _id UserId following followers isVerified bio profileImage socials'
    );

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    return res.status(200).send({ user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

// Get KYC status and type controller
exports.getKYCStatusAndType = async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id).select(
      'userName kycType kycStatus profileImage'
    );

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    return res.status(200).send({
      profileImage: user.profileImage,
      userName: user.userName,
      kycType: user.kycType || null,
      kycStatus: user.kycStatus || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

// Update KYC status and type controller
exports.updateKYCStatusAndType = async (req, res) => {
  try {
    const { id, kycType, kycStatus } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { kycType, kycStatus },
      { new: true }
    );

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    return res
      .status(200)
      .send({ message: 'KYC information updated successfully', user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

// Get users with KYC status not equal to INCOMPLETE
exports.getUsersWithKYCNotIncomplete = async (req, res) => {
  try {
    const users = await User.find({
      $or: [
        { kycStatus: { $exists: true, $nin: ['INCOMPLETE', null] } }, // Exists and not INCOMPLETE or null
      ],
    }).select('-password -__v -createdAt -updatedAt -isVerified -otp');

    if (!users || users.length === 0) {
      return res.status(404).send({ error: 'Users not found' });
    }

    return res.status(200).send({ users });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.getBlockedUsers = async (req, res) => {
  try {
    const { userID } = req.body;
    const blockedUsers = await User.findOne({ _id: userID }, 'blockedUsers');
    res.status(200).json(blockedUsers.blockedUsers);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};

exports.BlockUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { userID } = req.body;
    const curruser = await User.findById(userID);
    if (curruser.blockedUsers.includes(id)) {
      curruser.blockedUsers.pull(id);
      await curruser.save();
      return res.status(200).json('User unblocked successfully');
    } else {
      curruser.blockedUsers.push(id);
      await curruser.save();
      return res.status(200).json('User blocked successfully');
    }
    res.status(200).json('User blocked status updated successfully');
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
};
exports.getHostBlockuserDetails = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json('User not found');
    }
    res.status(200).json(user.blockedUsers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error', error });
  }
};

exports.getIs2FAEnabled = async (req, res) => {
  try {
    const { userID } = req.body;
    const user = await User.findById(userID).select('twoFA');
    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }
    return res.status(200).send({ is2FAEnabled: user.twoFA });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.updateIs2FAEnabled = async (req, res) => {
  try {
    const { userID, is2FAEnabled } = req.body;
    const user = await User.findByIdAndUpdate(
      userID,
      { twoFA: is2FAEnabled },
      { new: true }
    );
    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }
    return res
      .status(200)
      .send({ message: '2FA status updated successfully', user });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};
exports.UpdateAssists = async (req, res) => {
  try {
    const { id } = req.params;
    const { assistsBy } = req.body;
    await User.findByIdAndUpdate(
      id,
      { $push: { assistsBy } },
      { new: true } // Return the updated document
    );
    res.status(200).json('Assists updated successfully');
  } catch (error) {
    res.status(500).json(error);
  }
};
exports.UpdaterefAssists = async (req, res) => {
  try {
    const { id } = req.params;
    const { refassistsBy } = req.body; // Single object

    await User.findByIdAndUpdate(
      id,
      { $push: { refassistsBy } },
      { new: true } // Return the updated document
    );

    res.status(200).json('refAssists updated successfully');
  } catch (error) {
    console.error('Error in UpdaterefAssists:', error);
    res.status(500).json(error);
  }
};

exports.addViewsToProfile = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndUpdate(id, {
      $push: { view: Date.now() },
    });

    res.status(200).json('Views updated successfully');
  } catch (e) {
    console.log(e);
    res.status(500).json(e);
  }
};
exports.reportSpam = async (req, res) => {
  try {
    const { userID } = req.body; // Single object

    const userName = req.params.userName;

    const user = await User.findByIdAndUpdate(
      userName,
      {
        $push: {
          userConsultStatus: {
            // Push a new status object into the array
            consultant: userID,
            updatedAt: Date.now(),
            type: 'user',
            status: 'spam',
          },
        },
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).send({ error: 'User not found' });
    }

    return res.status(200).send({ message: 'Reported Spam' });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};
