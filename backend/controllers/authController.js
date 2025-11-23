const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const https = require('https');
const LiveChatSettings = require('../models/LiveChatSettings');
const SmartCollect = require('../models/SmartCollect');
const Consutant = require('../models/Consultant');
const CryptoJS = require('crypto-js');
const { createSmartCollectAccount } = require('./paymentController');

const dotenv = require('dotenv');
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET; // change this to your JWT secret and  keep it in .env file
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
const sendEmail = (email, reciverName, otp, callback) => {
  const options = {
    method: 'POST',
    hostname: 'control.msg91.com',
    port: null,
    path: '/api/v5/email/send',
    headers: {
      accept: 'application/json',
      authkey: process.env.MSG91_AUTH_KEY,
      'content-type': 'application/JSON',
    },
  };

  const req = https.request(options, (res) => {
    const chunks = [];
    res.on('data', (chunk) => {
      chunks.push(chunk);
    });
    res.on('end', () => {
      const body = Buffer.concat(chunks);
      callback(null, body.toString());
    });
  });

  req.on('error', (e) => {
    callback(e);
  });

  const emailOptions = {
    recipients: [
      {
        to: [
          {
            name: reciverName,
            email: email,
          },
        ],
        variables: {
          company_name: 'NobStash',
          otp: otp,
        },
      },
    ],
    from: {
      name: 'NobStash',
      email: 'noreply@nobstash.com',
    },
    domain: 'mail.nobstash.com',
    template_id: 'global_otp',
  };

  req.write(JSON.stringify(emailOptions));
  req.end();
};

exports.signup = async (req, res) => {
  try {
    const { username, phone, email, password } = req.body;

    console.log(req.body);

    if (!username || !email || !password || !phone) {
      return res.status(400).send('All fields are required');
    }

    const user = await User.findOne({
      $or: [
        { userName: username },
        { email: encryptEmail(email) },
        { phone: phone },
      ],
    });

    if (user) {
      if (user.userName === username) {
        return res.status(400).send('Username already exists');
      }
      if (user.email === encryptEmail(email)) {
        return res.status(400).send('Email already exists');
      }
    }

    const passwordRegExp = new RegExp('^[a-zA-Z0-9!@#$%^&*()_+]{6,50}$');
    const phoneRegExp = new RegExp('^[0-9]{10}$');
    const usernameRegExp = new RegExp('^[a-z0-9_]{3,50}$');
    const emailRegExp = new RegExp(
      '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$'
    );

    if (!passwordRegExp.test(password)) {
      return res.status(400).send('Password must be 6 characters long');
    }

    if (!phoneRegExp.test(phone)) {
      return res.status(400).send('Phone number must be 10 digits');
    }

    if (!usernameRegExp.test(username)) {
      return res
        .status(400)
        .send(
          'Username can only contain lowercase letters, numbers, and underscores.'
        );
    }

    if (!emailRegExp.test(email)) {
      return res.status(400).send('Please enter a valid email address');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password.toString(), salt);
    const hashPhone = CryptoJS.AES.encrypt(phone, PHONE_SECRET).toString();
    const hashEmail = encryptEmail(email);

    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
      expiresIn: '15m',
    });

    const newUser = User({
      userName: username,
      email: hashEmail,
      password: hash,
      phone: hashPhone,
      otp: otpToken,
    });
    await newUser.save();

    await createSmartCollectAccount(newUser);

    sendEmail(email, username, otp, (err, data) => {
      if (err) {
        console.log(err);
        return res.status(500).send('An error occured while sending the email');
      }
      // console.log(data);
    });

    res.status(200).send('User Created Successfully, Please verify your email');

    // Save default live chat settings
    const defaultSettings = new LiveChatSettings({
      user: newUser._id,
      isDisabled: false,
      multiple: 1,
      characterCoins: [
        { characters: 50, coins: 5, multipliedCoins: 5 },
        { characters: 100, coins: 8, multipliedCoins: 8 },
        { characters: 150, coins: 10, multipliedCoins: 10 },
        { characters: 200, coins: 12, multipliedCoins: 12 },
        { characters: 250, coins: 15, multipliedCoins: 15 },
      ],
    });

    await defaultSettings.save();

    // notification
    // const notification = new Notification({
    //   userId: newUser._id,
    //   type: 'livechatsettings',
    //   title: 'Live Chat Settings',
    //   message: `Live Chat Settings for ${newUser.userName} has been set to default`,
    // });
    // await notification.save();
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const hashEmail = encryptEmail(email);
    // console.log(hashEmail);
    const user = await User.findOne({ email: hashEmail });

    if (!user) {
      return res.status(404).send('User Not Found');
    }
    const smart = await SmartCollect.findOne({ user: user._id });
    // console.log(smart.user)
    if (!smart) {
      await createSmartCollectAccount(user);
    }

    if (user.isBlocked === true) {
      return res.status(401).send('User is blocked');
    }

    if (user.isBlocked != false) {
      date = new Date(user.isBlocked);
      if (date.getTime() > new Date().getTime()) {
        return res
          .status(401)
          .json(
            `User is blocked for ${Math.floor(
              (date.getTime() - new Date().getTime()) / 1000 / 60
            )} minutes, please try again later`
          );
      } else {
        await User.updateOne({ _id: user.id }, { isBlocked: false });
      }
    }

    if (!user.isVerified) {
      const isCorrect = await bcrypt.compare(
        password.toString(),
        user.password
      );

      if (!isCorrect) {
        return res.status(400).send('Invalid Credentials');
      }

      const otp = Math.floor(100000 + Math.random() * 900000);
      const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
        expiresIn: '15m',
      });

      await User.findByIdAndUpdate(user._id, { $set: { otp: otpToken } });
      sendEmail(email, user.username, otp, (err, data) => {
        if (err) {
          console.log(err);
          return res
            .status(500)
            .send('An error occured while sending the email');
        }
        // console.log(data);
      });

      return res.status(401).send('User not verified, OTP sent to your email');
    }

    const isCorrect = await bcrypt.compare(password.toString(), user.password);
    if (!isCorrect) {
      return res.status(400).send('Invalid Credentials');
    }

    if (user.isAdmin) {
      const otp = Math.floor(100000 + Math.random() * 900000);
      const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
        expiresIn: '15m',
      });

      await User.findOneAndUpdate(
        { _id: user._id },
        { $set: { otp: otpToken, attemptsToLogin: 0 } }
      );

      sendEmail('auctions@nobstash.com', user.userName, otp, (err, data) => {
        if (data) {
          // console.log(data);
        }
        if (err) {
          console.log(err);
          return res
            .status(500)
            .send('An error occured while sending the email, Contact Support');
        }
      });

      // sendEmail(email, user.userName, otp, (err, data) => {
      //   if (data) {
      //     // console.log(data);
      //   }
      //   if (err) {
      //     console.log(err);
      //     return res
      //       .status(500)
      //       .send('An error occured while sending the email, Contact Support');
      //   }
      // });

      return res.status(200).json({
        user: {
          isAdmin: user.isAdmin,
        },
      });
    } else {
      if (user.twoFA) {
        const otp = Math.floor(100000 + Math.random() * 900000);
        const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
          expiresIn: '15m',
        });
        await User.findByIdAndUpdate(
          { _id: user._id },
          {
            $set: { otp: otpToken, attemptsToLogin: 0 },
          }
        );

        sendEmail(email, user.userName, otp, (err, data) => {
          if (data) {
            // console.log(data);
          }
          if (err) {
            console.log(err);
            return res
              .status(500)
              .send(
                'An error occured while sending the email, Contact Support'
              );
          }
        });

        return res.status(200).json({
          user: {
            twoFA: user.twoFA,
          },
        });
      } else {
        const token = jwt.sign(
          { id: user._id, userName: user.userName, email: user.email },
          JWT_SECRET,
          {
            expiresIn: '1d',
          }
        );

        await User.findByIdAndUpdate(user._id, {
          $set: {
            attemptsToLogin: 0,
            isBlocked: false,
          },
        });

        consultant_id = await Consutant.findOne({
          userId: user._id,
          status: 'approved',
        }).select('_id');

        consultant_id = consultant_id ? consultant_id : { _id: null };

        return res.status(200).json({
          user: {
            id: user._id,
            userName: user.userName,
            email: decryptEmail(user.email),
            name: user.name,
            phone: CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
              CryptoJS.enc.Utf8
            ),
            address: user.address,
            pincode: user.pincode,
            isAdmin: user.isAdmin,
            kycStatus: user.kycStatus,
            bio: user.bio,
            profileImage: user.profileImage,
            socials: user.socials,
            consultant_id: consultant_id._id,
          },
          token,
        });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

exports.verifyAdmin = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const hashEmail = encryptEmail(email);
    const user = await User.findOne({ email: hashEmail, isAdmin: true });

    if (!user) {
      return res.status(404).send('User not found');
    }

    if (user.isBlocked !== false) {
      return res
        .status(401)
        .json(
          `User is blocked for ${Math.floor(
            (new Date(user.isBlocked).getTime() - new Date().getTime()) /
              1000 /
              60
          )} minutes, please try again later`
        );
    }

    if (user.attemptsToLogin === 5) {
      // time to block user for 1 hour
      const timeToWait = new Date().getTime() + 3600000;
      user.isBlocked = timeToWait;
      user.attemptsToLogin = 0;
      await user.save();
      return res.status(401).send('Too many attempts, Please try again later');
    }

    let decoded;
    try {
      decoded = jwt.verify(user.otp, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).send('OTP Expired, Please login again');
      }
      throw err; // Re-throw other errors to the outer catch block
    }

    if (decoded.otp !== otp) {
      user.attemptsToLogin += 1;
      await user.save();
      return res.status(400).send('Invalid OTP');
    }

    const token = jwt.sign(
      { id: user._id, userName: user.userName, email: user.email },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      user: {
        id: user._id,
        userName: user.userName,
        email: decryptEmail(user.email),
        name: user.name,
        phone: CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
          CryptoJS.enc.Utf8
        ),
        address: user.address,
        pincode: user.pincode,
        isAdmin: user.isAdmin,
        bio: user.bio,
        profileImage: user.profileImage,
        socials: user.socials,
        kycStatus: user.kycStatus,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err);
  }
};

exports.verify2FAUser = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const hashEmail = encryptEmail(email);
    const user = await User.findOne({ email: hashEmail });

    if (!user) {
      return res.status(404).send('User not found');
    }

    if (user.isBlocked !== false) {
      return res
        .status(401)
        .json(
          `User is blocked for ${Math.floor(
            (new Date(user.isBlocked).getTime() - new Date().getTime()) /
              1000 /
              60
          )} minutes, please try again later`
        );
    }

    if (user.attemptsToLogin === 5) {
      // time to block user for 1 hour
      const timeToWait = new Date().getTime() + 3600000;

      await User.updateOne(
        { _id: user._id },
        { $set: { isBlocked: timeToWait, attemptsToLogin: 0 } }
      );

      return res.status(401).send('Too many attempts, Please try again later');
    }

    let decoded;
    try {
      decoded = jwt.verify(user.otp, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).send('OTP Expired, Please login again');
      }
      throw err; // Re-throw other errors to the outer catch block
    }

    if (decoded.otp !== otp) {
      await User.updateOne({ _id: user._id }, { $inc: { attemptsToLogin: 1 } });
      return res.status(400).send('Invalid OTP');
    }

    const token = jwt.sign(
      { id: user._id, userName: user.userName, email: user.email },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    consultant_id = await Consutant.findOne({
      userId: user._id,
      status: 'approved',
    }).select('_id');

    consultant_id = consultant_id ? consultant_id : { _id: null };

    res.status(200).json({
      user: {
        id: user._id,
        userName: user.userName,
        email: decryptEmail(user.email),
        name: user.name,
        phone: CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
          CryptoJS.enc.Utf8
        ),
        address: user.address,
        pincode: user.pincode,
        isAdmin: user.isAdmin,
        bio: user.bio,
        profileImage: user.profileImage,
        socials: user.socials,
        consultant_id: consultant_id.id,
        kycStatus: user.kycStatus,
      },
      token,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  }
};

exports.loginWithToken = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.body.userID });

    if (!user) {
      return res.status(404).send('User Not Found');
    }

    const token = jwt.sign(
      { id: user._id, userName: user.userName, email: user.email },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    //  find constant with userid and status approved

    consultant_id = await Consutant.findOne({
      userId: user._id,
      status: 'approved',
    }).select('_id');

    consultant_id = consultant_id ? consultant_id : { _id: null };

    res.status(200).json({
      user: {
        id: user._id,
        userName: user.userName,
        email: decryptEmail(user.email),
        name: user.name,
        phone: CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
          CryptoJS.enc.Utf8
        ),
        address: user.address,
        pincode: user.pincode,
        isAdmin: user.isAdmin,
        bio: user.bio,
        profileImage: user.profileImage,
        socials: user.socials,
        consultant_id: consultant_id.id,
        kycStatus: user.kycStatus,
      },
      token,
    });
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.verifyUser = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const hashEmail = encryptEmail(email);

    const user = await User.findOne({ email: hashEmail });

    if (!user) {
      return res.status(404).send('User Not Found');
    }

    if (user.isBlocked !== false) {
      return res
        .status(401)
        .json(
          `User is blocked for ${Math.floor(
            (new Date(user.isBlocked).getTime() - new Date().getTime()) /
              1000 /
              60
          )} minutes, please try again later`
        );
    }

    if (user.attemptsToLogin === 5) {
      // time to block user for 1 hour
      const timeToWait = new Date().getTime() + 3600000;

      await User.updateOne(
        { _id: user._id },
        { $set: { isBlocked: timeToWait, attemptsToLogin: 0 } }
      );

      return res.status(401).send('Too many attempts, Please try again later');
    }

    let decoded;
    try {
      decoded = jwt.verify(user.otp, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).send('OTP Expired, Please login again');
      }
      throw err; // Re-throw other errors to the outer catch block
    }

    if (decoded.otp !== otp.toString()) {
      await User.updateOne({ _id: user._id }, { $inc: { attemptsToLogin: 1 } });
      return res.status(401).send('Invalid OTP');
    }

    const verfiy = await User.findOneAndUpdate(
      { _id: user._id },
      { $set: { isVerified: true, otp: null } }
    );

    if (verfiy) {
      const token = jwt.sign(
        { id: user._id, userName: user.userName, email: user.email },
        JWT_SECRET,
        { expiresIn: '1d' }
      );

      consultant_id = await Consutant.findOne({
        userId: user._id,
        status: 'approved',
      }).select('_id');

      consultant_id = consultant_id ? consultant_id : { _id: null };

      res.status(200).json({
        user: {
          id: user._id,
          userName: user.userName,
          email: decryptEmail(user.email),
          name: user.name,
          phone: CryptoJS.AES.decrypt(user.phone, PHONE_SECRET).toString(
            CryptoJS.enc.Utf8
          ),
          address: user.address,
          pincode: user.pincode,
          isAdmin: user.isAdmin,
          bio: user.bio,
          profileImage: user.profileImage,
          socials: user.socials,
          consultant_id: consultant_id.id,
          kycStatus: user.kycStatus,
        },
        token,
      });
    } else {
      res.status(400).send('User Verification Failed');
    }
  } catch (error) {
    console.log(error);
  }
};

exports.verifyUserByAdmin = async (req, res) => {
  try {
    const { id } = req.body;
    const user = await User.findByIdAndUpdate(id, {
      $set: { isVerified: true },
    });

    if (user) {
      res.status(200).send('User Verified Successfully');
    }
  } catch (error) {
    console.log(error);
  }
};

exports.generateResetToken = async (req, res) => {
  try {
    const { email } = req.body;
    const hashEmail = encryptEmail(email);
    const user = await User.findOne({ email: hashEmail });
    if (!user) {
      return res.status(404).send('User Not Found');
    }

    if (user.isBlocked) {
      return res.status(401).send('User is blocked, Please try again later');
    }

    const otp = Math.floor(1000 + Math.random() * 900000);
    const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
      expiresIn: '15m',
    });

    await User.findOneAndUpdate({ _id: user._id }, { $set: { otp: otpToken } });

    sendEmail(email, email.split('@')[0], otp, (err, data) => {
      if (err) {
        console.log(err);
        return res.status(500).send('An error occured while sending the email');
      }
    });

    res.status(200).send('OTP Sent Successfully');
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
};

exports.verifyAndResetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const hashEmail = encryptEmail(email);
    const user = await User.findOne({ email: hashEmail });
    if (!user) {
      return res.status(404).send('User Not Found');
    }

    if (user.isBlocked !== false) {
      return res
        .status(401)
        .json(
          `User is blocked for ${Math.floor(
            (new Date(user.isBlocked).getTime() - new Date().getTime()) /
              1000 /
              60
          )} minutes, please try again later`
        );
    }

    if (user.attemptsToLogin === 5) {
      // time to block user for 1 hour
      const timeToWait = new Date().getTime() + 3600000;

      await User.updateOne(
        { _id: user._id },
        { $set: { isBlocked: timeToWait, attemptsToLogin: 0 } }
      );

      return res.status(401).send('Too many attempts, Please try again later');
    }

    let decoded;
    try {
      decoded = jwt.verify(user.otp, JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).send('OTP Expired, Please login again');
      }
      throw err; // Re-throw other errors to the outer catch block
    }

    if (decoded.otp != otp) {
      await User.updateOne({ _id: user._id }, { $inc: { attemptsToLogin: 1 } });
      return res.status(401).send('Incorrect OTP');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword.toString(), salt);

    await User.findOneAndUpdate(
      { _id: user._id },
      { $set: { password: hash, otp: null } }
    );

    res.status(200).send('Password Changes Successfully');
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
};

exports.resentOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const hashEmail = encryptEmail(email);
    const user = await User.findOne({ email: hashEmail });

    if (!user) {
      return res.status(404).send('User Not Found');
    }

    if (user.isBlocked) {
      return res.status(401).send('User is blocked, Please try again later');
    }

    if (user.otp === null) {
      return res.status(401).send('OTP is already verified');
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpToken = jwt.sign({ otp: otp.toString() }, JWT_SECRET, {
      expiresIn: '15m',
    });

    await User.findOneAndUpdate({ _id: user._id }, { $set: { otp: otpToken } });

    if (user.isAdmin) {
      sendEmail('auctions@nobstash.com', user.userName, otp, (err, data) => {
        if (err) {
          console.log(err);
          return res
            .status(500)
            .send('An error occured while sending the email');
        }
      });
    } else {
      sendEmail(email, user.userName, otp, (err, data) => {
        if (err) {
          console.log(err);
          return res
            .status(500)
            .send('An error occured while sending the email');
        }
      });
    }

    res.status(200).send('OTP Sent Successfully');
  } catch (error) {
    console.log(error);
    res.status(500).send('Internal Server Error');
  }
};
