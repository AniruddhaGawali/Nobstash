const PromotionProduct = require('../models/PromotionProduct');
const AppointmentProduct = require('../models/AppointmentProduct');
const ConsultationCoupon = require('../models/ConsultationCoupon');
const ObjectId = require('mongoose').Types.ObjectId;
const mongoose = require("mongoose");

const Cart = require('../models/Cart');
const { debit, credit } = require('./paymentController');

exports.getPromotionsByConsultantId = async (req, res) => {
  const consultantId = req.params.consultantId;

  try {
    // Find the cart(s) with the given consultantId
    const carts = await Cart.find({ consultantId: consultantId })
      .where('promotions')
      .ne(null)
      .populate({ path: 'promotions' }) // Populate promotions
      .populate({ path: 'userId', select: 'userName profileImage UserId' }) // Populate user
      .select('promotions userId') // Only select promotions field
      .exec();

    // Merge all promotions into a single array and attach the cart ID to each promotion
    const allPromotions = carts.reduce((acc, cart) => {
      const promotionsWithCartId = cart.promotions
        .filter((promotion) => promotion.consultantStatus === 'waiting')
        .map((promotion) => ({
          ...promotion.toObject(), // Convert Mongoose document to plain object
          cartId: cart._id, // Attach cart ID to each promotion
          user: cart.userId,
        }));
      return acc.concat(promotionsWithCartId); // Accumulate the promotions
    }, []);

    res.status(200).json(allPromotions);
  } catch (error) {
    console.error('Error fetching promotions:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getPromotionsByConsultantIdByCart = async (req, res) => {
  const consultantId = req.params.consultantId;
  console.log(req.params)

  try {
    // Find the cart(s) with the given consultantId
    const carts = await Cart.find({ consultantId: consultantId })
      .where('promotions')
      .ne(null)
      .populate({ path: 'promotions' }) // Populate promotions
      .populate({ path: 'appointment' })
      .populate({ path: 'userId', select: 'userName profileImage UserId' }) // Populate user
      .exec();
    console.log(carts)
    res.status(200).json(carts);
  } catch (error) {
    console.error('Error fetching promotions:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getPromotionById = async (req, res) => {
  const promotionId = req.params.promotionId;
  const cartId = req.query.cartId;

  try {
    // Find the promotion with the given promotionId
    let promotion = await PromotionProduct.findById(promotionId).exec();

    const cart = await Cart.findById(cartId)
      .where('promotions')
      .ne(null)
      .populate({ path: 'userId', select: 'userName profileImage UserId' })
      .select('userId')
      .exec();

    promotion = { ...promotion.toObject(), cartId: cartId, user: cart.userId };
    console.log(cart, promotion)
    res.status(200).json(promotion);
  } catch (error) {
    console.error('Error fetching promotion:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAppointmentByConsultantId = async (req, res) => {
  const consultantId = req.params.consultantId;
  try {
    // Find all appointments for the given consultant
    const cart = await Cart.find({ consultantId: consultantId })
      .where('appointment')
      .ne(null)
      .populate('appointment')
      .populate({ path: 'userId', select: 'userName profileImage UserId' })
      .select('appointment userId')
      .exec();

    console.log('cart', cart);

    // Filter out appointments where consultantStatus is 'approved'
    const allAppointments = cart.reduce((acc, cart) => {
      if (cart.appointment.consultantStatus === 'waiting') {
        const appointmentWithCartId = {
          ...cart.appointment.toObject(),
          cartId: cart._id,
          user: cart.userId,
        };
        acc.push(appointmentWithCartId);
      }
      return acc;
    }, []);

    res.status(200).json(allAppointments);
  } catch (error) {
    console.error('Error fetching promotion templates:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAppointmentById = async (req, res) => {
  const appointmentId = req.params.appointmentId;
  const cartId = req.query.cartId;

  console.log(req.params, req.query);

  try {
    // Find the appointment with the given appointmentId
    let appointment = await AppointmentProduct.findById(appointmentId).exec();

    const cart = await Cart.findById(cartId)
      .where('appointment')
      .ne(null)
      .populate({ path: 'userId', select: 'userName profileImage UserId' })
      .select('userId')
      .exec();

    appointment = {
      ...appointment.toObject(),
      cartId: cartId,
      user: cart.userId,
    };

    res.status(200).json(appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateStatusOfPromotion = async (req, res) => {
  const { promotionId, status, scheduledDate,  remarks, userId,requestFee} = req.body;
  console.log(req.body)
  try {
    // Find the promotion with the given promotionId
    const promo = await PromotionProduct.findOne({ _id: promotionId });
    if(status==="approved" && (promo.consultantStatus === "waiting")){
    const promotion = await PromotionProduct.findOneAndUpdate(
      { _id: promotionId },
      { consultantStatus: status, scheduledDate: scheduledDate , remarks: remarks},
      { new: true }
    ).exec();
    console.log(promotion, req.body);
    res.status(200).json(promotion);
    }
    if(status==="reschedule" && (promo.consultantStatus === "waiting")){
    const promotion = await PromotionProduct.findOneAndUpdate(
      { _id: promotionId },
      { consultantStatus: status, RescheduledDate: scheduledDate, remarks: remarks},
      { new: true }
    ).exec();
    console.log(promotion, req.body);
    res.status(200).json(promotion);
    }
    if(status==="rejected" && (promo.consultantStatus === "waiting" )){
      const promotion = await PromotionProduct.findOneAndUpdate(
        { _id: promotionId },
        { consultantStatus: status, scheduledDate: scheduledDate , remarks: remarks},
        { new: true }
      ).exec();
      console.log(promotion, req.body);
      const creditResult = await credit({
        body: {
          userID: new ObjectId(userId),
          amount: promotion.price*requestFee/100,
          particulars: "Promotion Rejected",
          razorId: promotion.cartID,
        },
      });
  
      if (creditResult.status !== 200) {
        return res
          .status(creditResult.status)
          .json(creditResult.message);
      }

      const update = await Cart.findOneAndUpdate(
        { cartID: promotion.cartID },
        {
          $push: {
            refund: {
              for: "promotion",
              productID: promotion.productID,
              amount: promotion.price*requestFee/100,
              transaction: creditResult.transaction._id,
              updatedAt: Date.now(),
            }
          },
        },
        { new: true }
      ).exec();

      res.status(200).json(promotion);
    }
    
  } catch (error) {
    console.error('Error updating promotion status:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateStatusOfAppointment = async (req, res) => {
  const { appointmentId, status, scheduledDate, remarks, userId,requestFee} = req.body;
    console.log(req.body)
  try {
    const app = await AppointmentProduct.findOne({ _id: appointmentId });
    // Find the appointment with the given appointmentId
    if(status==="approved" && (app.consultantStatus === "waiting")){
      const appointment = await AppointmentProduct.findOneAndUpdate(
        { _id: appointmentId },
        { consultantStatus: status, scheduledDate: scheduledDate, remarks: remarks },
        { new: true }
      ).exec();
      console.log(appointment, req.body);
      res.status(200).json(appointment);
      }
      if(status==="reschedule" && (app.consultantStatus === "waiting")){
      const appointment = await AppointmentProduct.findOneAndUpdate(
        { _id: appointmentId },
        { consultantStatus: status, RescheduledDate: scheduledDate, remarks: remarks },
        { new: true }
      ).exec();
      console.log(appointment, req.body);
      res.status(200).json(appointment);
      }
      if(status==="rejected" && (app.consultantStatus === "waiting")){
        const appointment = await AppointmentProduct.findOneAndUpdate(
          { _id: appointmentId },
          { consultantStatus: status, scheduledDate: scheduledDate, remarks: remarks },
          { new: true }
        ).exec();
        console.log(appointment, req.body);
        const creditResult = await credit({
          body: {
            userID: new ObjectId(userId),
            amount: appointment.price*requestFee/100,
            particulars: "Appointment Rejected",
            razorId: appointment.cartID,
          },
        });
    
        if (creditResult.status !== 200) {
          return res
            .status(creditResult.status)
            .json(creditResult.message);
        }
        const update = await Cart.findOneAndUpdate(
          { cartID: appointment.cartID },
          {
            $push: {
              refund: {
                for: "appointment",
                productID: appointment.productID,
                amount: appointment.price*requestFee/100,
                transaction: creditResult.transaction._id,
                updatedAt: Date.now(),
              }
            },
          },
          { new: true }
        ).exec();
        res.status(200).json(appointment);
      }
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: error.message });
  }
};
exports.updateAppointment = async (req, res) => {
  const { appointmentId, status} = req.body;
    console.log(req.body)
  try {
    const app = await AppointmentProduct.findOne({ _id: appointmentId });
    // Find the appointment with the given appointmentId
    if(status==="closed" && (app.consultantStatus === "completed")){
      const appointment = await AppointmentProduct.findOneAndUpdate(
        { _id: appointmentId },
        { consultantStatus: status },
        { new: true }
      ).exec();
      console.log(appointment, req.body);
      res.status(200).json(appointment);
      }
      if(status==="closed" && (app.consultantStatus === "completed")){
      const appointment = await AppointmentProduct.findOneAndUpdate(
        { _id: appointmentId },
        { consultantStatus: status },
        { new: true }
      ).exec();
      console.log(appointment, req.body);
      res.status(200).json(appointment);
      }
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: error.message });
  }
};
exports.updatePromotion = async (req, res) => {
  const { promotionId, status} = req.body;
    console.log(req.body)
  try {
    const promo = await PromotionProduct.findOne({ _id: promotionId });
    console.log(promo)

    // Find the appointment with the given appointmentId
    if(status==="closed" && (promo.consultantStatus === "completed")){
      const promotion = await PromotionProduct.findOneAndUpdate(
        { _id: promotionId },
        { consultantStatus: status },
        { new: true }
      ).exec();
      console.log(promotion, req.body);
      res.status(200).json(promotion);
      }
    if(status==="completed" && (promo.consultantStatus === "closed")){
      const promotion = await PromotionProduct.findOneAndUpdate(
        { _id: promotionId },
        { consultantStatus: status },
        { new: true }
      ).exec();
      console.log(promotion, req.body);
      res.status(200).json(promotion);
      }
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.rejectPromotion = async (req, res) => {
  console.log(req.params.Id,req.params.cartId);
  const Id = req.params.Id;
  const cartId = req.params.cartId;
  try {
    // Find the appointment with the given appointmentId
    const promotion = await PromotionProduct.findOneAndUpdate(
      { _id: Id },
      { consultantStatus: "cancelled"},
      { new: true }
    ).exec();
    console.log(promotion, req.params.Id);
    // res.status(200).json(promotion);
    const carts = await Cart.find({_id:cartId})
      .populate({ path: 'promotions' }) // Populate promotions
      .populate({ path: 'appointment' }) // Populate appointments
      .populate({
        path: 'consultantId',
        select: 'userName profileImage UserId',
      }).exec();

    res.status(200).json(carts);
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.rejectAppointment = async (req, res) => {
  const Id = req.params.Id;
  const cartId = req.params.cartId;

  try {
    // Find the appointment with the given appointmentId
    const app = await AppointmentProduct.findOne({ _id: Id });

    if(app.consultantStatus==="reschedule"){
      const appointment = await AppointmentProduct.findOneAndUpdate(
        { _id: Id },
        { consultantStatus: "cancelled"},
        { new: true }
      ).exec();
      console.log(appointment, req.body);
      // res.status(200).json(appointment);
      const carts = await Cart.find({_id:cartId})
        .populate({ path: 'promotions' }) // Populate promotions
        .populate({ path: 'appointment' }) // Populate appointments
        .populate({
          path: 'consultantId',
          select: 'userName profileImage UserId',
        }).exec();

    const creditResult = await credit({
      body: {
        userID: carts[0].userId,
        amount: appointment.price*carts[0].consultRequestFee/100,
        particulars: "Appointment Cancelled",
        razorId: carts[0].cartID,
      },
    });

    if (creditResult.status !== 200) {
      return res
        .status(creditResult.status)
        .json(creditResult.message);
    }
    const update = await Cart.findOneAndUpdate(
      { cartID: appointment.cartID },
      {
        $push: {
          refund: {
            for: "appointment",
            productID: appointment.productID,
            amount: appointment.price*carts[0].consultRequestFee/100,
            transaction: creditResult.transaction._id,
            updatedAt: Date.now(),
          }
        },
      },
      { new: true }
    ).exec();
    console.log(carts[0], typeof(carts[0]),update);
    res.status(200).json(carts);
    }
    else{
    res.status(500).json({ message: "already cancelled" });
    }
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAppointmentOrderByConsultantId = async (req, res) => {
  const consultantId = req.params.consultantId;
  try {
    // Find all appointments for the given consultant
    const cart = await Cart.find({
      consultantId: consultantId,
      status: 'completed',
    })
      .where('appointment')
      .ne(null)
      .populate('appointment')
      .populate({ path: 'userId', select: 'userName profileImage UserId' })
      .select('appointment userId status')
      .exec();

    console.log('cart', cart);

    // Filter out appointments where consultantStatus is 'approved'
    const allAppointments = cart.reduce((acc, cart) => {
      if (cart.appointment.consultantStatus == 'approved') {
        const appointmentWithCartId = {
          ...cart.appointment.toObject(),
          cartId: cart._id,
          user: cart.userId,
        };
        acc.push(appointmentWithCartId);
      }
      return acc;
    }, []);

    res.status(200).json(allAppointments);
  } catch (error) {
    console.error('Error fetching promotion templates:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getPromotionsOrderByConsultantId = async (req, res) => {
  const consultantId = req.params.consultantId;

  try {
    // Find the cart(s) with the given consultantId
    const carts = await Cart.find({
      consultantId: consultantId,
      status: 'completed',
    })
      .populate({ path: 'promotions' }) // Populate promotions
      .populate({ path: 'userId', select: 'userName profileImage UserId' }) // Populate user
      .select('promotions userId') // Only select promotions field
      .exec();

    // Merge all promotions into a single array and attach the cart ID to each promotion
    const allPromotions = carts.reduce((acc, cart) => {
      const promotionsWithCartId = cart.promotions
        .filter((promotion) => promotion.consultantStatus === 'approved')
        .map((promotion) => ({
          ...promotion.toObject(), // Convert Mongoose document to plain object
          cartId: cart._id, // Attach cart ID to each promotion
          user: cart.userId,
        }));
      return acc.concat(promotionsWithCartId); // Accumulate the promotions
    }, []);

    res.status(200).json(allPromotions);
  } catch (error) {
    console.error('Error fetching promotions:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAllCartsOfUser = async (req, res) => {
  const userId = req.params.userId;

  try {
    // Find the cart(s) with the given userId
    const carts = await Cart.find({ userId: userId })
      .populate({ path: 'promotions' }) // Populate promotions
      .populate({ path: 'appointment' }) // Populate appointments
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      })
      .populate({
        path: 'consultantId',
        select: 'userName profileImage UserId',
      }).exec();
      carts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(carts);
  } catch (error) {
    console.error('Error fetching carts:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.payForCart = async (req, res) => {
  const cartId = req.params.cartId;

  try {
    const cart = await Cart.findOne({
      _id: cartId,
      status: 'created', // Cart status should be 'created'
    })
      .populate('promotions') // Populate all promotions
      .populate('appointment') // Populate the appointment
      .exec();

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Check the status of each promotion
    const allPromotionsApproved = cart.promotions
      ? cart.promotions.every(
          (promotion) => promotion.consultantStatus === 'approved'
        )
      : true;

    // Check the status of the appointment
    const appointmentApproved = cart.appointment
      ? cart.appointment.consultantStatus === 'approved'
      : true;

    if (!allPromotionsApproved || !appointmentApproved) {
      return res.status(400).json({
        message: 'All promotions and appointment must be approved',
      });
    }

    // Calculate the total amount to be paid
    let totalAmount = 0;
    if (cart.promotions) {
      totalAmount += cart.promotions.reduce(
        (acc, promotion) => acc + promotion.price * promotion.maxQuantity,
        0
      );
    }
    console.log('Total amount:', totalAmount);

    if (cart.appointment) {
      totalAmount += cart.appointment.price;
    }

    console.log('Total amount:', totalAmount);

    // Debit the user's account
    const result = await debit({
      body: {
        userID: cart.userId,
        amount: totalAmount,
        particulars: `Payment for Cart ${cartId}`,
      },
    });

    if (result.status === 200) {
      const cart = await Cart.findOneAndUpdate(
        { _id: cartId },
        { status: 'completed' },
        { new: true }
      ).exec();

      return res.status(200).json(cart);
    } else {
      console.error('Error paying for cart:', result);
      return res.status(400).json({
        cart,
        message: 'Payment failed for cart',
      });
    }
  } catch (error) {
    console.error('Error paying for cart:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.rejectCart = async (req, res) => {
  const cartId = req.params.cartId;

  try {
    const cart = await Cart.findOneAndUpdate(
      { _id: cartId },
      { status: 'rejected' },
      { new: true }
    ).exec();

    res.status(200).json(cart);
  } catch (error) {
    console.error('Error rejecting cart:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.payForAppointment = async (req, res) => {
  const id = req.params.id;
  const coupon =req.params.coupon;
  console.log(id, coupon);
  let totalAmount=0, newStatus="appointment",couponLatest;

  try {
    const cart = await Cart.findOne({
      _id: id, // Cart status should be 'created'
    }).populate('promotions')
      .populate('appointment') // Populate the appointment
      .exec();
      console.log(cart);

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Check the status of the appointment
    const appointmentApproved = cart?.appointment
      ? (cart.appointment.consultantStatus === 'approved' || cart.appointment.consultantStatus === 'reschedule')
      : false;

    if (!appointmentApproved) {
      return res.status(400).json({
        message: 'Appointment must be approved to complete order',
      });
    }

    
    if(coupon!=="undefined"){
    const appCoupon = await ConsultationCoupon.findOne({_id: coupon,});
      console.log(appCoupon,appCoupon.userId.toString(),cart.consultantId.toString());
      if(appCoupon.userId.toString()===cart.consultantId.toString() && appCoupon.status==="active"){
        totalAmount= cart.appointment.price 
        - ((cart.appointment.price* cart.consultRequestFee/100)
        -(cart?.refund?.find(item=>item.for==="appointment")?.amount ||0 ))
                    -(coupon ? cart.appointment.price*appCoupon?.appointment?.discount/100 : 0);
        console.log('Total amount:', totalAmount);
      }else{
        console.error('Error paying for appointment:', result);
        return res.status(400).json({message: 'Coupon is invalid'});
      }
    };

    if(coupon==="undefined"){
      totalAmount= cart.appointment.price 
      - ((cart.appointment.price* cart.consultRequestFee/100)
      -(cart?.refund?.find(item=>item.for==="appointment")?.amount ||0 ));
      console.log('Total amount:', totalAmount);
    }

    const result = await debit({
      body: {
        userID: cart.userId,
        amount: totalAmount,
        particulars: `Payment for Appointment`,
        razorId: cart.cartID,
      },
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.message);
    }

    if (coupon && typeof coupon === 'string' && coupon.length === 24) {
      couponLatest = new ObjectId(coupon);
    }
    console.log('newStatus', newStatus,couponLatest,typeof coupon,coupon,coupon.length);
    // console.log('newStatus', totalbAmount);

    const appointment = await AppointmentProduct.findOneAndUpdate(
      { _id: cart.appointment._id },
      { consultantStatus: "completed", },
      { new: true }
      ).exec();


    if (result.status === 200) {
      const cart = await Cart.findOneAndUpdate(
        { _id: id },
        {
          status: newStatus,
          $push: {
            paid: {
              for: "appointment",
              amount: totalAmount,
              transaction: result.transaction._id,
              updatedAt: Date.now(),
            }
          },
          'coupons.appointment':  couponLatest // Convert string to ObjectId
        },
        { new: true }
      ).populate({ path: 'consultantId', select: 'userName profileImage UserId' })
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      })
      .populate('promotions')
      .populate('appointment').exec();
      console.log('cart', cart);

      return res.status(200).json(cart);
    } else {
      console.error('Error paying for cart:', result);
      return res.status(400).json({
        cart,
        message: 'Payment failed for cart',
      });
    }

  } catch (error) {
    console.error('Error paying for cart:', error);
    res.status(500).json({ message: error.message });
  }
};



exports.payForPromotions = async (req, res) => {
  const id = req.params.id;
  const coupon =req.params.coupon;
  console.log(id, coupon);
  let totalAmount=0, newStatus="promotions",couponLatest;

  try {
    const cart = await Cart.findOne({
      _id: id, // Cart status should be 'created'
    }).populate('promotions')
      .populate('appointment') // Populate the appointment
      .exec();
      console.log(cart);

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const waitingPrommotions=cart.promotions.filter(item=>item.consultantStatus==="waiting");

    const approvedPromotions= cart.promotions.filter(item=>item.consultantStatus==="approved");
    const sumOfApprovedPromotions= approvedPromotions.reduce((acc, item) => acc + item.price, 0);
    console.log(waitingPrommotions, approvedPromotions, sumOfApprovedPromotions)
    // Check the status of the appointment
    const proceed = waitingPrommotions.length===0 ? true : false;

    if (!proceed) {
      return res.status(400).json({
        message: 'There are few promotions waiting for confirmation. You can able to make payment after confirmation',
      });
    }
    const sumOfRefunds = cart?.refund?.filter(item=> item.for==="promotion")
              .reduce( (accumulator, currentValue) => accumulator + (currentValue.amount || 0),0);

    
    if(coupon!=="undefined"){
      const proCoupon = await ConsultationCoupon.findOne({_id: coupon,});
      let disc= proCoupon.promotion.offer.split(" ")[1];
      let discQty=parseInt(approvedPromotions.length/(parseInt(disc)+1));

      const sortedPromotions= approvedPromotions.sort((a,b)=> a.price - b.price);
      const discPromo=sortedPromotions.slice(0,discQty);
      let totalDiscount = discPromo.reduce((acc, cur) => acc + (cur.price || 0), 0);


      console.log(proCoupon,proCoupon.userId.toString(),cart.consultantId.toString());
      if(proCoupon.userId.toString()===cart.consultantId.toString() && proCoupon.status==="active"){
        totalAmount= sumOfApprovedPromotions - (sumOfApprovedPromotions* cart.consultRequestFee/100)
                    -(coupon ? totalDiscount : 0);
                    console.log(sortedPromotions,"sortedPromotions")
        console.log('Total amount:', totalAmount, sumOfApprovedPromotions, disc, discQty,discPromo,totalDiscount);
      }else{
        console.error('Error paying for promotions:', result);
        return res.status(400).json({message: 'Coupon is invalid'});
      }
    };

    if(coupon==="undefined"){
      totalAmount= sumOfApprovedPromotions - (sumOfApprovedPromotions* cart.consultRequestFee/100);
      console.log('Total amount:', totalAmount);
    }

    const result = await debit({
      body: {
        userID: cart.userId,
        amount: totalAmount,
        particulars: `Payment for Promotions`,
        razorId: cart.cartID,
      },
    });
    if (result.status !== 200) {
      return res.status(result.status).json(result.message);
    }

    if (coupon && typeof coupon === 'string' && coupon.length === 24) {
      couponLatest = new ObjectId(coupon);
    }
    console.log('newStatus', newStatus,couponLatest,typeof coupon,coupon,coupon.length);
    // console.log('newStatus', totalbAmount);

    for(i=0; i<approvedPromotions.length; i++){
      const promotion = await PromotionProduct.findOneAndUpdate(
        { _id: approvedPromotions[i]._id },
        { consultantStatus: "completed", },
        { new: true }
        ).exec();
    };
    

    if (result.status === 200) {
      const cart = await Cart.findOneAndUpdate(
        { _id: id },
        {
          status: newStatus,
          $push: {
            paid: {
              for: "promotion",
              amount: totalAmount,
              transaction: result.transaction._id,
              updatedAt: Date.now(),
            }
          },
          'coupons.promotion':  couponLatest // Convert string to ObjectId
        },
        { new: true }
      ).populate({ path: 'consultantId', select: 'userName profileImage UserId' })
      .populate({
        path: 'coupons.promotion'
      })
      .populate({
        path: 'coupons.appointment'
      })
      .populate('promotions')
      .populate('appointment').exec();
      console.log('cart', cart);

      return res.status(200).json(cart);
    } else {
      console.error('Error paying for cart:', result);
      return res.status(400).json({
        cart,
        message: 'Payment failed for cart',
      });
    }

  } catch (error) {
    console.error('Error paying for cart:', error);
    res.status(500).json({ message: error.message });
  }
};