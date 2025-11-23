const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const ticketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
    },
    contact: {
      type: String,
      required: true,
    },

    issue: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved", "Closed"],
      default: "Pending",
    },
    image: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save middleware to increment ticketId
ticketSchema.pre('save', async function (next) {
  const ticket = this;
  if (ticket.isNew) {
    try {
      const count = await mongoose.model("Ticket").countDocuments();
      ticket.ticketId = `${count + 100000}`;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

ticketSchema.plugin(mongooseQuerySizeLogger);

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;
