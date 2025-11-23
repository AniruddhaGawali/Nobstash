const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const highlightSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Title of the highlight (e.g., "Travel", "Food", etc.)
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Array of media URLs (images/videos)
    media: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'HighlightMedia',
      },
    ],

    // Whether the highlight is public or private
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },

    // Option to pin a highlight on profile
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Applying a custom middleware to log query sizes
highlightSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('Highlight', highlightSchema);
