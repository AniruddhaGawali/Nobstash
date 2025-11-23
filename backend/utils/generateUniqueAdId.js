const mongoose = require("mongoose");

const generateUniqueAdId = async () => {
  let adId;
  let isUnique = false;

  const schemasToCheck = [
    { schemaName: 'UserAd', adIdPath: 'adId' },
    { schemaName: 'Auction', adIdPath: 'adminAd.adId' },
  ];

  while (!isUnique) {
    const letters = Array(3)
      .fill()
      .map(() => String.fromCharCode(65 + Math.floor(Math.random() * 26)))
      .join(''); // Generate 3 random uppercase letters
    const numbers = Array(3)
      .fill()
      .map(() => Math.floor(Math.random() * 10))
      .join(''); // Generate 3 random digits
    adId = `${letters}${numbers}`;

    isUnique = true; // Assume it's unique until proven otherwise

    // Check across all predefined schemas
    for (const { schemaName, adIdPath } of schemasToCheck) {
      const query = {};
      query[`${adIdPath}`] = adId;

      const existingAd = await mongoose.model(schemaName).findOne(query);
      if (existingAd) {
        isUnique = false;
        break; // No need to check further if a conflict is found
      }
    }
  }

  return adId;
};

module.exports = { generateUniqueAdId };
