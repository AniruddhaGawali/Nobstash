const Auction = require("../models/Auction");

exports.getProductInfo = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Auction.findOne({ AuctionId: productId });
    if (!product) {
      return res.status(400).json("Auction does not exist");
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json(error);
  }
};
