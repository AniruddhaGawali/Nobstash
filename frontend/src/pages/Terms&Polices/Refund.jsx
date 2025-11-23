import { Button } from "@/components/ui/button";
import React from "react";

function RefundPolicy() {
  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b border-black p-2 text-xl">
        <h2 className="text-left text-lg font-bold">Refund Policy</h2>
      </div>

      <article className="mt-2">
        <ul className="flex w-full flex-col items-start justify-start gap-5 p-2 text-justify text-base md:w-3/4">
          <li>
            <h3 className="w-full py-2 text-lg font-semibold capitalize">
              Trading Account Refunds
            </h3>
            <p>
              For every transaction that you made in Trading Account is eligible
              for refund. Any user can get refund by using refund button which
              is available on Trading Account page at "Transaction ID -&gt;
              Status", for every eligible transaction (the
              transaction/refundable amount should not greater than the account
              balance). To refund the account balance use the refund button
              which is at transaction history, it will refund the total amount
              to the source. If the account balance is less the transaction
              amount, as you used the funds for bidding, you will get only
              whatever the remaining account balance to the source. The refund
              process will be initiated, and the amount will be transferred back
              to your original source account within 5-7 working days, as per
              the timelines set by the Payment Gateway or Bank
            </p>
          </li>
          <li>
            <h3 className="w-full py-2 text-lg font-semibold capitalize">
              BID Refunds
            </h3>
            <p>
              Bid refunds are automated, you will get the refund of bid value
              into the Trading Account immediately if you lost the auction, from
              there you can refund the money to source using refund button on
              Trading Account page at "Transaction ID -&gt; Status". The refund
              process will be initiated, and the amount will be transferred back
              to your original source account within 5-7 working days, as per
              the timelines set by the Payment Gateway or Bank.
            </p>
          </li>
          <li>
            <h3 className="w-full py-2 text-lg font-semibold capitalize">
              Nob Coins Refunds
            </h3>
            <p>
              Nob Coins are credits that any user must pay to use any specific
              service provided in our platform, like Nob Chat, Live Nob Chat,
              Bidder Registration, Host Auction, Etc. Nob Coins are not
              refundable after purchase.
            </p>
          </li>

          <li>
            <h3 className="w-full py-2 text-lg font-semibold capitalize">
              Contact Us
            </h3>
            <p>
              For any questions related to refunds please contact us on
              <Button
                variant="link"
                onClick={() => window.open("tel:+918639721261")}
              >
                +91 8639721261
              </Button>
              or email us on
              <Button
                variant="link"
                onClick={() => window.open("mailto: auctions@nobstash.com")}
              >
                auctions@nobstash.com
              </Button>
            </p>
          </li>
        </ul>
      </article>
    </div>
  );
}

export default RefundPolicy;
