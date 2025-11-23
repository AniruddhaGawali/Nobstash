const pdf = require("pdf-creator-node");
const fs = require("fs");
const {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} = require("firebase/storage");
const { app } = require("../middleware/firebaseConfig");
const { decryptPhone, decryptEmail } = require('../utils/cryptoUtils');
const { generateRandomId } = require('../utils/idGenerator');
const Invoice = require("../models/Invoice");
const WalletTransaction = require("../models/WalletTransaction");
const Bid = require("../models/Bid");
const User = require("../models/User");

const generatePDF = async (type, payload) => {
  try {
    let htmlContent = "";
    let fileName = "";
    let url = "";
    let invoiceData = {};

    switch (type) {
      case "walletTransaction":
        const transaction = payload;
        if (!transaction) {
          throw new Error("Transaction not found");
        }

        const user = await User.findOne({ _id: transaction.userId }, 'email phone userName');
        if (!user) {
          throw new Error("User not found");
        }

        // Generate HTML content based on the WalletTransaction model
        htmlContent = `
          <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            width: 210mm;
            height: 297mm;
            display: -webkit-box;
            display: -moz-box;
            display: -ms-flexbox;
            display: -webkit-flex;
            display: flex;
            -webkit-box-orient: vertical;
            -moz-box-orient: vertical;
            -webkit-flex-direction: column;
            flex-direction: column;
        }


        .invoice-container {
            width: 100%;
            height: 100%;
            border: 1px solid #ddd;
            display: -webkit-box;
            display: -moz-box;
            display: -ms-flexbox;
            display: -webkit-flex;
            display: flex;
            -webkit-box-orient: vertical;
            -moz-box-orient: vertical;
            -webkit-flex-direction: column;
            flex-direction: column;
            -webkit-box-pack: justify;
            -moz-box-pack: justify;
            -webkit-justify-content: space-between;
            justify-content: space-between; /* Ensures the footer stays at the bottom */
            -webkit-box-flex: 1;
            -moz-box-flex: 1;
            flex-grow: 1;
            padding: 20px;
        }

        .header {
            text-align: right;
        }

        .header h2 {
            margin: 0;
            font-size: 24px;
        }

        .company-details {
            margin-top: 40px;
            font-size: 14px;
            text-align: left;
        }

        .company-details p {
            margin: 0;
            line-height: 1.6;
        }

        .invoice-details {
            margin-top: 20px;
            font-size: 14px;
        }

        .invoice-details p {
            margin: 0;
            line-height: 1.6;
        }

        .for-details {
            margin-top: 40px;
            font-size: 14px;
        }

        .for-details p {
            margin: 0;
            line-height: 1.6;
        }

        .order-details {
            margin-top: 20px;
            font-size: 14px;
            text-align: right;
        }

        .order-details p {
            margin: 0;
            line-height: 1.6;
        }

        .items-table {
            margin-top: 40px;
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
            table-layout: fixed;
        }

        .items-table th, .items-table td {
            padding: 8px;
            border: 1px solid #ddd;
            text-align: left;
            word-wrap: break-word;
        }

        .items-table th {
            background-color: #f2f2f2;
        }

        .footer {
            display: -webkit-box;
            display: -moz-box;
            display: -ms-flexbox;
            display: -webkit-flex;
            display: flex;
            -webkit-box-pack: justify;
            -moz-box-pack: justify;
            -webkit-justify-content: space-between;
            justify-content: space-between;
            -webkit-box-align: center;
            -moz-box-align: center;
            -webkit-align-items: center;
            align-items: center;
            font-size: 12px;
            color: gray;
            padding-top: 40px; /* Adds some padding to avoid content squishing */
            margin-top: auto; /* Makes sure the footer stays at the bottom */
            width: 100%; 
            box-sizing: border-box;
        }

        .footer-left {
            display: -webkit-box;
            display: -moz-box;
            display: -ms-flexbox;
            display: -webkit-flex;
            display: flex;
            -webkit-box-align: center;
            -moz-box-align: center;
            -webkit-align-items: center;
            align-items: center;
        }

        .footer-left img {
            height: 35px;
            margin-right: 10px;
        }

        .footer-left span {
            font-weight: bold;
            font-size: 35px;
        }

        .footer-right {
            text-align: right;
        }

        .footer-right p {
            margin: 0;
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <h2>Invoice</h2>
        </div>
        <div class="company-details">
            <p><strong>OWNLY NOB STASH PRIVATE LIMITED</strong></p>
            <p>PAN: AAEC03929P</p>
            <p>GSTIN: 36AAEC03929P1ZU</p>
        </div>
        <div class="for-details">
            <p><strong>For</strong></p>
            <p>Username: ${user.userName}</p>
            <p>Email: ${decryptEmail(user.email)}</p>
            <p>Mob: ${decryptPhone(user.phone)}</p>
        </div>
        <div class="invoice-details">
            <p><strong>Invoice Number:</strong> ${transaction._id.toString()}</p>
            <p><strong>Invoice Date:</strong> ${transaction.date.toLocaleDateString()}</p>
        </div>
        <div class="order-details">
            <p><strong>Order ID:</strong> ${transaction.razorId}</p>
            <p><strong>Order Date:</strong> ${transaction.date}</p>
        </div>
        <table class="items-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Unit Price</th>
                    <th>Qty</th>
                    <th>Amount</th>
                    <th>GST</th>
                    <th>Total Amount</th>
                    <th>Current Wallet Balance</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Nob Coins</td>
                    <td>Rs.10/-</td>
                    <td>${transaction.amount / 10}</td>
                    <td>Rs.${transaction.amount}/-</td>
                    <td>Rs.${(transaction.amount * 0.18).toFixed(2)}/-</td>
                    <td>Rs.${(transaction.amount + +(transaction.amount * 0.18).toFixed(2)).toFixed(2)}/-</td>
                    <td>Rs.${transaction.balanceAfter || 0}/-</td>
                </tr>
            </tbody>
        </table>
        <div class="footer">
            <div class="footer-left">
                <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA24AAANuCAYAAABuUVpnAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAABkZSURBVHhe7dxJlhTHFkBB5V8Xy2df+UEUiIJqsonmurvZRKVpZDR+39PR5Xq9/gMAAEDX/17+CQAAQJRwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADECTcAAIA44QYAABAn3AAAAOKEGwAAQJxwAwAAiBNuAAAAccINAAAgTrgBAADEXa7X68ufANB3uVx+fbi+fcMuL38CwNRs3AAYxu/R9t2f/w4AsxJuAAAAccINgCG8t12zdQNgBcINAAAgTrgBkPfZVs3WDYDZCTcAAIA44QZA2q3bNFs3AGYm3AAAAOKEGwBZ927RbN0AmJVwAwAAiBNuACQ9uj2zdQNgRsINAAAgTrgBkPPs1szWDYDZCDcAAIA44QZAylbbMls3AGYi3AAAAOKEGwAZW2/JbN0AmIVwAwAAiBNuACTstR2zdQNgBsINAAAgTrgBcLq9t2K2bgCMTrgBAADECTcATnXUNszWDYCRCTcAAIA44QbAaY7egtm6ATAq4QYAABAn3AA4xVnbL1s3AEYk3AAAAOKEGwCHO3vrZesGwGiEGwAAQJxwA+BQlW2XrRsAIxFuAAAAccINgMPUtly2bgCMQrgBAADECTcADlHdbtm6ATAC4QYAABAn3ADYXX2rZesGQJ1wAwAAiBNuAOxqlG2WrRsAZcINAAAgTrgBsJvRtli2bgBUCTcAAIA44QbALkbdXtm6AVAk3AAAAOKEGwCbG31rZesGQI1wAwAAiBNuAGxqlm2VrRsAJcINAAAgTrgBsJnZtlS2bgBUCDcAAIA44QbAJmbdTtm6AVAg3AAAAOKEGwBPm30rZesGwNmEGwAAQJxwA+Apq2yjbN0AOJNwAwAAiBNuADxstS2UrRsAZxFuAAAAccINgIesun2ydQPgDMINAAAgTrgBcLfVt062bgAcTbgBAADECTcA7mLb9IPrAMCRhBsAAECccAPgZrZMr7keABxFuAEAAMQJNwBuYrv0NtcFgCMINwAAgDjhBsCnbJU+5voAsDfhBgAAECfcAPiQbdJtXCcA9iTcAAAA4oQbAO+yRbqP6wXAXoQbAABAnHAD4E22R49x3QDYg3ADAACIE24A/MXW6DmuHwBbE24AAABxwg2AV2yLtuE6ArAl4QYAABAn3AD4xZZoW64nAFsRbgAAAHHCDYB/2Q7tw3UFYAvCDQAAIE64AWArtDPXF4BnCTcAAIA44QawONugY7jOADxDuAEAAMQJN4CF2QIdy/UG4FHCDQAAIE64ASzK9uccrjsAjxBuAAAAccINYEG2Pudy/QG4l3ADAACIE24Ai7HtafA7AHAP4QYAABAn3AAWYsvT4vcA4FbCDQAAIE64ASzCdqfJ7wLALYQbAABAnHADWICtTpvfB4DPCDcAAIA44QYwOducMfidAPiIcAMAAIgTbgATs8UZi98LgPcINwAAgDjhBjAp25sx+d0AeItwAwAAiBNuABOytRmb3w+APwk3AACAOOEGMBnbmjn4HQH4nXADAACIE24AE7GlmYvfE4CfhBsAAECccAOYhO3MnPyuAHwn3AAAAOKEG8AEbGXm5vcFQLgBAADECTeAwdnGrMHvDLA24QYAABAn3AAGZguzFr83wLqEGwAAQJxwAxiU7cua/O4AaxJuAAAAccINYEC2Lmvz+wOsR7gBAADECTeAwdi28J37AGAtwg0AACBOuAEMxJaF37kfANYh3AAAAOKEG8AgbFd4i/sCYA3CDQAAIE64AQzAVoWPuD8A5ifcAAAA4oQbQJxtCrdwnwDMTbgBAADECTeAMFsU7uF+AZiXcAMAAIgTbgBRtic8wn0DMCfhBgAAECfcAIJsTXiG+wdgPsINAAAgTrgBxNiWsAX3EcBchBsAAECccAMIsSVhS+4ngHkINwAAgDjhBhBhO8Ie3FcAcxBuAAAAccINIMBWhD25vwDGJ9wAAADihBvAyWxDOIL7DGBswg0AACBOuAGcyBaEI7nfAMYl3AAAAOKEG8BJbD84g/sOYEzCDQAAIE64AZzA1oMzuf8AxiPcAAAA4oQbwMFsOyhwHwKMRbgBAADECTeAA9lyUOJ+BBiHcAMAAIgTbgAHsd2gyH0JMAbhBgAAECfcAA5gq0GZ+xOgT7gBAADECTeAndlmMAL3KUCbcAMAAIgTbgA7ssVgJO5XgC7hBgAAECfcAHZie8GI3LcATcINAAAgTrgB7MDWgpG5fwF6hBsAAECccAPYmG0FM3AfA7QINwAAgDjhBrAhWwpm4n4G6BBuAAAAccINYCO2E8zIfQ3QINwAAADihBvABmwlmJn7G+B8wg0AACBOuAE8yTaCFbjPAc4l3AAAAOKEG8ATbCFYifsd4DzCDQAAIE64ATzI9oEVue8BziHcAAAA4oQbwANsHViZ+x/geMINAAAgTrgB3Mm2ATwHAEcTbgAAAHHCDeAOtgzwH88DwHGEGwAAQJxwA7iR7QL8zXMBcAzhBgAAECfcAG5gqwDv83wA7E+4AQAAxAk3gE/YJsDnPCcA+xJuAAAAccIN4AO2CHA7zwvAfoQbAABAnHADeIftAdzPcwOwD+EGAAAQJ9wA3mBrAI/z/ABsT7gBAADECTeAP9gWwPM8RwDbEm4AAABxwg3gN7YEsB3PE8B2hBsAAECccAN4YTsA2/NcAWxDuAEAAMQJN4BvbAVgP54vgOcJNwAAgDjhBizPNgD25zkDeI5wAwAAiBNuwNJsAeA4njeAxwk3AACAOOEGLMv0H47nuQN4jHADAACIE27Akkz94TyeP4D7CTcAAIA44QYsx7Qfzuc5BLiPcAMAAIgTbsBSTPmhw/MIcDvhBgAAECfcgGWY7kOP5xLgNsINAAAgTrgBSzDVhy7PJ8DnhBsAAECccAOmZ5oPfZ5TgI8JNwAAgDjhBkzNFB/G4XkFeJ9wAwAAiBNuwLRM72E8nluAtwk3AACAOOEGTMnUHsbl+QX42+V69W4EAAAos3EDAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMRdrtfry58A9/n69asXCLCcL1++XF7+BDiMjRsAAECccAMeYtsGrMr7DziDcAMAAIgTbsDdTJuB1XkPAkcTbgAAAHHCDbiLKTPAD96HwJGEGwAAQJxwA25mugzwmvcicBThBgAAECfcgJuYKgO8zfsROIJwAwAAiBNuwKdMkwEAziXcgA+JNoDPeVcCexNuAAAAccINeJcJMsDtvDOBPQk3AACAOOEGvMnkGOB+3p3AXoQbAABAnHAD/mJiDPA471BgD8INAAAgTrgBr5gUAzzPuxTYmnADAACIE27ALybEANvxTgW2JNwAAADihBvwL5NhgO15twJbEW4AAABxwg0wEQbYkXcssAXhBgAAECfcYHEmwQD7864FniXcAAAA4oQbLMwEGOA43rnAM4QbAABAnHCDRZn8AhzPuxd4lHADAACIE26wIBNfgPN4BwOPEG4AAABxwg0WY9ILcD7vYuBewg0AACBOuMFCTHgBOryTgXsINwAAgDjhBosw2QXo8W4GbiXcAAAA4oQbLMBEF6DLOxq4hXADAACIE24wOZNcgD7vauAzwg0AACBOuMHETHABxuGdDXxEuAEAAMQJN5iUyS3AeLy7gfcINwAAgDjhBhMysQUYl3c48BbhBgAAECfcYDImtQDj8y4H/iTcAAAA4oQbTMSEFmAe3unA74QbAABAnHCDSZjMAszHux34SbgBAADECTeYgIkswLy844HvhBsAAECccIPBmcQCzM+7HhBuAAAAccINBmYCC7AO73xYm3ADAACIE24wKJNXgPV498O6hBsAAECccIMBmbgCrMs3ANYk3AAAAOKEGwzGpBUA3wJYj3ADAACIE24wEBNWAH7yTYC1CDcAAIA44QaDMFkF4E++DbAO4QYAABAn3GAAJqoAvMc3AtYg3AAAAOKEG8SZpALwGd8KmJ9wAwAAiBNuEGaCCsCtfDNgbsINAAAgTrhBlMkpAPfy7YB5CTcAAIA44QZBJqYAPMo3BOYk3AAAAOKEG8SYlALwLN8SmI9wAwAAiBNuEGJCCsBWfFNgLsINAAAgTrhBhMkoAFvzbYF5CDcAAIA44QYBJqIA7MU3BuYg3AAAAOKEG5zMJBSAvfnWwPiEGwAAQNzlejWAgbNcLhcPIACH+Xbuu7z8CQzGxg1OItoAALiVcAMAWIShIYxLuMEJfDgBALiHcAMAAIjzPycBAACIs3EDAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABA3OV6vb78CXP4+vWrmxoABvfly5fLy5/ANzZuAAAAccKNqdi2AcAcfNPhNeEGAAAQJ9wAAEiydYP/CDem4eUOAMCshBtTEG0AMCffePhBuAEAAMQJN4ZnEgcAc/OtB+EGAACQJ9wYmgkcAKzBN5/VCTcAAIA44cawTN4AYC2+/axMuAEAAMQJN4Zk4gYAa3IGYFXCDQAAIE64MRyTNgBYm7MAKxJuAAAAccKNoZiwAQDfOROwGuEGAAAQJ9wYhskaAPA7ZwNWItwAAADihBtDMFEDAN7ijMAqhBsAAECccCPPJA0A+IizAisQbgAAAHHCjTQTNADgFs4MzE64AQAAxAk3skzOAIB7ODswM+EGAAAQJ9xIMjEDAB7hDMGshBsAAECccCPHpAwAeIazBDMSbgAAAHHCjRQTMgBgC84UzEa4AQAAxAk3MkzGAIAtOVswE+EGAAAQJ9xIMBEDAPbgjMEshBsAAECccON0JmEAwJ6cNZiBcAMAAIgTbpzKBAwAOIIzB6MTbgAAAHHCjdOYfAEAR3L2YGTCDQAAIE64cQoTLwDgDM4gjEq4AQAAxAk3DmfSBQCcyVmEEQk3AACAOOHGoUy4AIACZxJGI9wAAADihBuHMdkCAEqcTRiJcAMAAIgTbhzCRAsAKHJGYRTCDQAAIE64sTuTLACgzFmFEQg3AACAOOHGrkywAIAROLNQJ9wAAADihBu7MbkCAEbi7EKZcAMAAIgTbuzCxAoAGJEzDFXCDQAAIE64sTmTKgBgZM4yFAk3AACAOOHGpkyoAIAZONNQI9wAAADihBubMZkCAGbibEOJcAMAAIgTbmzCRAoAmJEzDhXCDQAAIE648TSTKABgZs46FAg3AACAOOHGU0ygAIAVOPNwNuEGAAAQJ9x4mMkTALASZx/OJNwAAADihBsPMXECAFbkDMRZhBsAAECccONuJk0AwMqchTiDcAMAgDuJN44m3LiLlxQAABxPuAEAAMQJN25m2wYA8B9nI44k3AAA4EHijaMINwAAgDjhxk1MkwAA4DzCDQAAnmDAzRGEG5/yMgIAgHMJNz4k2gAAPufMxN6EGwAAQJxwAwCADdi6sSfhBgAAECfceJepEQAANAg33iTaAADu5wzFXi7Xq3uLv10uFzcGAMADvp2vLy9/wmZs3PiLaAMAeJyzFHsQbgAAAHHCjVdMiAAAnudMxdaEG6/4b7IBAJ7nTMXW/M9JAAAA4mzcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABAnHADAACIE24AAABxwg0AACBOuAEAAMQJNwAAgDjhBgAAECfcAAAA4oQbAABA2j///B8lCJqVKsic6wAAAABJRU5ErkJggg==" />
                <span>NOBSTASH</span>
            </div>
            <div class="footer-right">
                <p>This is a computer-generated invoice, no signature required.</p>
                <p>For more details contact: auctions@nobstash.com</p>
            </div>
        </div>
    </div>
</body>
</html>

        `;            
        fileName = `nob-coins_invoice_${transaction._id}.pdf`;

        // Save URL in the invoice field
        url = await uploadPDF(htmlContent, fileName);
        number =  transaction.invoiceID, 
        invoiceData = {
          url,
          reference: transaction._id,
          number,
          type: 'Nob coins purchase'
        };

        break;

      case "bid":
        // Existing bid PDF logic here
        const bid = await Bid.findById(payload);
        if (!bid) {
          throw new Error("Bid not found");
        }

        // Generate HTML content for the bid
        htmlContent = `
          <!DOCTYPE html>
          <html lang="en">
          <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Bid Report</title>
              <style>
                  body {
                      font-family: Arial, sans-serif;
                      padding: 20px;
                  }
                  h1 {
                      text-align: center;
                  }
                  table {
                      width: 100%;
                      border-collapse: collapse;
                  }
                  th, td {
                      padding: 10px;
                      border: 1px solid #ccc;
                  }
                  th {
                      background-color: #f4f4f4;
                  }
              </style>
          </head>
          <body>
              <h1>Bid Report</h1>
              <p>Date: ${bid.date.toLocaleDateString()}</p>
              <p>Bid Amount: Rs.${bid.amount}/-</p>
              <p>Bid ID: ${bid._id}</p>
              <p>Status: ${bid.status}</p>
          </body>
          </html>
        `;
        fileName = `bid_report_${bid._id}.pdf`;

        // Save URL in the appropriate field
        url = await uploadPDF(htmlContent, fileName);
        number =  generateRandomId(transaction._id, new Date()), 
        bid.reportUrl = url;

        invoiceData = {
          url,
          reference: bid._id,
          number,
          type: 'Bid report on auction closed'
        };
        await bid.save();
        break;

      // Add cases for other types here...

      default:
        throw new Error("Unsupported PDF type");
    }

    const invoice = new Invoice(invoiceData);
    await invoice.save();

    return { message: "PDF generated successfully", fileName, url, number };
  } catch (error) {
    console.log("Error generating PDF:", error);
    throw error;
  }
};

const uploadPDF = async (htmlContent, fileName) => {
  const document = {
    html: htmlContent,
    data: {}, // Data to be passed to the HTML template, if any
    path: `./${fileName}`,
  };

  const options = {
    height: "220mm",
    width: "307mm",
    orientation: "portrait",
    border: "10mm",
  };

  return new Promise((resolve, reject) => {
    pdf.create(document, options)
      .then(async (res) => {
        // Upload generated PDF to Firebase Storage
        const storage = getStorage(app);
        const storageRef = ref(storage, fileName);
        const metadata = {
          contentType: "application/pdf",
        };

        fs.readFile(res.filename, async (err, data) => {
          if (err) {
            reject(err);
          }

          const uploadTask = uploadBytesResumable(storageRef, data, metadata);

          uploadTask.on(
            "state_changed",
            null,
            (error) => {
              console.error("Error uploading file:", error);
              reject(error);
            },
            () => {
              getDownloadURL(uploadTask.snapshot.ref)
                .then((downloadURL) => {
                  resolve(downloadURL);
                  // Delete the local file after uploading
                  fs.unlinkSync(res.filename);
                })
                .catch((error) => {
                  console.error("Error getting download URL:", error);
                  reject(error);
                });
            }
          );
        });
      })
      .catch((error) => {
        console.error("Error creating PDF:", error);
        reject(error);
      });
  });
};

module.exports = { generatePDF };
