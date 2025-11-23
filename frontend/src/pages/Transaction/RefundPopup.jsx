import React from 'react';

const RefundPopup = ({ transaction, onClose, onConfirm }) => {
  const transactionFee = (transaction.amount * 0.02).toFixed(2);
  const gst = (transactionFee * 0.18).toFixed(2);
  const refundableAmount = (transaction.amount - transactionFee - gst).toFixed(2);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10 aspect-square">
      <div className="bg-white p-6 rounded shadow-md text-left w-96">
        <h2 className="text-xl font-bold mb-4">Refund Transaction Amount: Rs.{transaction.amount}/-</h2>
        <p className="mb-4">There will be a transaction fee of 2% + GST for every withdrawal or refund transaction.</p>
        <div className="mb-4">
          <p>Transaction Amount: Rs.{transaction.amount.toFixed(2)}</p>
          <p>Transaction Fee (2%): - Rs.{transactionFee}</p>
          <p>GST (18% of transaction fee): - Rs.{gst}</p>
          <p className="font-bold">Refundable Amount to source is: Rs.{refundableAmount}/-</p>
        </div>
        <button
          onClick={onConfirm}
          className="bg-black text-white py-2 px-4 rounded shadow hover:bg-gray-800 w-full"
        >
          Refund Rs.{refundableAmount}
        </button>
        <button
          onClick={onClose}
          className="mt-4 ml-4 text-gray-500 hover:text-gray-700 w-full"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default RefundPopup;
