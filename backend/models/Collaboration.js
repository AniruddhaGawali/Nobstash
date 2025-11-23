const mongoose = require("mongoose");
const mongooseQuerySizeLogger = require("../middleware/mongooseQuerySizeLogger");

const collaborationSchema = new mongoose.Schema(
  {
    hostID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    collaborators: [
      {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      links:{
        type: [Object]
      },
      contact:{
        type: [Object]
      },
      location:{
        type: [Object]
      },
      address: {
        type: String,
      },
      questions:{
        type: [Object]
      },
      status: {
        type: String,
      },
      updatedAt: {
        type: Date,
      },
      }
    ],
    Title: {
      type: String,
    },
    description: {
      type: String,
    },
    budget: {
      type: Number,
    },
    vacancies: {
      type: Number,
    },
    tags: {
      type: [String],
    },
    EndDate: {
      type: Date,
    },
    location: {
      type: [String],
    },
    preferences: {
      type: [String],
    },
    perks: {
      type: [String],
    },
    questions:{
      type: [Object]
    },
    terms: {
      type: String,
    },
    criteria: {
      type: String,
    },
    documents: {
      type: [String],
    },
    status: {
      type: String,
      enum: ["active", "rejected","pending","initiated","successful","inactive","deleted"],
      default: "active",
    },
    reach:[{
      type: Date,
    }],
    views: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        viewedAt: {
          type: Date,
        },
      },
    ],
    uniqueViews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    unauthorizedViews: [
      {
        type: Date,
      },
    ],
  },
  { timestamps: true }
);

collaborationSchema.plugin(mongooseQuerySizeLogger);

const Collaboration = mongoose.model("Collaboration", collaborationSchema);

module.exports = Collaboration;
