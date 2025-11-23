const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const adsAnalyticsSchema = new mongoose.Schema(
  {
    adId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdsBanner',
      required: true,
    },

    views: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    uniqueViews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    unauthorizedViews: [
      {
        type: Date,
        default: Date.now,
      },
    ],
  },
  { timestamps: true }
);

adsAnalyticsSchema.plugin(mongooseQuerySizeLogger);

const AdsAnalytics = mongoose.model('AdsAnalytics', adsAnalyticsSchema);

module.exports = AdsAnalytics;
