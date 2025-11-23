const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
    {
        orderID: {
            type: String,
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DirectSell",
        },
        quantity: {
            type: Number,
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Shipped", "Delivered", "Cancelled"],
            default: "Pending",
        },
        remarks:{
            type: String,
            default: null
        },
        paymentMode: {
            type: String,
            enum: ["COD", "Online"],
        },
        state: {
            type: String,
        },
        pincode: {
            type: Number,
        },
        address: {
            type: String,
        },
        mobile: {
            type: Number,
        },
        email: {
            type: String,
        },
        mrp: {
            type: Number,
        },
        discount: {
            type: Number,
        },
        coupon: {
            type: Number,
        },
        net: {
            type: Number,
        }
    },
    {
        timestamps: true,
    }
)

OrderSchema.pre("save", async function (next) {
    if (this.isNew) {
        const generateUniqueOrderID = async () => {
            const randomAlpha = () =>
                Array.from({ length: 8 }, () =>
                    String.fromCharCode(65 + Math.floor(Math.random() * 26))
                ).join("");
            const randomNum = () =>
                Math.floor(10000000 + Math.random() * 90000000).toString();
            let orderID;
            let isUnique = false;

            while (!isUnique) {
                orderID = `${randomAlpha()}${randomNum()}`;
                const existingOrder = await mongoose.models.Order.findOne({
                    orderID: orderID,
                });
                if (!existingOrder) {
                    isUnique = true;
                }
            }
            return orderID;
        };

        this.orderID = await generateUniqueOrderID();
    }
    next();
});

const Order = mongoose.model("Order", OrderSchema);

module.exports = Order;