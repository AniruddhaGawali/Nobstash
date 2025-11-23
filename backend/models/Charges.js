const mongoose = require('mongoose');
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const chargesSchema = new mongoose.Schema({
  type: { type: String, default: "" },
  charge: { type: Number, default: 0 }
});

chargesSchema.plugin(mongooseQuerySizeLogger);

const Charges = mongoose.model('Charges', chargesSchema);

const defaultCharges = [
  { type: 'Auction no ads', charge: 10 },
  { type: 'Auction custom ads', charge: 20 },
  { type: 'Auction disable chat', charge: 10 },
  { type: 'Auction commission', charge: 20 },
  { type: 'assist', charge: 1000 },
  { type: 'referral assist', charge: 500 },
  { type: 'Balance withdrawal charge', charge: 0 },
  { type: 'kyc', charge: 0 },
  { type: 'Consultations_Platfom_Fee', charge: 0 },
  { type: 'Consultations_Service_Provider_Fee', charge: 5 },
  { type: 'Nob_Coins', charge: 10 },
];

// This function checks if the charges exist, and if not, adds them to the collection
async function addDefaultCharges() {
  // Check if the database connection is ready
  if (mongoose.connection.readyState !== 1) {
    // console.log("Waiting for database connection...");
    await new Promise((resolve) => mongoose.connection.once("connected", resolve));
  }

  // console.log("Database connected. Checking and adding default charges if necessary...");

  for (const charge of defaultCharges) {
    const existingCharge = await Charges.findOne({ type: charge.type });
    if (!existingCharge) {
      await Charges.create(charge);
      // console.log(`Added default charge: ${charge.type}`);
    }
  }
}

addDefaultCharges().catch(err => console.error(err));

module.exports = Charges;
