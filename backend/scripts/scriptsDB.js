const mongoose = require('mongoose');

const MONGO_URI = "mongodb+srv://test:pRcLq5gMoF7cR9si@test.24oceqi.mongodb.net/?retryWrites=true&w=majority&appName=test";
const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);

    } catch (error) {
       console.error("Error: ",error.message)
    }
}

const disconnectDB = async () => {
    try {
        await mongoose.disconnect();
    } catch (error) {
       console.error("Error: ",error.message)
    }
}

module.exports = {
  connectDB,
  disconnectDB
};