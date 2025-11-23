import React from 'react';

const PaymentPopup = ({ amount, onClose, onConfirm }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10 aspect-square">
      <div className="bg-white p-6 rounded shadow-md text-center">
        <h2 className="text-xl font-bold mb-4">Notice</h2>
        <p className="mb-4">There will be a transaction fee of 2% + GST for every withdrawal or refund transaction. Make sure you use the funds to place a successful bid.</p>
        <button
          onClick={onConfirm}
          className="bg-black text-white py-2 px-4 rounded shadow hover:bg-gray-800"
        >
          Add Funds of <span className='text-lg font-bold'>Rs.{amount}</span>
        </button>
        <button
          onClick={onClose}
          className="mt-4 ml-4 text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PaymentPopup;
