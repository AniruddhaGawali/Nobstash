const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const User = require("./User");

const mixedType = Schema.Types.Mixed;

// OTP Request Schema
const otpRequestSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  aadhaar_number: String,
  consent: { type: String, enum: ["Y", "y", "N", "n"] },
  reason: String,
  response: mixedType,
  createdAt: { type: Date, default: Date.now },
});

// OTP Verification Schema
const otpVerificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  ref_id: String,
  otp: String,
  remarks: String,
  response: mixedType,
  kycStatus: String,
  createdAt: { type: Date, default: Date.now },
});

// PAN Verification Schema
const pan = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  pan: String,
  remarks: String,
  name_as_per_pan: String,
  date_of_birth: String,
  consent: { type: String, enum: ["Y", "y", "N", "n"] },
  reason: String,
  kycStatus: String,
  response: mixedType,
  createdAt: { type: Date, default: Date.now },
});

// GSTIN Verification Schema
const gst = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  remarks: String,
  gstin: String,
  kycStatus: String,
  response: mixedType,
  createdAt: { type: Date, default: Date.now },
});

// CIN Verification Schema
const cin = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  remarks: String,
  cin: String,
  consent: { type: String, enum: ["Y", "y", "N", "n"] },
  reason: String,
  kycStatus: String,
  response: mixedType,
  createdAt: { type: Date, default: Date.now },
});

// Bank Details Verification Schema
const bank = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  remarks: String,
  ifsc: String,
  kycStatus: String,
  account_number: String,
  razor_fund_account_id: String,
  response: mixedType,
  createdAt: { type: Date, default: Date.now },
});

otpRequestSchema.plugin(mongooseQuerySizeLogger);
otpVerificationSchema.plugin(mongooseQuerySizeLogger);
pan.plugin(mongooseQuerySizeLogger);
gst.plugin(mongooseQuerySizeLogger);
cin.plugin(mongooseQuerySizeLogger);
bank.plugin(mongooseQuerySizeLogger);

const OtpRequest = mongoose.model('OtpRequest', otpRequestSchema);
const OtpVerification = mongoose.model('OtpVerification', otpVerificationSchema);
const Pan = mongoose.model('Pan', pan);
const Gst = mongoose.model('Gst', gst);
const Cin = mongoose.model('Cin', cin);
const Bank = mongoose.model('Bank', bank);

module.exports = {
  OtpRequest,
  OtpVerification,
  Pan,
  Gst,
  Cin,
  Bank,
};
