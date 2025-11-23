const Order = require('../models/Order');

// Get orders for a particular buyer
const getOrdersForBuyer = async (req, res) => {
    try {
        const { buyerId } = req.params;
        const orders = await Order.find({ buyer: buyerId }).populate('buyer').populate('seller').populate('product');
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error getting orders', error });
    }
};
// Get orders for a particular seller
const getOrdersForSeller = async (req, res) => {
    try {
        const { sellerId } = req.params;
        const orders = await Order.find({ seller: sellerId }).populate('buyer').populate('seller').populate('product');
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error getting orders', error });
    }
};

// Create or update an order
const createOrUpdateOrder = async (req, res) => {
    try {
        const data = req.body;

        if (data._id) {
            // If _id is provided, update the existing order
            const updatedOrder = await Order.findByIdAndUpdate(data._id, data, { new: true });
            if (!updatedOrder) {
                return res.status(404).json({ message: 'Order not found' });
            }
            return res.status(200).json(updatedOrder);
        } else {
            // If no _id is provided, create a new order
            const newOrder = new Order(data);
            await newOrder.save();
            return res.status(201).json(newOrder);
        }
    } catch (error) {
        res.status(500).json({ message: 'Error creating/updating order', error });
    }
};

module.exports = {
    getOrdersForBuyer,
    getOrdersForSeller,
    createOrUpdateOrder,
};
