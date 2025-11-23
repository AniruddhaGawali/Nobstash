import React from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  "Bidding",
  "Auction Centre",
  "KYC",
  "Trading Account",
  "Nob Coins",
  "Profile Verification",
  "Nob Chat",
  "Live Nob Chat",
  "Settlements",
  "Refunds",
  "Charges",
  "General"
];

const FAQHome = () => {
  const navigate = useNavigate();

  const handleNavigation = (category) => {
    navigate(`/support/faq/${category}`);
  };

  return (
    <div className="flex">
      <div className="flex-1 m-2">
        <h2 className="mb-3 border-b border-black p-2 text-lg font-bold">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleNavigation(category)}
              className="p-6 py-4 bg-white border rounded-md shadow-md hover:bg-gray-100 font-semibold "
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQHome;
