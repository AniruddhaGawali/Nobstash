const mongoose = require('mongoose')
const mongooseQuerySizeLogger = require('../middleware/mongooseQuerySizeLogger');

const faqSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        required: true
    },
    position: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Bidding', 'Auction Centre', 'KYC', 'Trading Account', 'Nob Coins', 'Profile Verification', 'Nob Chat', 'Live Nob Chat', 'Settlements', 'Refunds', 'Charges', 'Assist', 'General']
    }
})

faqSchema.plugin(mongooseQuerySizeLogger);

module.exports = mongoose.model('Faq', faqSchema)
