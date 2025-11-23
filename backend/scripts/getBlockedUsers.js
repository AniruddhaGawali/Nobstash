const { connectDB, disconnectDB } = require('./scriptsDB');
const User = require('../models/User');

const getBlockedUsers = async () => {
  connectDB();
  const blockedUsers = await User.find({ isBlocked: { $ne: false } });

  if (blockedUsers.length) {
    console.log('Blocked Users:', blockedUsers.map(user => user._id));
  } else {
    console.log('No blocked users found.');
  }

  disconnectDB();
};

module.exports = getBlockedUsers;

if (require.main === module) {
  getBlockedUsers();
}
