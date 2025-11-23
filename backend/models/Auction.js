const mongoose = require('mongoose');
const Notification = require('./Notification');
const Notify = require('./Notify');
const Bid = require('./Bid');
// const {
//   generateAuctionPDF,
//   generateBidderPDF,
// } = require("../controllers/summaryController");

const messageSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    default: '',
  },
  wordCount: {
    type: Number,
    default: 0,
  },
  coins: {
    type: Number,
    default: 0,
  },
  sendTime: {
    type: Date,
    default: Date.now,
  },
  likes: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  visibility: {
    type: Boolean,
    default: true,
  },
  adminApproval: {
    type: String,
    enum: ['pending', 'initiated', 'completed'],
  },
  platformFee: { type: Number, default: 0 },
  payout: { type: Number, default: 0 },
  payoutStatus: { type: String, enum : ['pending','initiated','completed']},
});

const viewSchema = new mongoose.Schema({
  viewedAt: {
    type: Date,
    default: Date.now
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

const adminAdSchema = new mongoose.Schema({
  adId: {
    type: String,
  },
  userType: {
    type: String,
    enum: ['user', 'admin'],
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  image: {
    type: String,
  },
  url: {
    type: String,
  },
  position: {
    type: Number,
  },
  status: {
    type: String,
    enum: ["pending","approved", "rejected"],
    default: "approved",
  },
  visibility: {
    type: String,
    enum: ["public", "restricted"],
    default: "public",
  },
  clicks: {
    type: Number,
    default: 0,
  },
  uniqueViews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  unAuthorizedViews: [
    {
      type: Date,
      default: Date.now,
    },
  ],
  unAuthorizedViews: [{
    type: Date,
    default: Date.now,
  }],
  views: [viewSchema]
}, { timestamps: true });

const auctionSchema = new mongoose.Schema(
  {
    Title: {
      type: String,
      // required: true,
    },
    HostName: {
      type: String,
      // required: true,
    },
    HostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // required: true,
    },
    description: {
      type: String,
      // required: true,
    },
    reserved_price: {
      type: Number,
      // required: true,
    },
    bidIncrement: {
      type: Number,
      default: 100,
      // required: true,
    },
    timeReset: {
      type: Number,
      default: 10,
      // required: true,
    },
    current_price: {
      type: Number,
      default: 0,
    },
    Quantity: {
      type: Number,
      // required: true,
    },
    StartDate: {
      type: Date,
      // required: true,
    },
    StartTime: {
      type: Date,
      // required: true,
    },
    EndDate: {
      type: Date,
      // required: true,
    },
    EndTime: {
      type: Date,
      // required: true,
    },
    scheduleDT: {
      type: Date,
    },
    AuctionDuration: {
      type: Number,
    },
    edit: {
      type: Boolean,
      default: false,
    },
    Location: {
      type: [Object],
      // required: true,
    },
    MessagetoBidders: {
      type: String,
      min: 10,
    },
    eventLocation: {
      type: String,
    },
    Category: {
      type: String,
      // required: true,
    },
    imageURL: {
      type: [String],
      default: [],
    },
    videoURL: {
      type: String,
      // default: 'https://www.youtube.com/watch?v=t_E5zjFj6Ew',
      // required: true,
    },
    Provenance: {
      type: String,
    },
    provName: {
      type: String,
    },
    Consigner: {
      type: String,
    },
    TandC: {
      type: String,
    },
    Condition: {
      type: String,
    },
    condName: {
      type: String,
    },
    auctionAdBanner: {
      type: Object,
    },
    adminAd: [adminAdSchema],
    ScrollingNote: {
      type: String,
      default: null,
    },
    Status: {
      type: String,
      enum: [
        'Pending',
        'Approved',
        'Rejected',
        'Revoke',
        'Hosted',
        'Live',
        'Closed',
        'Schedule',
        'Hold',
      ],
      default: 'Pending',
    },
    Remarks: { type: String, default: null },
    settlements: {
      type: String,
      enum: ['successfull', 'unsuccessfull'],
      default: 'unsuccessfull',
    },
    NobChat: {
      type: String,
      enum: ['Enable', 'Disable'],
      // required: true,
      default: 'Disable',
    },
    NobFees: {
      type: Number,
      min: 0,
    },
    AnonymousFees: {
      type: Number,
      min: 0,
    },
    Ads: {
      type: String,
      enum: ['Yes', 'No', 'Custom'],
      // required: true,
      default: 'No',
    },
    auctionAdBanner: {
      type: Object,
    },
    customAdUrl: {
      type: String,
    },
    commission: {
      type: Number,
      min: 0,
    },
    collabRequests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    collabs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    collabUserName:[ { type: String }],
    CollabStatus: {
      type: String,
      enum: ['Pending', 'Successful'],
      // required: true,
      default: 'Pending',
    },
    CollabCommission: {
      type: Number,
      default: 0,
    },
    Users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    ReferredUsers: [
      {
        UserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        refCode: { type: String },
      },
    ],
    AuctionId: {
      type: String,
      unique: true,
    },
    message: [messageSchema],
    RegistrationPayoutStatus: {
      type: String,
      enum: ['Pending', 'Initiated', 'Successful'],
      default: 'Pending',
    },
    visibility: {
      type: String,
      enum: ['public', 'private', 'restricted', 'offline'],
      required: true,
      default: 'public',
    },
    // emdDetails
    emd: {
      type: Boolean,
    },
    emdPercent: {
      type: Number,
    },
    emdRequested: {
      type: String,
      enum: ['Not Requested', 'Requested', 'Declined', 'Approved'],
      default: 'Not Requested',
    },
    emdAmount: {
      type: Number,
    },
    emdUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    emdPrivilege: {
      type: String,
      enum: ['selected', 'all', ''],
      default: '',
    },
    emdBalance: {
      type: Number,
    },
    emdNotice: {
      type: String,
    },
    emdKyc: {
      type: Boolean,
    },
    // charges
    noAdsCharge: {
      type: Number,
    },
    customAdsCharge: {
      type: Number,
    },
    disableChatCharge: {
      type: Number,
    },
    assistedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assistreferredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    allowedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    requestedUsers: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        status: {
          type: String,
          enum: ['requested', 'declined', 'approved'],
          default: 'requested',
        },
      },
    ],
    metrics: {
      type: Number,
      default: 1000,
    },
    reach: {
      type: Number,
      default: 0,
    },
    isClosed: {
      type: Boolean,
      default: false,
    },
    AuctionSummary: {
      type: String,
    },
    isAuctionSuccessfull: {
      type: Boolean,
      default: false,
    },
    thumbnail: {
      type: String,
    },
    isThumbnail:{
      type: Boolean,
      default: false
    },
    userAdBlock:{
      type: Boolean,
      default: false,
    },
    userAdCharges:{
      type: Number,
      default: 100,
    },
  },
  {
    timestamps: true,
  }
);
const updateStatus = async (doc) => {
  const now = new Date();
  const endDateTime = new Date(doc.EndDate);
  if (endDateTime < now) {
    doc.Status = 'Closed';
    // const url = await generateAuctionPDF(doc._id, doc.commission);
    // doc.AuctionSummary = url;
    // for (user of doc.Users) {
    //   const result = generateBidderPDF(doc._id, user);
    //   // console.log(result);
    // }
    const bids = await Bid.find({ auctionID: doc._id });
    if (bids.length > 0) {
      doc.isAuctionSuccessfull = true;
    }
  } else {
    const startDateTime = new Date(doc.StartDate);
    if (doc.Status === 'Pending') {
      doc.Status = 'Pending';
    } else if (doc.Status === 'Approved' && !doc.StartDate && !doc.EndDate) {
      doc.Status = 'Schedule';
    } else if (doc.Status === 'Revoke') {
      if (now >= startDateTime && now <= endDateTime) {
        doc.Status = 'Hold';
      } else {
        doc.Status = 'Revoke';
      }
    }
  }
  await doc.save();
};

auctionSchema.post('find', function (docs) {
  docs.forEach((doc) => {
    updateStatus(doc);
  });
});

auctionSchema.post('findOne', function (doc) {
  if (doc) {
    updateStatus(doc);
  }
});

auctionSchema.post('findById', function (doc) {
  if (doc) {
    updateStatus(doc);
  }
});

auctionSchema.pre('save', async function (next) {
  if (this.isNew) {
    const generateUniqueAuctionId = async () => {
      const randomAlpha = () =>
        Array.from({ length: 4 }, () =>
          String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join('');
      const randomNum = () =>
        Math.floor(1000 + Math.random() * 9000).toString();
      let auctionId;
      let isUnique = false;

      while (!isUnique) {
        auctionId = `${randomAlpha()}${randomNum()}`;
        const existingAuction = await mongoose.models.Auction.findOne({
          AuctionId: auctionId,
        });
        if (!existingAuction) {
          isUnique = true;
        }
      }
      return auctionId;
    };

    this.AuctionId = await generateUniqueAuctionId();
  }

  // Notification logic for Hosted status
  if (this.isModified('Status') && this.Status === 'Live') {
    const notifications = [];
    const userToNotify = await Notify.find({ auctionId: this._id }).distinct(
      'usersId'
    );

    notifications.push(
      ...userToNotify.map((userId) => ({
        userId,
        auctionId: this._id,
        message: `Auction "${this.Title}" is live now by @${this.HostName}`,
        type: 'auction',
        title: `Auction is live`,
      }))
    );

    notifications.push({
      userId: this.HostId,
      auctionId: this._id,
      type: 'auction',
      message: `Your Auction ${this.Title} is live now`,
      title: `Auction is live`,
    });

    await Notification.insertMany(notifications);
  }

  if (this.isModified('Status') && this.Status === 'Hold') {
    const notifications = [];

    notifications.push({
      userId: this.HostId,
      auctionId: this._id,
      type: 'auction',
      message: `Your Auction ${this.Title} is Hold. Remarks: ${this.Remarks}`,
      title: `Auction is Hold`,
    });

    await Notification.insertMany(notifications);
  }

  if (this.isModified('Status') && this.Status === 'Hold') {
    const notifications = [];

    notifications.push({
      userId: this.HostId,
      auctionId: this._id,
      type: 'auction',
      message: `Your Auction ${this.Title} is Hold. Remarks: ${this.Remarks}`,
      title: `Auction is Hold`,
    });

    await Notification.insertMany(notifications);
    const io = require('../io').getIo();

    notifications.forEach((notification) => {
      io.to(notification.userId.toString()).emit('receiveNotifications', [
        notification,
      ]);
    });

    this.isNotified = true;
  }

  next();
});

// Added pre save middleware to notify owner on status change
module.exports = mongoose.model('Auction', auctionSchema);
