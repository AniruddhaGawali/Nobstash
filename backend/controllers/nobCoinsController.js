const NobCoins = require("../models/NobCoins");

exports.getCoins = async (req, res) => {
  try {
    const type = req.params.type;

    let coins = await NobCoins.find({ type: type });

    if (coins.length <= 0) {
      coins = NobCoins({
        type: type,
        coins: {
          50: 0,
          100: 0,
          150: 0,
          200: 0,
          250: 0,
        },
      });

      await coins.save();
      coins = coins.coins;
    } else {
      coins = coins[0].coins;
    }

    res.json(coins);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateCoins = async (req, res) => {
  try {
    const type = req.params.type;
    const coins = req.body.coins;

    const re = await NobCoins.findOneAndUpdate(
      { type: type },
      { coins: coins },
    );

    // console.log(re, req.body.coins, type);

    res.json({ message: "Coins updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
