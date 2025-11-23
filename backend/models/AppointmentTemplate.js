const mongoose = require('mongoose');

const appointment = new mongoose.Schema(
  {
    id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    price: {
      type: Number,
      required: true,
    },
    time: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
      enum: ['hour', 'min'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const appointmentTemplateSchema = new mongoose.Schema(
  {
    ConsultantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultant',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    appointment: [appointment],

    note: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  'AppointmentTemplate',
  appointmentTemplateSchema
);
