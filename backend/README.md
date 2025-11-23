# Razorpay Setup
Razorpay backend setup guide.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [For Development Only](#for-development-only)
5. [Razorpay Setup](#razorpay-setup)

## Prerequisites
- Ngrok account(for development only)
- Razorpay account

## Installation
<code>npm install razorpay</code>

## Configuration
Create a `.env` file in the root directory and add the following environment variables:

<code>RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
RAZORPAY_WEBHOOK_WALLET_SECRET=your_razorpay_webhook_secret
BALANCE_HASH_KEY=your_balance_hash_key</code>

## For Development Only
For development purposes, you can use ngrok to expose your local server to the internet and test webhooks.

### Static Domain Setup
1. Install ngrok from [here](https://ngrok.com/).
2. Navigate to Cloud Edge > Domains.‍
3. Follow the prompts to claim your unique, static domain.
4. Use the provided ngrok URL (e.g., `https://your-static-ngrok-domain.ngrok.io`) as your webhook URL in Razorpay.

Note: If you use this method you need to store the static url generated i.e, https://your-static-ngrok-domain.ngrok.io somewhere locally and nextime you need to run:
<code>ngrok http --domain=your-static-ngrok-domain.ngrok.io <server port></code>

### Non-static Setup
1. Run ngrok to create a temporary URL:
<code>ngrok http <your server url along> <server port></code>
2. Use the provided ngrok URL (e.g., `https://random-generated-subdomain.ngrok.io`) as your webhook URL in Razorpay.

Note: If you chose this option you need to setup ngrok every time with above steps.

## Razorpay Setup
### API Credentials
1. Sign up or log in to your [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Navigate to the `Settings` section.
3. Find the `API Keys` tab.
4. Generate a new key if you haven't already.
5. Copy the `Key ID` and `Key Secret` and add them to your `.env` file as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

### Webhooks
1. In the Razorpay Dashboard, navigate to the `Webhooks` section under `Settings`.
2. Click on `Add New Webhook` for setting up payment webhook.
3. Set the `Webhook URL` to your server's endpoint, '<your-domain>/api/payment/webhook'.
4. Set the `Secret` to your .env's RAZORPAY_WEBHOOK_SECRET.
5. Select the events you want to listen for:
`payment.authorized`, `payment.failed`, `payment.captured`, `payment.dispute.created`, `payment.dispute.won`, `payment.dispute.lost`, `refund.created`, `refund.failed`, `refund.processing`,  `refund.captured`.
7. Save the webhook configuration.2. Click on `Add New Webhook` for setting up wallet webhook.
8. Set the `Webhook URL` to your server's endpoint, '<your-domain>/api/wallet/webhook'.
9. Set the `Secret` to your .env's RAZORPAY_WALLET_WEBHOOK_SECRET.
10. Select the events you want to listen for:
`payment.authorized`, `payment.failed`, `payment.captured`, `payment.dispute.created`, `payment.dispute.won`, `payment.dispute.lost`.
12. Save the webhook configuration.
