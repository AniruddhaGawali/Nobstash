const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const socialSchema = new mongoose.Schema({
  social: {
    type: String,
    // required: true,
  },
  link: {
    type: String,
    // required: true,
  },
  username: {
    type: String
  },
  followers: {
    type: Number
  },
  status: {
    type: String,
    enum: ['verified', 'pending', 'rejected','initiated'],
    default: 'pending',
  },
});
const assistBySchema = new mongoose.Schema({
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
  },
  hostPayment: {
    type: Number,
  },
  payoutAssist: {
    type: Number,
    default: 1000,
  },
  assistPayoutStatus: {
    type: String,
    enum: ['success', 'pending', 'initiated'],
    default: 'pending',
  },
});
const refassistBySchema = new mongoose.Schema({
  assistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Auction',
  },
  hostPayment: {
    type: Number,
  },
  refpayoutAssist: {
    type: Number,
    default: 500,
  },
  assistPayoutStatus: {
    type: String,
    enum: ['success', 'pending', 'initiated'],
    default: 'pending',
  },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    userName: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    address: {
      type: String,
    },
    pincode: {
      type: String,
    },
    bio: {
      type: String,
    },
    profileImage: {
      type: String,
    },
    hostUserEmd: {
      type: Boolean,
      default: false,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
      required: true,
    },
    isBlocked: {
      type: mongoose.Schema.Types.Mixed,
      default: false,
    },
    attemptsToLogin: {
      type: Number,
      default: 0,
    },
    twoFA: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
    },
    razor_contact_id: {
      type: String,
    },
    followers: {
      type: Number,
      default: 0,
    },
    following: {
      type: Number,
      default: 0,
    },
    showResponseRate: {
      type: Boolean,
      default: true,
    },
    responseRate: {
      type: Number,
      default: 0,
    },
    UserId: {
      type: String,
      unique: true,
    },
    kycType: {
      type: String,
      enum: ['Individual', 'Company'],
    },
    kycStatus: {
      type: String,
      enum: ['INCOMPLETE', 'NOT VERIFIED', 'VERIFIED'],
      default: 'INCOMPLETE',
    },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    userConsultStatus: [
      {
      consultant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      updatedAt: {
        type: Date,
      },
      type: {
        type: String,
        enum: ["consultant", "user"],
      },
      status: {
        type: String,
      },
      }
    ],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    socials: [socialSchema],
    referredTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assistsBy: [assistBySchema],
    refassistsBy: [refassistBySchema],
    NobCoinsPlatformFee: {
      type: Number,
      default: 30,
    },
    view: {
      type: [Date],
    },
  },

  { timestamps: true }
);
userSchema.pre('save', async function (next) {
  if (this.isNew) {
    const generateUniqueBidId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 4 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join('');
      const randomNum = () =>
        Math.floor(1000 + Math.random() * 9000).toString();
      let userId;
      let isUnique = false;

      while (!isUnique) {
        userId = `${randomAlpha()}${randomNum()}`;
        const existingUser = await mongoose.models.User.findOne({
          UserId: userId,
        });
        if (!existingUser) {
          isUnique = true;
        }
      }
      return userId;
    };

    this.UserId = await generateUniqueBidId();
  }
  next();
});

userSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('User', userSchema);
