const PromotionTemplate = require('../models/PromotionTemplate');
const AppointmentTemplate = require('../models/AppointmentTemplate');
const PromotionProduct = require('../models/PromotionProduct');
const AppointmentProduct = require('../models/AppointmentProduct');
const Cart = require('../models/Cart');
const UserCart = require('../models/UserCart');
const User = require('../models/User');
const { debit } = require("./paymentController");
const { credit } = require("./earningController");
const { ObjectId } = require('mongodb');
const Consultant = require("../models/Consultant");
const { encrypt, decrypt } = require('../utils/cryptoUtils');
const Balance = require('../models/Balance');
const crypto = require('crypto');
const Charges = require("../models/Charges");

const secretKey = process.env.BALANCE_HASH_KEY;


function createHash(data) {
  return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
}

exports.getConsultantsByUserIdParams = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id)
    const consultants = await Consultant.findOne({
      userId: id,
    }).select("-v");
    res.status(200).json(consultants);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.getOTP = async(req, res) =>{
  try {
    const { cartId } = req.params;
    console.log(cartId)
    const order = await Cart.findOne({
      _id: cartId,
    }).populate('promotions').populate('appointment');
    console.log(order)
    if(!order){
    return  res.status(500).json({ message: "order not found" });
    }
    if(req.body.userID!==order.userId.toString())
    {
    return  res.status(500).json({ message: "not authenticated" });
    }
    const otpsPro=order?.promotions?.flatMap(item => ({ id: item._id, otp: decrypt(item?.otp) }));
    const otpsApp=[{ id: order?.appointment?._id, otp: decrypt(order?.appointment?.otp) }];
    const totalOtps=[otpsPro,otpsApp];

    res.status(200).json(totalOtps);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.promotionOTP = async(req, res) =>{
  try {
    const { id,otp } = req.params;
    console.log(id)
    const promotionProduct = await PromotionProduct.findOne({productID: id,});
    console.log(promotionProduct)
    if(!promotionProduct){
      return  res.status(500).json({ message: "Not found" });
    }
    if(promotionProduct.attempts<3){
      return  res.status(500).json({ message: "Too many wrong attempts" });
    }
    const cart = await Cart.findOne({ cartID: promotionProduct.cartID});
    // console.log(cart,cart.consultantId.toString(),req.body.userID)
    if(req.body.userID!==cart.consultantId.toString())
    {
      return  res.status(500).json({ message: "not authenticated" });
    }

    const otpsPro=decrypt(promotionProduct?.otp);
    console.log(otpsPro)

    if(otp===otpsPro && promotionProduct.payoutStatus!=="completed"){
      promotionProduct.consultantStatus="closed";
      promotionProduct.payoutStatus="completed";
      console.log("success")
      await promotionProduct.save();

      // ----------------Credit BALANCE AND ADD TRANSACTION SECTION START-----------------------
    let deductons=promotionProduct.price*promotionProduct?.fee/100 || 0;
    let netSettlementAmount=promotionProduct.price-deductons;
    const cred = await credit({
      body: {
        userID: new ObjectId(req.body.userID),
        amount: netSettlementAmount,
        particulars: "Consultation Settlement",
        razorId: promotionProduct.productID,
      },
    });
    if (cred.status !== 200) {
      return res.status(cred.status).json(cred.message);
    }
    // ----------------Credit BALANCE AND ADD TRANSACTION SECTION END-----------------------

      res.status(200).json({message: "OTP verified successfully" },);
    }else{
      promotionProduct.attempts-=1;
      await promotionProduct.save();
      return res.status(500).json({ message: `Wrong OTP, Attempts left: ${promotionProduct.attempts-2}` });
    }
  
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};

exports.appointmentOTP = async(req, res) =>{
  try {
    const { id,otp } = req.params;
    console.log(id,otp)
    const appProduct = await AppointmentProduct.findOne({productID: id,});
    console.log(appProduct)
    if(!appProduct){
      return  res.status(500).json({ message: "Not found" });
    }
    if(appProduct.attempts<3){
      return  res.status(500).json({ message: "Too many wrong attempts" });
    }
    const cart = await Cart.findOne({ cartID: appProduct.cartID});
    // console.log(cart,cart.consultantId.toString(),req.body.userID)
    if(req.body.userID!==cart.consultantId.toString())
    {
      return  res.status(500).json({ message: "not authenticated" });
    }

    const otpsPro=decrypt(appProduct?.otp);
    console.log(otpsPro)

    if(otp===otpsPro && appProduct.payoutStatus!=="completed"){
      appProduct.consultantStatus="closed";
      appProduct.payoutStatus="completed";
      console.log("success")
      await appProduct.save();

       // ----------------Credit BALANCE AND ADD TRANSACTION SECTION START-----------------------
    let deductons=appProduct.price*appProduct?.fee/100 || 0;
    let netSettlementAmount=appProduct.price-deductons;
    const cred = await credit({
      body: {
        userID: new ObjectId(req.body.userID),
        amount: netSettlementAmount,
        particulars: "Consultation Settlement",
        razorId: appProduct.productID,
      },
    });
    if (cred.status !== 200) {
      return res.status(cred.status).json(cred.message);
    }
    // ----------------DEBIT BALANCE AND ADD TRANSACTION SECTION END-----------------------

      res.status(200).json({message: "OTP verified successfully" },);
    }else{
      appProduct.attempts-=1;
      await appProduct.save();
      return res.status(500).json({ message: `Wrong OTP, Attempts left: ${appProduct.attempts-2}` });
    }
  
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
};


exports.finalizeCart = async (req, res) => {
  try {
    const { userID: userId, consultantId, cart, grandTotal, platformFee, consultRequestFee, consultRequestTime } = req.body;
    console.log(req.body)
    const user=await User.findById(userId).select('userConsultStatus');
    if(user.userConsultStatus.length>0){
      return res.status(500).json({ message: 'You cannot place a consultation request'});
    }
    console.log(user,"user")

    //////////////check for balance/////////////////

    let balance = await Balance.findOne({ userId: userId });

    if (balance) {
      const hash = createHash(
        balance.userId.toString() +
          balance.amount.toString() +
          balance.updatedAt.toISOString()
      );
      if (balance.hash !== hash) {
        // Quarantine user or something...
        return res.status(500).json({ message: 'Error fetching Balance'});
      }
    } else {
      balance = new Balance({
        userId: userId,
        updatedAt,
        amount: 0,
        hash: createHash(userId.toString() + '0' + updatedAt.toISOString()),
      });
    }

    if (balance?.amount < grandTotal*consultRequestFee/100) {
      return res.status(500).json({ message: 'Insufficient Balance please add funds'});
    }

    /////////////////balance check end///////////////////

    const charge = await Charges.findOne({ type: "Consultations_Service_Provider_Fee" });


    // Fetch PromotionTemplate and create PromotionProduct
    const promotionProducts = await Promise.all(
      cart?.promotions.map(async (promotion) => {
        const promotionTemplate = await PromotionTemplate.findById(promotion.parent);

        if (!promotionTemplate) {
          console.log(`Promotion template not found ${promotion.parent}`)
          // throw new Error('Promotion template not found');
        }
        if (promotionTemplate) {
          const promotionVar =promotionTemplate?.promotion?.find(p => p._id.equals(promotion.reference))
          console.log(promotionVar,`promotionVar`)
          if(!promotionVar){
            console.log(`Promotion Variant not found ${promotion.reference}`)
            // throw new Error('Promotion Variant not found');
          }
        // Create PromotionProduct from PromotionTemplate
        else{
        const newPromotionProduct = new PromotionProduct({
          title: promotionTemplate?.title,
          note: promotionTemplate?.note,
          type: promotionTemplate?.promotion?.find(p => p._id.equals(promotion.reference))?.type,
          price: promotionTemplate?.promotion?.find(p => p._id.equals(promotion.reference))?.price,
          maxQuantity: promotionTemplate?.promotion?.find(p => p._id.equals(promotion.reference))?.maxQuantity,
          cartID: cart?.CartID,
          reference: promotion.reference,
          scheduledDate: cart?.scheduledDate,
          documents: cart?.documents,
          comments: cart?.comments,
          consultantStatus: "waiting",
          otp: encrypt(String(Math.floor(1000 + Math.random() * 9000))),
          fee: charge?.charge
        });
          await newPromotionProduct.save();
          return newPromotionProduct._id;
      }
      } 
      })
    );

    // Fetch AppointmentTemplate and create AppointmentProduct
    let appointmentProduct = null;
    if (cart?.appointment?.parent) {
      const appointmentTemplate = await AppointmentTemplate.findById(cart.appointment.parent);

      if (!appointmentTemplate) {
        console.log(`Appointment template not found ${cart.appointment.parent}`)
        // throw new Error('Appointment template not found');
      }
      if (appointmentTemplate) {
        const appointmentVar = appointmentTemplate?.appointment?.find(a => a._id.equals(cart.appointment.reference));
        console.log(appointmentVar)
        if(!appointmentVar){
          console.log(`Appointment variant not found ${cart.appointment?.reference}`)
          // throw new Error('Appointment Variant not found');
        }
      

      // Create AppointmentProduct from AppointmentTemplate
      else{
      appointmentProduct = new AppointmentProduct({
        title: appointmentTemplate?.title,
        description: appointmentTemplate?.description,
        note: appointmentTemplate?.note,
        price: appointmentTemplate?.appointment?.find(a => a._id.equals(cart.appointment.reference))?.price,
        time: appointmentTemplate?.appointment?.find(a => a._id.equals(cart.appointment.reference))?.time,
        unit: appointmentTemplate?.appointment?.find(a => a._id.equals(cart.appointment.reference))?.unit,
        cartID: cart?.CartID,
        reference: cart.appointment.reference,
        scheduledDate: cart?.scheduledDate,
        documents: cart?.documents,
        comments: cart?.comments,
        consultantStatus: "waiting",
        otp: encrypt(String(Math.floor(1000 + Math.random() * 9000))),
        fee: charge?.charge
      });
      await appointmentProduct.save();
      }
      }
    }

    // ----------------DEBIT BALANCE AND ADD TRANSACTION SECTION START-----------------------
    const debitResult = await debit({
      body: {
        userID: userId,
        amount: grandTotal*consultRequestFee/100,
        particulars: "Consultation Requested",
        razorId: cart.CartID,
      },
    });
    if (debitResult.status !== 200) {
      return res.status(debitResult.status).json(debitResult.message);
    }
    // ----------------DEBIT BALANCE AND ADD TRANSACTION SECTION END-----------------------

    console.log(debitResult,cart.CartID,"debit")
    // Create a new cart with the generated product IDs
    const newCart = new Cart({
      userId,
      consultantId,
      promotions: promotionProducts.filter(item => item !== undefined),
      appointment: appointmentProduct?._id || null,
      coupons: cart?.coupons,
      cartID: cart?.CartID,
      status: "created",
      grandTotal: grandTotal,
      paid:[ {
          for: "cart",
          amount: ((grandTotal*consultRequestFee/100)+(grandTotal*platformFee/100)),
          transaction: debitResult.transaction._id,
          updatedAt: Date.now(),
        },],
      platformFee: platformFee,
      consultRequestFee: consultRequestFee,
      consultRequestTime: consultRequestTime,
      providerFee: charge?.charge
    });

    const resp =await newCart.save();
    console.log(resp,"carts")
    

    await UserCart.findByIdAndDelete(cart._id);
    res.status(201).json(newCart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error finalize cart', error });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const { userID: userId, consultantId } = req.body;
    console.log(consultantId,userId)

    let userCart = await UserCart.findOne({ userId, consultantId });
    userCart.promotions = [];
    userCart.appointment = null;
    userCart.coupons = {};
    userCart.comments = '';
    userCart.documents = '';
    userCart.scheduledDate = Date.now();
    userCart.updatedAt = Date.now();

      await userCart.save();
      console.log(userCart,"userCart")
      return res.status(201).json({ message: 'New cart created successfully', cart: userCart });
    
  }catch (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ message: 'Error updating cart', error });
  }
};

exports.updateCart = async (req, res) => {
  try {
    const { userID: userId, consultantId, cart } = req.body;
    console.log(cart)

    const user=await User.findById(userId).select('userConsultStatus');
    if(user.userConsultStatus.length>0){
      return res.status(500).json({ message: 'You cannot place a consultation request'});
    }
    console.log(user,"user")

    // Find the cart for the user and consultant
    let userCart = await UserCart.findOne({ userId, consultantId });

    // If the cart doesn't exist, create a new one
    if (!userCart) {
      userCart = new UserCart({
        userId,
        consultantId,
        promotions: cart.promotions || [],
        appointment: cart.appointment || null,
        coupons: cart.coupons || {},
        comments: cart.comments || '',
        documents: cart.documents || '',
        scheduledDate: cart.scheduledDate || Date.now(),
        updatedAt: Date.now(),
      });

      await userCart.save();

      return res.status(201).json({ message: 'New cart created successfully', cart: userCart });
    }

    // Update all the fields from the incoming cart if they exist
    if (cart.promotions) {
      userCart.promotions = cart.promotions;
    }

    if (cart.appointment) {
      userCart.appointment = cart.appointment;
    }

    if (cart.coupons) {
      userCart.coupons = cart.coupons;
    }

    if (cart.comments) {
      userCart.comments = cart.comments;
    }

    if (cart.documents) {
      userCart.documents = cart.documents;
    }

    if (cart.scheduledDate) {
      userCart.scheduledDate = cart.scheduledDate;
    }

    // Update the updatedAt field
    userCart.updatedAt = Date.now();

    // Save the updated cart back to the database
    await userCart.save();

    return res.status(200).json({ message: 'Cart updated successfully', cart: userCart });
  } catch (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ message: 'Error updating cart', error });
  }
};

exports.updateProductStatus = async (req, res) => {
  try {
    const { cartId, productId } = req.params;
    const { consultantStatus } = req.body;

    const cart = await Cart.findById(cartId);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const product = cart.products.id(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found in cart' });
    }

    product.consultantStatus = consultantStatus;
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error updating product status', error });
  }
};

exports.findCartsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const carts = await Cart.find({ userId });
    res.status(200).json(carts ?? []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching carts', error });
  }
};

// Find carts by consultantId
exports.findCartsByConsultantId = async (req, res) => {
  try {
    const { consultId } = req.params;

    const carts = await Cart.find({ consultId });
    res.status(200).json(carts ?? []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching carts', error });
  }
};

exports.findCartByUserIdAndConsultantId = async (req, res) => {
  try {
    const { userId, consultId } = req.params;

    // Fetch cart and populate related fields (promotions, appointment, coupons)
    const cart = await Cart.findOne({ userId, consultantId: consultId })
      .populate('promotions')
      .populate('appointment')
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Initialize total amount with appointment price
    let amount = cart.appointment?.price || 0;

    // Get all promotion prices
    const promotionPrices = cart.promotions.map(promo => promo.price);
    amount += promotionPrices.reduce((sum, price) => sum + price, 0);

    // Apply coupons
    const { coupons } = cart;
    if (coupons?.promotion) {
      const { offer } = coupons.promotion.promotion;
      const buyNumber = parseInt(offer?.split(' ')[1], 10); // Buy '2' Get 1 Free

      // Apply promotion coupon discount if applicable
      if (!isNaN(buyNumber) && promotionPrices.length > buyNumber) {
        // Calculate distinct promotions based on `reference`
        const distinctPromotions = Array.from(new Set(cart.promotions.map(promo => promo.reference)));

        // Find the least `distinctPromotions.length` prices in the original promotions
        const sortedPromotionPrices = [...promotionPrices].sort((a, b) => a - b);
        const leastPrices = sortedPromotionPrices.slice(0, distinctPromotions.length);

        // Subtract the total of the least prices
        const discount = leastPrices.reduce((sum, price) => sum + price, 0);
        amount -= discount;
      }
    }

    // Apply appointment coupon discount if applicable
    if (coupons?.appointment?.discount) {
      amount -= (cart.appointment.price * coupons.appointment.discount) / 100;
    }

    // Send response with cart details and the calculated total amount
    res.status(200).json({
      ...cart.toObject(),
      amount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching cart', error: error.message });
  }
};

exports.getUserCart = async (req, res) => {
  try{
    const { userID: userId } = req.body;
    const { consultantId } = req.params;

    // Find the cart for the user and consultant
    let userCart = await UserCart.findOne({ userId, consultantId }).populate({
      path: 'coupons',
      populate: [
        { path: 'promotion' },   // Populate the promotion field
        { path: 'appointment' }   // Populate the appointment field
      ]
    }).exec();

    if (!userCart) {
      userCart = new UserCart({
        userId,
        consultantId,
        promotions: [],
        appointment:  null,
        coupons: {},
        comments: '',
        documents: '',
        scheduledDate: Date.now(),
        updatedAt: Date.now(),
      });

      await userCart.save();

      return res.status(201).json({ message: 'New cart created successfully', cart: userCart });
      // return res.status(200).json({ message: 'Cart doesnt exist' });
    }
    return res.status(200).json({ message: 'Cart found', cart: userCart });
  } catch (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ message: 'Error updating cart', error });
  }
};
exports.getCart = async (req, res) => {
  try{
    const { userID } = req.body;
    const { id } = req.params;

    // Find the cart for the user and consultant
    const cart = await Cart.findOne({_id: id})
      .populate({ path: 'userId', select: 'userName profileImage' })
      .populate({ path: 'consultantId', select: 'userName profileImage UserId' })
      .populate('promotions')
      .populate('appointment')
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      });
      if(!cart){
        return res.status(500).json({ message: 'Order not found', error });
      }
      if(userID!==cart.userId._id.toString() && userID!==cart.consultantId._id.toString()){
        return res.status(500).json({ message: 'not authenticated', error });
      }
      return res.status(200).json({ message: 'Cart found', cart });
  } catch (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ message: 'Error updating cart', error });
  }
};
exports.getCartAdmin = async (req, res) => {
  try{
    const { userID } = req.body;
    const { id } = req.params;

    // Find the cart for the user and consultant
    const cart = await Cart.findOne({_id: id})
      .populate({ path: 'userId', select: 'userName profileImage' })
      .populate({ path: 'consultantId', select: 'userName profileImage UserId' })
      .populate('promotions')
      .populate('appointment')
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      });
    console.log(userID,cart.userId._id.toString(),cart.consultantId._id.toString(),cart.consultantId._id)
    if(!cart){
      return res.status(500).json({ message: 'Order not found', error });
    }

      return res.status(200).json({ message: 'Cart found', cart });
  } catch (error) {
    console.error('Error updating cart:', error);
    return res.status(500).json({ message: 'Error updating cart', error });
  }
};

exports.getAllPromotionsOfConsultant = async (req, res) => {
  try {
    const { userID } = req.body;

    const promotions = await Cart.find({ consultantId: userID })
      .select('promotions') // Only select the promotions field
      .populate({
        path: 'promotions.reference', // Populate the promotion references
      })
      .exec();

    const allPromotions = promotions
      .map((cart) => cart.promotions) // Extract promotions from each cart
      .flat();

    console.log(promotions, userID);

    res.status(200).json(allPromotions ?? []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching promotions', error });
  }
};

exports.getPromotionProducts = async (req, res) => {
  try {
    const { userID } = req.body;

    const promotions = await PromotionProduct.find();

    console.log(promotions, userID);

    res.status(200).json(promotions ?? []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching promotions', error });
  }
};

exports.getAppointmentProducts = async (req, res) => {
  try {
    const { userID } = req.body;

    const appointments = await AppointmentProduct.find();

    console.log(appointments, userID);

    res.status(200).json(appointments ?? []);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching appointments', error });
  }
};
exports.getPromotion = async (req, res) => {
  try {
    const { userID } = req.body;
    const id = req.params.id;

    const promo = await PromotionProduct.find({ _id: id });

    console.log(promo, userID);

    res.status(200).json(promo[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching appointments', error });
  }
};

exports.getAppointment = async (req, res) => {
  try {
    const { userID } = req.body;
    const id = req.params.id;

    const appointments = await AppointmentProduct.find({ _id: id });

    console.log(appointments, userID);

    res.status(200).json(appointments[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching appointments', error });
  }
};
