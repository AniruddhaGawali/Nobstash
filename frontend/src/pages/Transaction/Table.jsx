import React, { useEffect, useState, useCallback } from "react";
import useRazorpay from "react-razorpay";
import { format } from "date-fns";

import {
  fetchTransactions,
  fetchBalance,
  createOrder,
  verifyPayment,
  refund,
  createVirtualAccount
} from "./api";
import "./table.css";
import api from "@/api/axios";
import SmartCollectPopup from "@/components/Transactions/SmartCollectPopup";
import useAuth from "@/redux/dispatch/useAuth";
import PaymentPopup from './PaymentPopup';
import RefundPopup from './RefundPopup';
import Pagination from "@/components/ui/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Table = () => {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [balance, setBalance] = useState(0);
  const [smartCollectResponse, setSmartCollectResponse] = useState(null);
  const [showSmartCollectPopup, setShowSmartCollectPopup] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [showRefundPopup, setShowRefundPopup] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paginatedTransactions, setPaginatedTransactions] = useState([]);

  const [Razorpay] = useRazorpay();
  const { auth } = useAuth();
  const token = auth.token;

  useEffect(() => {

    const fetchData = async () => {
      try {
        setTransactions(await fetchTransactions());
        setBalance(await fetchBalance());
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();

    const eventSource = new EventSource( api.getUri() + "payment/events?token=" + token);

    eventSource.onmessage = function (event) {
      const eventData = JSON.parse(event.data);
      if (
        eventData.type === "new_transaction" ||
        eventData.type === "update_transaction"
      ) {
        setTransactions((prevTransactions) => {
          const transactionIndex = prevTransactions.findIndex(
            (t) => t._id === eventData.data.transaction._id
          );
          if (transactionIndex !== -1) {
            const updatedTransactions = [...prevTransactions];
            updatedTransactions[transactionIndex] = eventData.data.transaction;
            return updatedTransactions;
          } else {
            return [eventData.data.transaction, ...prevTransactions];
          }
        });
        setBalance(eventData.data.balance);
      }
    };

    return () => {
      eventSource.close();
    };

    // setTransactions([
    //   { "_id": "3646", "particulars": "Bahuballi Tickets", "amount": 300, "date": new Date().toISOString(), "status": "refundable" },
    //   { "_id": "3647", "particulars": "SRK's Tee", "amount": 300, "date": new Date().toISOString(), "status": "failed" }
    // ]);
    // setBalance('2000');
  }, [token]);

  const handleAddFunds = useCallback(async () => {
    setShowPaymentPopup(false);
    try {
      const orderResponse = await createOrder(amount, "INR");
      const { id: order_id } = orderResponse.data;
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: amount * 100,
        currency: "INR",
        order_id,
        handler: async (res) => {
          try {
            await verifyPayment(
              res.razorpay_order_id,
              res.razorpay_payment_id,
              res.razorpay_signature
            );
            // setTransactions(await fetchTransactions());
            // setBalance(await fetchBalance());
          } catch (error) {
            console.error("Error verifying payment:", error);
          }
        },
        prefill: {
          email: auth.user.email,
          contact: auth.user.phone,
        },
        
      };

      const rzpay = new Razorpay(options);
      rzpay.open();
    } catch (error) {
      console.error("Error creating order:", error);
    }
  }, [Razorpay, amount]);

  const handleSmartCollect = async () => {
    try {
      const response = await createVirtualAccount();
      setSmartCollectResponse(response.data);
      setShowSmartCollectPopup(true);
    } catch (error) {
      console.error('Error creating virtual account:', error);
    }
  };

  const handleRefund = (transaction) => {
    setSelectedTransaction(transaction);
    setShowRefundPopup(true);
  };

  const confirmRefund = async () => {
    if (selectedTransaction) {
      await refund(selectedTransaction._id); // Your refund logic here
      setShowRefundPopup(false);
      setSelectedTransaction(null);
    }
  };

  const closeRefundPopup = () => {
    setShowRefundPopup(false);
    setSelectedTransaction(null);
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setError(false);
    setErrorMsg('');
    setAmount(value);
  };

  const handleButtonClick = () => {
    const value = amount;
    if (isNaN(value) || value % 100 !== 0) {
      setError(true);
      setErrorMsg('Amount must be a multiple of 100');
    } else {
      openPopup();
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleButtonClick();
    }
  };

  const openPopup = () => {
    setShowPaymentPopup(true);
  };

  const closePopup = () => {
    setShowPaymentPopup(false);
  };

  const isBid = (str) => {
    if (str.slice(0, 3) === "Bid") return true;
    return false;
  };

  const isDeposit = (str) => {
    if (str === "Deposit") return true;
    return false;
  };

  const statusOptions = [
    "overview",
    "completed",
    "pending",
    "failed",
    "refundable",
    "bid",
    "deposit"
  ];

const filteredTransactions = transactions.filter((transaction) => {
  const transactionStatus = transaction.status.toLowerCase();
  const transactionDate = new Date(transaction.date);

  const matchesPrimaryFilter = (() => {
    if (filter === "overview") return true;
    if (filter === "bid") return isBid(transaction.particulars);
    if (filter === "deposit") return isDeposit(transaction.particulars);
    if (filter === "completed" && (transactionStatus === "completed" || transactionStatus === "refunded")) return true;
    if (filter === "pending" && ["pending", "created", "authorized", "refunding"].includes(transactionStatus)) return true;
    if (filter === "failed" && ["failed", "refund failed"].includes(transactionStatus)) return true;
    return transactionStatus === filter;
  })();

  if (!matchesPrimaryFilter) return false;

  const matchesSearchTerm = searchTerm ? transaction._id.toString().toLowerCase().includes(searchTerm.toLowerCase()) : true;
  const matchesDateRange = startDate && endDate
    ? transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate)
    : true;

  return matchesSearchTerm && matchesDateRange;
});

  const capitalize = (val) => {
    if (!val) return "";
    return val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 p-4 ml-1 flex flex-col">
      <header className="mb-4  border-b border-gray-200 pb-3">
        <h3 className="text-xl">
          Balance: <strong className="pl-2">Rs.{balance}/-</strong>
        </h3>
      </header>
      <div className="flex  flex-wrap justify-between items-start md:items-center   pb-4">
        <div className="flex flex-wrap items-start md:items-center gap-4">
          <input
            type="number"
            placeholder="Enter Amount"
            onFocus={(e) => e.target.addEventListener("wheel", handleWheel, { passive: false })}
            onWheel={handleWheel}
            onKeyDown={handleKeyDown}
            value={amount}
            onChange={handleAmountChange}
            className="p-2 border rounded shadow"
          />
          <button
            onClick={handleButtonClick}
            className="p-2 border rounded font-semibold px-4 shadow hover:bg-gray-800 hover:text-white"
            disabled={amount === '00'}
          >
            Add Funds
          </button>
          {showPaymentPopup && (
            <PaymentPopup amount={amount} onClose={closePopup} onConfirm={handleAddFunds} />
          )}
          {/* <button
            onClick={handleSmartCollect}
            className="p-2 border rounded shadow hover:bg-gray-800 hover:text-white"
          >
            Smart Collect
          </button> */}
          {/* <button onClick={handleWithdraw}>Withdraw</button> */}
        </div>
        {error && (
          <div className="w-full text-sm font-semibold text-red-500">
            <p>{errorMsg}</p>
          </div>
        )}
        
      </div>
      <div className="text-gray-500">User can Add funds from Rs.100/- to Rs.5,00,000/- per transaction, in multiples of 100. If you are unable to refund your funds in trading account contact us, Go to Support Page and report your issue.</div>
      <header className="m-2  border-b border-gray-200"></header>
       

      <span className="mb-2">
        <h1 className="text-lg font-bold ">Transactions</h1>
      </span>

      <div className="flex flex-col md:flex-row w-full justify-between border-b border-gray-200 pb-2">
        <div className="flex flex-wrap gap-2 mb-4 w-full">
          <Select onValueChange={(value) => setFilter(value)}>
            <SelectTrigger className="max-w-[150px] p-2  border rounded shadow">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-2 border rounded shadow"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-2 border rounded shadow"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-2 border rounded shadow"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse mt-2">
          <thead>
            <tr>
              <th className="p-2 border-b border-gray-200">Particulars</th>
              <th className="p-2 border-b border-gray-200">Amount</th>
              <th className="p-2 border-b border-gray-200">Status</th>
              <th className="p-2 border-b border-gray-200">Date</th>
              <th className="p-2 border-b border-gray-200">Transaction ID</th>
              <th className="p-2 border-b border-gray-200">Payment Method</th>
            </tr>
          </thead>
          <tbody className="text-center">
            {paginatedTransactions.map((transaction) => (
              <tr key={transaction._id}>
                <td className="p-1 border-b border-gray-200">
                  {transaction.particulars}
                </td>
                <td className="p-1 border-b border-gray-200 font-medium">
                  Rs.{transaction.amount}/-
                </td>
                <td className="p-1 border-b border-gray-200">
                  {(() => {
                    if (
                      transaction.particulars === "Deposit" &&
                      transaction.status === "completed" &&
                      transaction.amount <= balance
                    ) {
                      transaction.status = "refundable";
                    } else if (
                      transaction.particulars === "Deposit" &&
                      transaction.status === "refundable" &&
                      transaction.amount > balance
                    ) {
                      transaction.status = "completed";
                    }

                    return transaction.status === "refundable" ? (
                      <button
                        className={`status ${transaction.status.toLowerCase()}`}
                        onClick={() => handleRefund(transaction)}
                      >
                        Refund?
                      </button>
                    ) : (
                      <span
                        className={`status ${transaction.status.toLowerCase()}`}
                      >
                        {capitalize(transaction.status)}
                      </span>
                    );
                  })()}
                </td>
                <td className="p-1 border-b border-gray-200">
                  {format(new Date(transaction.date), "dd/MM/yyyy  | HH:mm")}
                </td>
                <td className="p-1 border-b border-gray-200">
                  {transaction._id}
                </td>
                <td className="p-1 border-b border-gray-200">
                  {capitalize(transaction.paymentMethod)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {showRefundPopup && (
          <RefundPopup
            transaction={selectedTransaction}
            onClose={closeRefundPopup}
            onConfirm={confirmRefund}
          />
        )}
      </div>
      <Pagination
        data={filteredTransactions}
        setPaginatedData={setPaginatedTransactions}
        itemsPerPage={5}
        maxVisiblePages={5}
      />
      {showSmartCollectPopup && (
        <SmartCollectPopup
          response={smartCollectResponse}
          onClose={() => setShowSmartCollectPopup(false)}
        />
      )}
    </div>
  );
};

export default Table;