import React from 'react';

const SmartCollectPopup = ({ response, onClose }) => {
  if (!response) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
      <div className="bg-white p-8 rounded shadow-lg w-1/2">
        <h2 className="text-2xl font-bold mb-4">Razorpay Smart Collect Details</h2>
        <div className="mb-4">
          <strong>Virtual Account ID:</strong> {response.id}
        </div>
        <div className="mb-4">
          <strong>User ID:</strong> {response.userId}
        </div>
        {/* Add more details as necessary */}
        <button
          onClick={onClose}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default SmartCollectPopup;
