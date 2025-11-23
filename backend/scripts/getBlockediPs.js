const { blockedIPs } = require('./blockIP');
const getBlockedIPs = () => {
  if (blockedIPs.size > 0) {
    console.log('Blocked IPs:', Array.from(blockedIPs.keys()));
  } else {
    console.log('No blocked IPs found.');
  }
};

module.exports = getBlockedIPs;

if (require.main === module) {
  getBlockedIPs();
}
