const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const adsBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

adsBannerSchema.plugin(mongooseQuerySizeLogger);

const AdsBanner = mongoose.model('AdsBanner', adsBannerSchema);

module.exports = AdsBanner;
