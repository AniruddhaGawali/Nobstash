const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const announcementSchema = new mongoose.Schema(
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

const Announcement = mongoose.model('Announcement', announcementSchema);

announcementSchema.plugin(mongooseQuerySizeLogger);

module.exports = Announcement;
