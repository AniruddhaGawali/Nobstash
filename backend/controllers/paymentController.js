const { sendEvent } = require('./sseController');
const Transaction = require('../models/Transaction');
const Balance = require('../models/Balance');
const Notification = require('../models/Notification');
const Razorpay = require('razorpay');
const shortid = require('shortid');
const crypto = require('crypto');
const User = require('../models/User');
const Charges = require('../models/Charges');
const SmartCollect = require('../models/SmartCollect');
const axios = require('axios');
const { Bank } = require('../models/Kyc');
const { encrypt, decrypt, decryptEmail, decryptPhone } = require('../utils/cryptoUtils');
const CryptoJS = require('crypto-js');
require('dotenv').config();

const key_id = process.env.RAZORPAY_KEY_ID;
const key_secret = process.env.RAZORPAY_KEY_SECRET;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
const secretKey = process.env.BALANCE_HASH_KEY;

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

function createHash(data) {
  return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
}

exports.createOrder = async (req, res) => {
  const { amount, currency, userID: userId } = req.body;
  const options = {
    amount: amount * 100,
    currency,
    receipt: shortid.generate(),
    notes: {
      collection: 'Transaction',
    }
  };

  try {
    const response = await razorpay.orders.create(options);
    if (response) {
      const transaction = new Transaction({
        userId,
        date: new Date(),
        particulars: 'Deposit',
        amount: parseInt(amount),
        razorId: response.id,
        status: 'invalid',
      });

      await transaction.save();
    }
    res.json({
      _id: response._id,
      id: response.id,
      currency: response.currency,
      amount: response.amount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error });
  }
};

const createSmartCollectAccount = async (user, smartCollect = null) => {
  try {
    // Decrypt email and phone
    const decryptedEmail = decryptEmail(user.email);
    const decryptedPhone = decryptPhone(user.phone);

    // Step 1: Generate a customer ID using the Razorpay API
    const customerData = {
      name: user.userName,
      contact: decryptedPhone,
      email: decryptedEmail,
      fail_existing: "0",
      notes: {
        collection: 'Transaction',
      },
    };

    const customerResponse = await axios.post(
      'https://api.razorpay.com/v1/customers',
      customerData,
      {
        auth: {
          username: process.env.RAZORPAY_KEY_ID,
          password: process.env.RAZORPAY_KEY_SECRET,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const customer_id = customerResponse.data.id; // Extract customer_id from the response

    // Step 2: Use the customer_id to create a virtual account
    const customerDetails = {
      receivers: {
        types: ["bank_account"],
      },
      customer_id, // Use the generated customer_id
      notes: {
        created_for: "Smart Collect",
      },
    };

    const response = await axios.post(
      'https://api.razorpay.com/v1/virtual_accounts',
      customerDetails,
      {
        auth: {
          username: process.env.RAZORPAY_KEY_ID,
          password: process.env.RAZORPAY_KEY_SECRET,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.id) {
      if (smartCollect) {
        // Update existing SmartCollect record
        smartCollect.virtualAccountId = response.data.id;
        smartCollect.customerId = customer_id; // Use the generated customer_id
        smartCollect.receivers = response.data.receivers;
        smartCollect.notes = response.data.notes;
        smartCollect.createdAt = response.data.created_at;
        await smartCollect.save();
        return smartCollect;
      } else {
        // Create a new SmartCollect record
        const newSmartCollect = new SmartCollect({
          user: user._id,
          virtualAccountId: response.data.id,
          customerId: customer_id, // Use the generated customer_id
          receivers: response.data.receivers,
          notes: response.data.notes,
          createdAt: response.data.created_at,
        });

        await newSmartCollect.save();
        return newSmartCollect;
      }
    }
  } catch (error) {
    console.error('Error creating Razorpay virtual account:', error.response?.data || error.message);
  }
};

exports.getSmartCollect = async (req, res) => {
  try {
    const updatedAt = new Date();
    let smartCollect = await SmartCollect.findOne({ user: req.body.userID }).populate('user');

    // If no balance found, return 404
    if (!smartCollect) {
      return res.status(404).send('Not found');
    }

    // Fetch the virtual account status from Razorpay
    const razorpayResponse = await axios.get(
      `https://api.razorpay.com/v1/virtual_accounts/${smartCollect.virtualAccountId}`,
      {
        auth: {
          username: key_id,
          password: key_secret,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    // If virtual account is closed, recreate it
    if (razorpayResponse.data.closed_at !== null) {
      smartCollect = await createSmartCollectAccount(smartCollect.user, smartCollect);
    }

    res.status(200).json({ status: 'success', smartCollect });
  } catch (error) {
    console.error(error.message);
    res.status(500).send(error.message);
  }
};

exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const hash = crypto
    .createHmac('sha256', key_secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (hash === razorpay_signature) {
    try {
      res.json({ status: 'success' });
    } catch (error) {
      console.error('error  ' + error);
      res.status(500).json({ status: 'failed', error: error.message });
    }
  } else {
    res.status(400).json({ status: 'failed' });
  }
};

exports.getBalance = async (req, res) => {
  try {
    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId: req.body.userID });

    // If no balance found, create a new entry with zero balance
    if (!balance) {
      balance = new Balance({
        userId: req.body.userID,
        updatedAt,
        amount: 0,
        hash: createHash(req.body.userID.toString() + "0" + updatedAt.toISOString()),
      });

      await balance.save();
    }

    const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());

    if (balance.hash !== hash) {
      // Quarentine user or smth...
      return res.status(405).send('Hash verification failed');
    }

    res.status(200).json({ status: 'success', balance: balance.amount });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

const updatedTransactions = (transactions) => {
  // If transactions is not an array, make it an array
  const transactionsArray = Array.isArray(transactions)
    ? transactions
    : [transactions];

  // Process the array of transactions
  const updatedArray = transactionsArray
    .map((transaction) => {
      switch (transaction.status) {
        case 'created':
          transaction.status = 'pending';
          break;
        case 'authorized':
          transaction.status = 'pending';
          break;
        case 'captured':
          transaction.status = 'completed';
          break;
        case 'refund_failed':
          transaction.status = 'refund failed';
          break;
        case 'invalid':
          return null; // Mark invalid transactions to be filtered out
        default:
          break;
      }
      const { razorId, ...transactionWithoutRazorId } = transaction.toObject();
      return transactionWithoutRazorId;
    })
    .filter((transaction) => transaction !== null);

  // If the input was a single object, return a single object
  return Array.isArray(transactions) ? updatedArray : updatedArray[0];
};

exports.getTransactions = async (req, res) => {
  const userId = req.body.userID;

  if (!userId) {
    return res.status(400).json({ status: 'failed', message: 'Invalid user' });
  }

  try {
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });

    // Process transactions
    const updatedTransaction = updatedTransactions(transactions);

    res.json({ status: 'success', transactions: updatedTransaction });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'failed', error: error.message });
  }
};

exports.refund = async (req, res) => {
  const { _id, userID: userId } = req.body;

  try {
    // Find the transaction by _id
    let transaction = await Transaction.findOne({
      _id,
      particulars: 'Deposit',
      status: 'captured',
    });
    if (!transaction) {
      transaction = await Transaction.findOne({
        _id,
        particulars: 'Bank_Transfer',
        status: 'captured',
      });
      if (!transaction) {
        res.status(404).json({
          status: 'failed',
          message: 'Transaction not found',
          id: _id,
        });
      }
      const razorId = transaction.razorId; // Get the razorId from the transaction
      const amount = transaction.amount;
      const updatedAt = new Date();
      let balance = await Balance.findOne({ userId });
      if (balance) {
        const hash = createHash(
          balance.userId.toString() +
            balance.amount.toString() +
            balance.updatedAt.toISOString()
        );
        if (balance.hash !== hash) {
          // Quarentine user or smth...
          res.status(405).send('Hash verification failed');
        }
      }

      if (!balance || balance.amount < amount) {
        return res
          .status(201)
          .json({ status: 'ok', message: 'Insufficient Balance' });
      }

      let transactionFee = (amount * 0.01).toFixed(2);
      if (transactionFee >= 10) {
        transactionFee = 10;
      }
      const gst = (transactionFee * 0.18).toFixed(2);
      const refundableAmount = (amount - transactionFee - gst).toFixed(2);
      // Create a refund request
      let refundResponse;
      try {
        // console.log(razorId,refundableAmount)
        refundResponse = await razorpay.payments.refund(razorId, {
          amount: parseInt(refundableAmount * 100), // amount in paise
          notes: {
            collection: 'Transaction',
          },
        });
      } catch (error) {
        return res.status(500).json({
          status: 'failed',
          message: 'Refund failed',
          error: error.message,
        });
      }
      // const refundResponse = await razorpay.payments.refund(razorId, {
      //   amount: refundableAmount * 100, // amount in paise
      // });

      const initialBalance = balance ? balance.amount : 0;
      let newBalance = initialBalance - amount;

      if (balance) {
        balance.amount = newBalance;
        balance.updatedAt = updatedAt;
        balance.hash = createHash(
          userId.toString() + newBalance.toString() + updatedAt.toISOString()
        );
      } else {
        balance = new Balance({
          userId,
          updatedAt,
          amount: newBalance,
          hash: createHash(
            userId.toString() + newBalance.toString() + updatedAt.toISOString()
          ),
        });
      }

      await balance.save();

      transaction.status = 'refunding';
      transaction.save();

      sendEvent(userId, {
        type: 'new_transaction',
        data: {
          transaction: updatedTransactions(transaction),
          balance: newBalance,
        },
      });

      return res.json({ status: 'success', refund: refundResponse });
    }

    const razorId = transaction.razorId; // Get the razorId from the transaction
    const amount = transaction.amount;

    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId });

    if (balance) {
      const hash = createHash(
        balance.userId.toString() +
          balance.amount.toString() +
          balance.updatedAt.toISOString()
      );
      if (balance.hash !== hash) {
        // Quarentine user or smth...
        res.status(405).send('Hash verification failed');
      }
    }

    if (balance.amount < amount) {
      return res
        .status(201)
        .json({ status: 'ok', message: 'Insufficient Balance' });
    }

    const transactionFee = (amount * 0.02).toFixed(2);
    const gst = (transactionFee * 0.18).toFixed(2);
    const refundableAmount = (amount - transactionFee - gst).toFixed(2);

    // Create a refund request
    // console.log(razorId,refundableAmount)
    const refundResponse = await razorpay.payments.refund(razorId, {
      amount: parseInt(refundableAmount * 100), // amount in paise
      notes: {
        collection: 'Transaction',
      },
    });

    const initialBalance = balance ? balance.amount : 0;
    let newBalance = initialBalance;
    newBalance -= amount;

    if (balance) {
      balance.amount = newBalance;
      balance.updatedAt = updatedAt;
      balance.hash = createHash(
        userId.toString() + newBalance.toString() + updatedAt.toISOString()
      );
    } else {
      balance = new Balance({
        userId,
        updatedAt,
        amount: newBalance,
        hash: createHash(
          userId.toString() + newBalance.toString() + updatedAt.toISOString()
        ),
      });
    }

    await balance.save();

    transaction.status = 'refunding';
    transaction.save();

    sendEvent(userId, {
      type: 'new_transaction',
      data: {
        transaction: updatedTransactions(transaction),
        balance: newBalance,
      },
    });

    return res.json({ status: 'success', refund: refundResponse });
  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({ status: 'failed', message: error.message });
  }
};

exports.webhook = async (req, res) => {
  const secret = webhookSecret;
  const shasum = crypto.createHmac('sha256', secret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest('hex');
  // console.log("payment webhook entered");

  if (digest === req.headers['x-razorpay-signature']) {
    const event = req.body.event;
    const payload = req.body.payload;
    if (event == 'virtual_account.credited') {
      await handleVirtualAccountPayment(payload.payment.entity, 'created', res);
    }
    if (payload.payment.entity.notes.collection == 'Transaction' 
          || payload.payment.entity.method == 'bank_transfer' 
          || payload.refund?.entity.notes.collection == 'Transaction' 
    ) {
    try {
      switch (event) {
        case 'payment.authorized':
          await handlePaymentStatus(payload.payment.entity, 'authorized', res);
          break;
        case 'payment.failed':
          await handlePaymentStatus(payload.payment.entity, 'failed', res);
          break;
        case 'payment.captured':
          await handlePaymentStatus(payload.payment.entity, 'captured', res);
          break;
        case 'refund.processed':
          await handleRefundStatus(payload.refund.entity, 'refunded', res);
          break;
        case 'refund.failed':
          await handleRefundStatus(payload.refund.entity, 'refund_failed', res);
          break;
        case 'refund.created':
          await handleRefundStatus(payload.refund.entity, 'refunding', res);
          break;
        case 'payment.dispute.created':
          await handlePaymentStatus(payload.dispute.entity, 'authorized', res);
          break;
        case 'payment.dispute.won':
          await handlePaymentStatus(payload.dispute.entity, 'captured', res);
          break;
        case 'payment.dispute.lost':
          await handlePaymentStatus(payload.dispute.entity, 'failed', res);
          break;
        default:
          // console.log(`Unhandled event: ${event}`);
          break;
      }
      res.status(200).json({ status: 'ok' });
    } catch (error) {
      console.error('Error handling webhook:', error);
      res.status(500).json({ status: 'error', message: error.message });
    }
    }
  } else {
    res.status(400).json({ status: 'failed', message: 'Invalid signature' });
  }
};

async function handlePaymentStatus(payment, status, res) {
  try {
    const {
      id: razorpay_payment_id,
      order_id: razorpay_order_id,
      amount,
    } = payment;
    const transaction = await Transaction.findOne({
      $or: [{ razorId: razorpay_order_id }, { razorId: razorpay_payment_id }],
    });

    if (!transaction) {
      throw new Error( `Transaction with Razor ID not found , id:${razorpay_payment_id}`);
    }

    const userId = transaction.userId;

    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId });

    if (balance) {
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());
      if (balance.hash !== hash) {
        // Quarentine user or smth...
        res.status(405).send('Hash verification failed');
      }
    }

    const initialBalance = balance ? balance.amount : 0;
    let newBalance = initialBalance;

    if (status === 'captured' && !transaction?.balanceCredited) {
      newBalance += amount / 100; // amount is in paise

      if (balance) {
        balance.amount = newBalance;
        balance.updatedAt = updatedAt;
        balance.hash = createHash(userId.toString() + newBalance.toString() + updatedAt.toISOString());
      } else {
        balance = new Balance({
          userId,
          updatedAt,
          amount: newBalance,
          hash: createHash(userId.toString() + newBalance.toString() + updatedAt.toISOString()),
        });
      }

      await balance.save();

      const notification = new Notification({
        userId,
        message: `Rs.${amount / 100}/- added to your balance`,
        title: `Balance added successfully`,
        type: `transaction`
      });
      await notification.save();

      transaction.initialBalance = initialBalance;
      transaction.balanceAfter = newBalance;
      transaction.razorId = payment.id;
      transaction.paymentMethod = payment.method;
      transaction.balanceCredited = true;
      transaction.status = status;
    }
    if (
      transaction.status !== 'captured' &&
      transaction.status !== 'refunded'
    ) {
      transaction.status = status;
    }
    await transaction.save();

    if (status === 'captured') {
      
    } else if (status === 'failed') {
      const notification = new Notification({
        userId,
        message: `Your transaction worth Rs.${amount/100}/- failed. Raise a ticket with this transaction id: ${transaction._id} for further support`,
        title: `Payment failed`,
        type: `transaction`
      });
      await notification.save();
    }

    sendEvent(userId, {
      type: 'new_transaction',
      data: {
        transaction: updatedTransactions(transaction),
        balance: newBalance,
      },
    });
  } catch (error) {
    console.error('Error handling payment status:', error);
    throw error;
  }
}

async function handleRefundStatus(refund, status, res) {
  try {
    const { payment_id: razorpay_payment_id, amount } = refund;
    const transaction = await Transaction.findOne({
      razorId: razorpay_payment_id,
    });
    if (!transaction) {
      throw new Error(`Transaction with Razor ID not found`);
    }
    const userId = transaction.userId;

    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId });

    if (balance) {
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());
      if (balance.hash !== hash) {
        // Quarentine user or smth...
        return res.status(405).send('Hash verification failed');
      }
    }

    const initialBalance = balance ? balance.amount : 0;
    let newBalance = initialBalance;

    if (status === 'refund_failed') {
      newBalance += amount / 100; // amount is in paise

      if (balance) {
        balance.amount = newBalance;
        balance.updatedAt = updatedAt;
        balance.hash = createHash(
          userId.toString() + newBalance.toString() + updatedAt.toISOString()
        );
      } else {
        balance = new Balance({
          userId,
          updatedAt,
          amount: newBalance,
          hash: createHash(
            userId.toString() + newBalance.toString() + updatedAt.toISOString()
          ),
        });
      }

      await balance.save();
    }
    if (transaction.status !== 'refunded') {
      transaction.status = status;
    }

    if (status === 'refunded') {
      transaction.status = status;
      const notification = new Notification({
        userId,
        message: `Rs.${amount / 100}/- refunded to your source`,
        title: `Balance Refunded Successfully`,
        type: `transaction`,
      });
      await notification.save();
    } else if (status === 'refund_failed') {
      const notification = new Notification({
        userId,
        message: `Your refund of Rs.${
          amount / 100
        }/- failed. Raise a ticket with this transaction id: ${
          transaction._id
        } for further support.`,
        title: `Refund failed`,
        type: `transaction`,
      });
      await notification.save();
    }
    await transaction.save();

    sendEvent(userId, {
      type: 'new_transaction',
      data: {
        transaction: updatedTransactions(transaction),
        balance: newBalance,
      },
    });
  } catch (error) {
    console.error('Error handling refund status:', error);
    throw error;
  }
}
async function handleVirtualAccountPayment(payment, status, res) {
  try {
    const { id: razorpay_payment_id, customer_id } = payment;
    const transaction = await Transaction.findOne({
      $or: [{ razorId: razorpay_payment_id }],
    });

    if (!transaction) {
      // const cust_Id = customer_id;
      const method = payment.method;
      const amount = payment.amount;
      const status = payment.status;
      const smart = await SmartCollect.findOne({ customerId: customer_id });
      const userId = smart.user;

      const updatedAt = new Date();
      let balance = await Balance.findOne({ userId });

      if (balance) {
        const hash = createHash(
          balance.userId.toString() +
            balance.amount.toString() +
            balance.updatedAt.toISOString()
        );
        if (balance.hash !== hash) {
          // Quarentine user or smth...
          res.status(405).send('Hash verification failed');
        }
      }

      const initialBalance = balance ? balance.amount : 0;
      let newBalance = initialBalance;

      if (status === 'captured') {
        newBalance += amount / 100; // amount is in paise

        const transaction = new Transaction({
          userId: userId,
          date: new Date(),
          particulars: 'Bank_Transfer',
          amount: parseInt(amount / 100),
          balanceAfter: newBalance,
          razorId: razorpay_payment_id,
          status: status,
          paymentMethod: method,
          balanceCredited: true,
        });
        await transaction.save();
        // console.log("transaction")

        if (balance) {
          balance.amount = newBalance;
          balance.updatedAt = updatedAt;
          balance.hash = createHash(
            userId.toString() + newBalance.toString() + updatedAt.toISOString()
          );
        } else {
          balance = new Balance({
            userId,
            updatedAt,
            amount: newBalance,
            hash: createHash(
              userId.toString() +
                newBalance.toString() +
                updatedAt.toISOString()
            ),
          });
        }

        await balance.save();
        // console.log("balance")
      }

      if (status === 'captured') {
        const notification = new Notification({
          userId,
          message: `Rs.${amount / 100}/- added to your balance`,
          title: `Balance added successfully`,
          type: `transaction`,
        });
        await notification.save();
      }
      const transaction = await Transaction.findOne({
        $or: [{ razorId: razorpay_payment_id }],
      });
      newBalance = transaction.balanceAfter;
      transaction.status = 'completed';
      // console.log(transaction)
      sendEvent(userId, {
        type: 'new_transaction',
        data: {
          transaction: transaction,
          balance: newBalance,
        },
      });
    }
  } catch (error) {
    console.error('Error handling payment status:', error);
    throw error;
  }
}

const debit = async (req, res) => {
  try {
    const updatedAt = new Date();
    const {
      userID,
      amount,
      particulars = 'Debit',
      razorId = createHash(
        req.body.userID.toString() +
          req.body.amount.toString() +
          updatedAt.toISOString()
      ),
    } = req.body;

    if (amount < 0) {
      return { status: 404, message: 'Amount must be more than 0' };
    }

    let balance = await Balance.findOne({ userId: userID });

    if (balance) {
      const hash = createHash(
        balance.userId.toString() +
          balance.amount.toString() +
          balance.updatedAt.toISOString()
      );
      if (balance.hash !== hash) {
        // Quarantine user or something...
        return { status: 405, message: 'Hash verification failed' };
      }
    } else {
      balance = new Balance({
        userId: userID,
        updatedAt,
        amount: 0,
        hash: createHash(userID.toString() + '0' + updatedAt.toISOString()),
      });
    }

    if (balance.amount < amount) {
      return { status: 400, message: 'Insufficient Balance' };
    }

    const initialBalance = balance.amount;
    const balanceAfter = initialBalance - Number(amount);

    balance.amount = balanceAfter;
    balance.updatedAt = updatedAt;
    balance.hash = createHash(
      userID.toString() + balanceAfter.toString() + updatedAt.toISOString()
    );
    await balance.save();

    const transaction = new Transaction({
      userId: userID,
      amount,
      date: updatedAt,
      initialBalance,
      balanceAfter,
      status: 'captured',
      particulars,
      razorId,
      paymentMethod: 'Balance',
    });

    await transaction.save();

    const notification = new Notification({
      userId: userID,
      message: `Rs.${amount}/- debited to your balance for reason: ${particulars} with ID: ${razorId}`,
      title: `Balance Debited`,
      type: `transaction`,
    });
    await notification.save();

    return { status: 200, message: 'success' ,transaction};
  } catch (error) {
    console.log(error);
    return { status: 500, message: error.message };
  }
};

const credit = async (req, res) => {
  try {
    const updatedAt = new Date();
    const {
      userID,
      amount,
      particulars = 'Credit',
      razorId = createHash(
        req.body.userID.toString() +
          req.body.amount.toString() +
          updatedAt.toISOString()
      ),
    } = req.body;

    if (amount <= 0) {
      return { status: 404, message: 'Amount must be more than 0' };
    }

    let balance = await Balance.findOne({ userId: userID });

    if (balance) {
      const hash = createHash(
        balance.userId.toString() +
          balance.amount.toString() +
          balance.updatedAt.toISOString()
      );
      if (balance.hash !== hash) {
        // Quarantine user or something...
        return { status: 405, message: 'Hash verification failed' };
      }
    } else {
      balance = new Balance({
        userId: userID,
        updatedAt,
        amount: 0,
        hash: createHash(userID.toString() + '0' + updatedAt.toISOString()),
      });
    }

    const initialBalance = balance.amount;
    const balanceAfter = initialBalance + Number(amount);

    balance.amount = balanceAfter;
    balance.updatedAt = updatedAt;
    balance.hash = createHash(
      userID.toString() + balanceAfter.toString() + updatedAt.toISOString()
    );
    await balance.save();

    const transaction = new Transaction({
      userId: userID,
      amount,
      date: updatedAt,
      initialBalance,
      balanceAfter,
      status: 'refunded',
      particulars,
      razorId,
      paymentMethod: 'Balance',
    });

    await transaction.save();

    const notification = new Notification({
      userId: userID,
      message: `Rs.${amount}/- credited to your balance for reason: ${particulars} with ID: ${razorId}`,
      title: `Balance Credited`,
      type: `transaction`,
    });
    await notification.save();

    return { status: 200, message: 'success',transaction };
  } catch (error) {
    return { status: 500, message: error.message };
  }
};

exports.findUserbalance = async (req, res) => {
  try {
    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId: req.params.id });

    // If no balance found, create a new entry with zero balance
    if (!balance) {
      balance = new Balance({
        userId: req.params.id,
        updatedAt,
        amount: 0,
        hash: createHash(
          req.params.id.toString() + '0' + updatedAt.toISOString()
        ),
      });

      await balance.save();
    }

    const hash = createHash(
      balance.userId.toString() +
        balance.amount.toString() +
        balance.updatedAt.toISOString()
    );
    if (balance.hash !== hash) {
      // Quarentine user or smth...
      return res.status(405).send('Hash verification failed');
    }

    res.status(200).json({ status: 'success', balance: balance.amount });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

exports.creditUserBalance = async (req, res) => {
  try {
    const { id, amount, userID } = req.body;

    const isAdmin = await User.findById(userID).select('isAdmin');

    if (!isAdmin) return res.status(404).send({ error: 'Not Authorized' });

    const c = await credit({
      body: {
        userID: id,
        amount: amount,
      },
    });

    if (c.status === 200) {
      return res.status(200).send({ message: 'Amount credited successfully' });
    } else {
      return res.status(400).send({ error: 'Error in crediting amount' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.debitUserBalance = async (req, res) => {
  try {
    const { id, amount, userID } = req.body;

    const isAdmin = await User.findById(userID).select('isAdmin');

    if (!isAdmin) return res.status(404).send({ error: 'Not Authorized' });

    const d = await debit({
      body: {
        userID: id,
        amount: amount,
      },
    });

    if (d.status === 200) {
      return res.status(200).send({ message: 'Amount debited successfully' });
    } else {
      return res.status(400).send({ error: 'Error in debiting amount' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Internal server error' });
  }
};

exports.withdraw = async (req, res) => {
  try {
    const { amount, userID: userId } = req.body;

    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId });

    const withdrawalCharge = await Charges.findOne({
      type: 'Balance withdrawal charge',
    });

    if (balance) {
      const hash = createHash(
        balance.userId.toString() +
          balance.amount.toString() +
          balance.updatedAt.toISOString()
      );
      if (balance.hash !== hash) {
        // Quarentine user or smth...
        res.status(405).send('Hash verification failed');
      }
    }

    if (balance.amount < +amount + +withdrawalCharge.charge) {
      return res
        .status(201)
        .json({ status: 'ok', message: 'Insufficient Balance' });
    }

    const payoutResult = await sendMoney({
      userID: userId,
      amount: amount,
      purpose: 'withdraw',
      narration: 'balance withdraw requested by user',
    });

    if (payoutResult.status !== 200) {
      // console.log(payoutResult.message);
      return res.status(payoutResult.status).json(payoutResult.message);
    }

    const initialBalance = balance ? balance.amount : 0;
    let newBalance = initialBalance;
    newBalance -= amount;

    if (balance) {
      balance.amount = newBalance;
      balance.updatedAt = updatedAt;
      balance.hash = createHash(
        userId.toString() + newBalance.toString() + updatedAt.toISOString()
      );
    } else {
      balance = new Balance({
        userId,
        updatedAt,
        amount: newBalance,
        hash: createHash(
          userId.toString() + newBalance.toString() + updatedAt.toISOString()
        ),
      });
    }

    await balance.save();

    const transaction = new Transaction({
      userId,
      date: new Date(),
      particulars: 'Withdrawal',
      amount: parseInt(amount),
      razorId: payoutResult.id,
      status: 'refunded',
    });

    sendEvent(userId, {
      type: 'new_transaction',
      data: {
        transaction: updatedTransactions(transaction),
        balance: newBalance,
      },
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send({ error: 'Internal server error' });
  }
};

async function sendMoney({
  userID,
  amount,
  purpose,
  reference_id = new Date().toISOString(),
  narration,
}) {
  try {
    const bank = await Bank.findOne({ user: userID });
    if (!bank) {
      throw new Error('Bank details not found for the user');
    }

    bank.ifsc = decrypt(bank.ifsc);
    bank.account_number = decrypt(bank.account_number);
    bank.response = JSON.parse(decrypt(bank.response));

    let fund_account_id = bank.razor_fund_account_id;
    if (!bank.razor_fund_account_id) {
      fund_account_id = generateRazorpayFundAccountId(userID);
    }

    const payload = {
      account_number: process.env.RAZORPAY_SENDER_ACCOUNT_NUMBER,
      fund_account_id,
      amount: amount * 100,
      currency: 'INR',
      mode: 'IMPS',
      purpose: purpose,
      queue_if_low_balance: false,
      reference_id: reference_id,
      narration: narration,
      notes: {
        notes_key_1: 'Some note',
        notes_key_2: 'Another note',
      },
    };
    // console.log(payload);
    const response = await axios.post(
      'https://api.razorpay.com/v1/payouts',
      payload,
      {
        auth: {
          username: key_id,
          password: key_secret,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    // console.log(response);

    return {
      status: response.status,
      data: response.data,
    };
  } catch (error) {
    console.error('Error sending money:', error.response.data);
    throw new Error('Money transfer failed');
  }
}

async function generateRazorpayFundAccountId(userID) {
  try {
    const bank = await Bank.findOne({ user: userID });
    if (!bank) {
      throw new Error('Bank details not found for the user');
    }

    if (bank.kycStatus == 'INCOMPLETE') {
      throw new Error('kYC incomplete');
    }

    if (bank.razor_fund_account_id) {
      return bank.razor_fund_account_id;
    }

    const razor_contact_id = await createRazorpayContact(userID);

    const fundAccountPayload = {
      contact_id: razor_contact_id,
      account_type: 'bank_account',
      bank_account: {
        name: JSON.parse(decrypt(bank.response))?.data?.name_at_bank,
        ifsc: decrypt(bank.ifsc),
        account_number: decrypt(bank.account_number),
      },
    };

    const fundAccountResponse = await axios.post(
      'https://api.razorpay.com/v1/fund_accounts',
      fundAccountPayload,
      {
        auth: {
          username: key_id,
          password: key_secret,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    bank.razor_fund_account_id = fundAccountResponse.data.id;
    await bank.save();

    return bank.razor_fund_account_id;
  } catch (error) {
    console.error('Error generating Razorpay fund account ID:', error.message);
    throw new Error('Failed to generate Razorpay fund account ID');
  }
}

async function createRazorpayContact(userID) {
  try {
    const user = await User.findById(userID);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.razor_contact_id) {
      return user.razor_contact_id;
    }

    const contactPayload = {
      name: user.userName,
      email: decryptEmail(user.email),
      contact: decryptPhone(user.phone),
      type: 'employee',
      reference_id: 'Your Reference ID',
      notes: {
        notes_key_1: 'Some note',
        notes_key_2: 'Another note',
      },
    };

    const contactResponse = await axios.post(
      'https://api.razorpay.com/v1/contacts',
      contactPayload,
      {
        auth: {
          username: key_id,
          password: key_secret,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    user.razor_contact_id = contactResponse.data.id;
    await user.save();

    return user.razor_contact_id;
  } catch (error) {
    console.error('Error creating Razorpay contact:', error.message);
    throw new Error('Failed to create Razorpay contact');
  }
}

exports.sendMoney = sendMoney;
exports.credit = credit;
exports.debit = debit;
exports.createSmartCollectAccount = createSmartCollectAccount;