import React from "react";
import { Link } from "react-router-dom";

function TermsAndPolicies() {
  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b border-black p-2 text-lg">
        <h2 className="text-left text-lg font-bold">Terms & Policies</h2>
      </div>

      <section className=" w-full md:w-2/3">
        <ul className="flex w-full flex-col items-start justify-start gap-2 p-2 text-md">
          <li className="w-full border-b border-gray-300 p-3">
            <Link to="/terms-and-policies/terms-and-conditions">
              Terms & Conditions
            </Link>
          </li>
          <li className="w-full border-b border-gray-300 p-3">
            <Link to="/terms-and-policies/privacy-policy">Privacy Policy</Link>
          </li>
          <li className="w-full border-b border-gray-300 p-3">
            <Link to="/terms-and-policies/CommunityGuidelines">Community Guidelines</Link>
          </li>
          <li className="w-full border-b border-gray-300 p-3">
            <Link to="/terms-and-policies/refund-policy">Refund Policy</Link>
          </li>
          <li className="w-full border-b border-gray-300 p-3">
            <Link to="/terms-and-policies/pricing">Pricing</Link>
          </li>
        </ul>
      </section>

      <section className="mt-2 flex w-full flex-col items-start justify-start p-4 md:w-2/3">
        <h4 className="mt-4 text-md">Contact Us</h4>
        <h2 className="mt-4 text-xl font-bold">
          OWNLY NOB STASH PRIVATE LIMITED
        </h2>

        <address className="mt-4">
          <span>Address</span>
          <br />
          18-1107/A/1, Santhosh Nagar,
          <br />
          Miryalaguda, Nalgonda, <br />
          Telangana, India,
          <br />
          508207
          <br />
          <br />
          Call us:{" "}
          <b>
            <a href="tel:+918639721261">+91 8639721261</a>
          </b>
          <br />
          <br />
          Mail us:{" "}
          <b>
            <a href="mailto:auctions@nobstash.com">auctions@nobstash.com</a>
          </b>
        </address>
      </section>
    </div>
  );
}

export default TermsAndPolicies;
