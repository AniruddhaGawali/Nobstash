const mongoose = require('mongoose');
const Auction = require('./Auction');
const Schema = mongoose.Schema;

const viewSchema = new Schema({
    viewedAt: {
        type: Date,
        default: Date.now
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

const postSchema = new Schema({
    auctionId: {
        type:String,
    },
    createdDate: {
        type: Date,
        default: Date.now
    },
    amount: {
        type: Number
    },
    uniqueViews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    ],
    unAuthorizedViews: [{
        type: Date,
        default: Date.now,
    }],
    views: [viewSchema],
    clicks: {
        type: Number,
        default: 0
    },
    position: {
        type: Number
    },
    visibility:{
        type: String,
        enum: ["public", "restricted"],
        default: 'public'
    }

})

const userAdSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
    },
    userType: {
        type: String,
        enum: ["user", "admin"],
    },
    adId: {
        type: String,
    },
    image: {
        type: String,
    },
    url: {
        type: String,
    },
    status: {
        type: String,
        enum: ["pending","approved", "rejected"],
        default: 'pending'
    },
    visibility: {
        type: String,
        enum: ["public", "restricted"],
        default: 'public'
    },
    posts: [postSchema]
}, { timestamps: true });

module.exports = mongoose.model("UserAd", userAdSchema);