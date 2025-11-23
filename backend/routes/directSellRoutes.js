const express = require("express");
const router = express.Router();
const auth = require("../middleware/authenticate");
const directSellController = require("../controllers/directSellController");

// POST request to create a new DirectSell product
router.post("/add-product", auth, directSellController.createDirectSell);

// GET request to get all DirectSell products
router.get("/all-products", auth, directSellController.getAllDirectSellProducts);

// GET request to get DirectSell products by hostId
router.get("/products/:hostId", auth, directSellController.getDirectSellProductsByHostId);

// GET request to get DirectSell product by ID
router.get("/product/:id", auth, directSellController.getDirectSellProductById);

// PUT request to update quantity and discount for multiple product variants
router.put("/update-variants", auth, directSellController.updateProductVariants);

module.exports = router;