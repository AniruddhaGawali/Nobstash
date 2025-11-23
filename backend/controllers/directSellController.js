const DirectSell = require("../models/DirectSell");

// Create or update a DirectSell product
exports.createDirectSell = async (req, res) => {
  try {
    const data = req.body;

    // Check if _id exists in the request body
    if (data._id) {
      // Update existing product
      const product = await DirectSell.findById(data._id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Update product with new data
      Object.assign(product, data);

      await product.save();
      return res.status(200).json({ message: "Product updated successfully", product });
    } else {
      // Create new product
      const directSell = new DirectSell(data);
      await directSell.save();
      return res.status(201).json(directSell);
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


// Get all DirectSell products
exports.getAllDirectSellProducts = async (req, res) => {
  try {
    const products = await DirectSell.find({});
    res.status(200).json(products);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get DirectSell products by hostId
exports.getDirectSellProductsByHostId = async (req, res) => {
  try {
    const products = await DirectSell.find({ hostId: req.params.hostId });
    if (products.length === 0) {
      return res.status(404).json({ message: "No products found for this hostId" });
    }
    res.status(200).json(products);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get DirectSell product by ID
exports.getDirectSellProductById = async (req, res) => {
  try {
    const product = await DirectSell.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update quantity and discount for multiple DirectSell product variants
exports.updateProductVariants = async (req, res) => {
  try {
    const { productId, variants } = req.body;
    const product = await DirectSell.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Log the current variants for debugging
    // console.log('Current product variants:', product.variants);

    // Replace the current variants with the new variants
    product.variants = variants;

    await product.save();
    
    res.status(200).json({ message: "Product variants updated successfully", product });
  } catch (error) {
    console.error('Error updating product variants:', error);
    res.status(400).json({ error: error.message });
  }
};
