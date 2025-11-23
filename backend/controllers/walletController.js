const Transaction = require("../models/WalletTransaction");
const Balance = require("../models/WalletBalance");
const Notification = require("../models/Notification");
const { generatePDF } = require('../utils/generatePDF');
const { generateRandomId,generateInvoiceNumber } = require('../utils/idGenerator');
const Razorpay = require("razorpay");
const shortid = require("shortid");
const crypto = require("crypto");
require("dotenv").config();
const { sendEvent } = require("./sseWalletController");

const key_id = process.env.RAZORPAY_KEY_ID;
const key_secret = process.env.RAZORPAY_KEY_SECRET;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_WALLET_SECRET;
const secretKey = process.env.BALANCE_HASH_KEY;

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

function createHash(data) {
  return crypto.createHmac("sha256", secretKey).update(data).digest("hex");
}

exports.createOrder = async (req, res) => {
  const { amount, currency, userID: userId } = req.body;
  const gst = (amount * 0.18).toFixed(2);
  const transactionAmount = (+amount + +gst).toFixed(2);
  const options = {
    amount: transactionAmount * 100,
    currency,
    receipt: shortid.generate(),
    notes: {
      collection: "Wallet",
    }
  };

  try {
    const response = await razorpay.orders.create(options);
    if (response) {
      const transaction = new Transaction({
        userId,
        date: new Date(),
        particulars: "Coin purchase",
        amount: parseInt(amount / 10),
        razorId: response.id,
        status: "invalid",
      });      
      
      // TODO: remove this
      // transaction.invoiceID = generateInvoiceNumber("", new Date());
      // await generatePDF('walletTransaction', transaction)
      //   .then((result) => {
      //     transaction.invoice = result.url;
      //     //console.log(result.message, result.url,result);
      //   })
      //   .catch((error) => {
      //     console.error('Error generating PDF:', error);
      //   });
      // TODO: remove this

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

exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const hash = crypto
    .createHmac("sha256", key_secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (hash === razorpay_signature) {
    try {
      res.json({ status: "success" });
    } catch (error) {
      console.error("error  " + error);
      res.status(500).json({ status: "failed", error: error.message });
    }
  } else {
    res.status(400).json({ status: "failed" });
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

    res.status(200).json({ status: "success", balance: balance.amount });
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
        case "created":
          transaction.status = "pending";
          break;
        case "authorized":
          transaction.status = "pending";
          break;
        case "captured":
          transaction.status = "completed";
          break;
        case "refund_failed":
          transaction.status = "refund failed";
          break;
        case "invalid":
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
    return res.status(400).json({ status: "failed", message: "Invalid user" });
  }

  try {
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });

    // Process transactions
    const updatedTransaction = updatedTransactions(transactions);

    res.json({ status: "success", transactions: updatedTransaction });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "failed", error: error.message });
  }
};

exports.webhook = async (req, res) => {
  const secret = webhookSecret;
  const shasum = crypto.createHmac("sha256", secret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest("hex");

  if (digest === req.headers["x-razorpay-signature"]) {
    const event = req.body.event;
    const payload = req.body.payload;
    if (payload.payment.entity.notes.collection == 'Wallet') {
    try {
      switch (event) {
        case "payment.authorized":
          await handlePaymentStatus(payload.payment.entity, "authorized", res);
          break;
        case "payment.failed":
          await handlePaymentStatus(payload.payment.entity, "failed", res);
          break;
        case "payment.captured":
          await handlePaymentStatus(payload.payment.entity, "captured", res);
          break;
        case "payment.dispute.created":
          await handlePaymentStatus(payload.dispute.entity, "authorized", res);
          break;
        case "payment.dispute.won":
          await handlePaymentStatus(payload.dispute.entity, "captured", res);
          break;
        case "payment.dispute.lost":
          await handlePaymentStatus(payload.dispute.entity, "failed", res);
          break;
        default:
          console.error(`Unhandled event: ${event}`);
          break;
      }
      res.status(200).json({ status: "ok" });
    } catch (error) {
      console.error("Error handling webhook:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
    }
  } else {
    res.status(400).json({ status: "failed", message: "Invalid signature" });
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
      throw new Error(`Transaction with Razor ID not found , id:${razorpay_payment_id}`);
    }

    const userId = transaction.userId;

    const updatedAt = new Date();
    let balance = await Balance.findOne({ userId });

    if (balance) {
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());
      if (balance.hash !== hash) {
        // Quarentine user or smth...
        return res.status(405).send("Hash verification failed");
      }
    }

    const initialBalance = balance ? balance.amount : 0;
    let newBalance = initialBalance;

    if (status === "captured" && !transaction?.balanceCredited) {
      newBalance += (amount * 100) / (1000 * 118); // amount is in paise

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

      transaction.initialBalance = initialBalance;
      transaction.balanceAfter = newBalance;

      transaction.razorId = payment.id;
      transaction.invoiceID = generateInvoiceNumber("", new Date());
      transaction.balanceCredited= true;
      // await generatePDF('walletTransaction', transaction)
      //   .then((result) => {
      //     transaction.invoice = result.url;
      //     // console.log(result.message);
      //   })
      //   .catch((error) => {
      //     console.error('Error generating PDF:', error);
      //   });
    }

    transaction.status = status;
    await transaction.save();

    if (status === 'captured') {
      const notification = new Notification({
        userId,
        message: `Purchased ${(amount * 100) / (1000 * 118)} Nob Coins`,
        title: `Nob Coins Purchase`,
        type: `transaction`
      });
      await notification.save();
    } else if (status === 'failed') {
      const notification = new Notification({
        userId,
        message: `Your transaction of Rs.${amount / 100}/- to buy ${(amount * 100) / (1000 * 118)} Nob Coins is failed. Raise a ticket with this transaction id: ${transaction._id} for further support`,
        title: `Payment failed`,
        type: `transaction`
      });
      await notification.save();
    }

    sendEvent(userId, {
      type: "new_transaction",
      data: {
        transaction: updatedTransactions(transaction),
        balance: newBalance,
      },
    });
  } catch (error) {
    console.error("Error handling payment status:", error);
    throw error;
  }
}

const debit = async (req, res) => {
  try {
    const updatedAt = new Date();
    const {
      userID,
      amount,
      particulars = "Debit",
      razorId = createHash(req.body.userID.toString() + req.body.amount.toString() + updatedAt.toISOString()),
    } = req.body;
    
    if(amount < 0) {
      return { status: 404, message: "Amount must be more than 0" };
    }

    let balance = await Balance.findOne({ userId: userID });

    if (balance) {
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());
      if (balance.hash !== hash) {
        // Quarantine user or something...
        return { status: 405, message: 'Hash verification failed' };
      }
    } else {
      balance = new Balance({
        userId: userID,
        updatedAt,
        amount: 0,
        hash: createHash(userID.toString() + "0" + updatedAt.toISOString()),
      });
    }

    if (balance.amount < amount) {
      return { status: 400, message: "Insufficient Nob coins" };
    }

    const initialBalance = balance.amount;
    const balanceAfter = initialBalance - amount;

    balance.amount = balanceAfter;
    balance.updatedAt = updatedAt;
    balance.hash = createHash(userID.toString() + balanceAfter.toString() + updatedAt.toISOString());
    await balance.save();

    const transaction = new Transaction({
      userId: userID,
      amount,
      date: updatedAt,
      initialBalance,
      balanceAfter,
      status: "captured",
      particulars,
      razorId,
    });

    await transaction.save();

    const notification = new Notification({
      userId: userID,
      message: `${amount} Nob Coins debited from your wallet for " ${particulars} "`,
      title: `Nob Coins Debited`,
      type: `transaction`
    });
    await notification.save();
    
    return { status: 200, message: "success" };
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
      particulars = "Credit",
      razorId = createHash(req.body.userID.toString() + req.body.amount.toString() + updatedAt.toISOString()),
    } = req.body;

    if(amount < 0) {
      return { status: 404, message: "Amount must be more than 0" };
    }

    let balance = await Balance.findOne({ userId: userID });

    if (balance) {
      const hash = createHash(balance.userId.toString() + balance.amount.toString() + balance.updatedAt.toISOString());
      if (balance.hash !== hash) {
        // Quarantine user or something...
        return { status: 405, message: "Hash verification failed" };
      }
    } else {
      balance = new Balance({
        userId: userID,
        updatedAt,
        amount: 0,
        hash: createHash(userID.toString() + "0" + updatedAt.toISOString()),
      });
    }

    const initialBalance = balance.amount;
    const balanceAfter = initialBalance + amount;

    balance.amount = balanceAfter;
    balance.updatedAt = updatedAt;
    balance.hash = createHash(userID.toString() + balanceAfter.toString() + updatedAt.toISOString());
    await balance.save();

    const transaction = new Transaction({
      userId: userID,
      amount,
      date: updatedAt,
      initialBalance,
      balanceAfter,
      status: "refunded",
      particulars,
      razorId,
    });

    await transaction.save();

    const notification = new Notification({
      userId: userID,
      message: `${amount} Nob Coins credited to your wallet for " ${particulars} "`,
      title: `Nob Coins Credited`,
      type: `transaction`
    });
    await notification.save();

    return { status: 200, message: "success" };
  } catch (error) {
    return { status: 500, message: error.message };
  }
};

exports.getUserBalance = async (req, res) => {
  try {
    const updatedAt = new Date();
    const userId = req.params.id;

    let balance = await Balance.findOne({
      userId: userId,
    })
      .limit(1)
      .select("amount");

    if (!balance) {
      balance = new Balance({
        userId: userId,
        updatedAt,
        amount: 0,
        hash: createHash(userId.toString() + "0" + updatedAt.toISOString()),
      });
    }

    res.status(200).json({ status: "success", balance: balance.amount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: "failed", message: e.message });
  }
};

exports.updateUserBalance = async (req, res) => {
  try {
    const updatedAt = new Date();
    const { userId, amount } = req.body;

    let balance = await Balance.findOne({
      userId: userId,
    });

    if (!balance) {
      balance = new Balance({
        userId: userId,
        updatedAt,
        amount: 0,
        hash: createHash(userId.toString() + "0" + updatedAt.toISOString()),
      });
    }

    if (balance.amount === amount) {
      return res.status(200).json({ status: "success" });
    } else if (balance.amount < amount) {
      credit({
        body: {
          userID: userId,
          amount: amount - balance.amount,
        },
      }).then((response) => {
        if (response.status === 200) {
          res.status(200).json({ status: "success" });
        } else {
          res
            .status(response.status)
            .json({ status: "failed", message: response.message });
        }
      });
    } else {
      debit({
        body: {
          userID: userId,
          amount: balance.amount - amount,
        },
      }).then((response) => {
        if (response.status === 200) {
          res.status(200).json({ status: "success" });
        } else {
          res
            .status(response.status)
            .json({ status: "failed", message: response.message });
        }
      });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ status: "failed", message: e.message });
  }
};

exports.credit = credit;
exports.debit = debit;