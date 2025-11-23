import React, { useState, useEffect, useCallback } from 'react';
import useRazorpay from "react-razorpay";
import { format } from "date-fns";

import {
  fetchTransactions,
  fetchBalance,
  createOrder,
  verifyPayment,
} from "./api";
import "./table.css";
import api from "@/api/axios";
import useAuth from "@/redux/dispatch/useAuth";
import Pagination from "@/components/ui/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Wallet = () => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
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
        if (!auth.token) {
          throw new Error("Token is not defined");
        }
        setTransactions(await fetchTransactions(token));
        setBalance(await fetchBalance(token));
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    const eventSource = new EventSource( api.getUri() + "wallet/events?token=" + token);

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
    //   { "_id": "3646", "particulars": "Bahuballi Tickets", "amount": "300 INR", "date": "31/04/2024", "status": "Completed" },
    //   { "_id": "3647", "particulars": "SRK's Tee", "amount": "300 INR", "date": "31/10/2022", "status": "failed" }
    // ]);
    // setBalance('2000');
  }, [token]);

  const handleAddFunds = useCallback(async (amount) => {
    try {
      const orderResponse = await createOrder(amount, "INR", token);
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
              res.razorpay_signature,
              token
            );
            // setTransactions(await fetchTransactions(token));
            // setBalance(await fetchBalance(token));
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
  }, [Razorpay]);

  const handlePurchase = async (amount) => {
    setIsProcessing(true); // Disable buttons
    await handleAddFunds(amount);
    setIsProcessing(false); // Enable buttons
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setError(false);
    setErrorMsg('');
    setAmount(value);
  };

  const handleButtonClick = () => {
    const value = amount;
    if (isNaN(value) || value % 10 !== 0) {
      setError(true);
      setErrorMsg('value must be a multiple of 10');
    } else {
      handlePurchase(amount * 10);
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

  const statusOptions = [
    "overview",
    "completed",
    "pending",
    "failed",
    "coin Purchases",
    "auction Hosts",
    "auction Registers",
    "personal Chats",
    "live Chats"
  ];

const filteredTransactions = transactions.filter((transaction) => {
  const transactionStatus = transaction.status.toLowerCase();
  const transactionDate = new Date(transaction.date);

  const match = (str) => {
    if (transaction.particulars === str) return true;
    return false;
  };

  const matchesPrimaryFilter = (() => {
    if (filter === "overview") return true;
    if (filter === "coin Purchases") return match("Coin purchase");
    if (filter === "auction Hosts") return match("Hosting Auctions");
    if (filter === "auction Registers") return match("Registering Auctions");
    if (filter === "personal Chats") return match("Private Chat");
    if (filter === "live Chats") return match("Live Chat");
    if (filter === "completed" && (transactionStatus === "completed" || transactionStatus === "refunded")) return true;
    if (filter === "pending" && ["pending", "created", "authorized", "refunding"].includes(transactionStatus)) return true;
    if (filter === "failed" && ["failed", "refund failed"].includes(transactionStatus)) return true;
    return transactionStatus === filter;
  })();

  if (!matchesPrimaryFilter) return false;

  const matchesSearchTerm = searchTerm ? transaction._id.toLowerCase().toString().includes(searchTerm.toLowerCase()) : true;
  const matchesDateRange = startDate && endDate
    ? transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate)
    : true;

  return matchesSearchTerm && matchesDateRange;
});

  const capitalizeStatus = (status) => {
    if (!status) return "";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 p-4 flex flex-col">
      <header className="mb-4 ">
        <h3 className="text-xl border-b border-black pb-2 pl-1 font-bold">
          Nob Coins
        </h3>
      </header>
      <div className="mb-4 text-md  border-b border-gray-200 pb-2">
        Balance: <span className="text-lg font-bold">{balance} Nob Coins</span>
      </div>
      <div className="flex flex-wrap justify-between items-start md:items-center mb-1 pb-4">
        <div className="flex mb-2 flex-wrap items-start md:items-center gap-2">
          <input
            type="number"
            placeholder="Enter Nob Coins"
            onFocus={(e) => e.target.addEventListener("wheel", handleWheel, { passive: false })}
            onWheel={handleWheel}
            onKeyDown={handleKeyDown}
            value={amount}
            onChange={handleAmountChange}
            className="p-2 border rounded shadow"
          />
          <button
            onClick={handleButtonClick}
            className="p-2 px-4 border font-semibold rounded shadow hover:bg-gray-800 hover:text-white"
            disabled={amount === '00'}
          >
            Buy Coins
          </button>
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
      <div className="text-gray-500 mb-3">To buy 1 Nob Coin user has to pay Rs.10/-, user can only buy Nob Coins in multiples of 10.</div>
      <div className="flex flex-wrap justify-center gap-4 md:gap-8">
        {[50, 100, 500].map((value) => (
          <div
            key={value}
            className="w-full sm:w-1/10 md:w-1/4 lg:w-1/5 py-4 md:py-6 lg:py-10 mb-5 border rounded shadow wallet-card bg-white transition-transform duration-300 ease-in-out hover:transform hover:-translate-y-1 hover:shadow-xl relative max-w-xs mx-2 sm:mx-4"
          >
            <div className="text-lg font-medium text-center opacity-75 mb-2 pb-2 aspect-square flex items-center justify-center">
              <span>{value} <br /> Nob Coins</span>
            </div>
            <button
              className="bg-black text-white p-2 md:p-3 rounded disabled:opacity-50 absolute bottom-0 left-1/2 transform -translate-x-1/2 -mb-6 w-11/12 h-12 md:h-16 lg:h-20 flex items-center justify-center text-xs md:text-base"
              onClick={() => handlePurchase(value * 10)}
              disabled={isProcessing}
            >
              Buy @ Rs.{value * 10}/-
            </button>
          </div>
        ))}
      </div>
      <br />
      <br />
      <span className="my-4 border-y border-gray-200 py-4">
        <h1 className="text-lg font-bold">Transactions</h1>
      </span>

      <div className="flex flex-col md:flex-row w-full justify-between border-b border-gray-200 pb-2">
        <div className="flex flex-wrap gap-2 w-full mb-4">
          <Select onValueChange={(value) => setFilter(value)}>
            <SelectTrigger className="max-w-[150px] p-2 min-h-11 border rounded shadow">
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
        <table className="w-full border-collapse mt-4">
          <thead>
            <tr>
              <th className="p-2 border-b border-gray-200">Particulars</th>
              <th className="p-2 border-b border-gray-200">Nob Coins</th>
              <th className="p-2 border-b border-gray-200">Date</th>
              <th className="p-2 border-b border-gray-200">Transaction ID</th>
              <th className="p-2 border-b border-gray-200">Status</th>
            </tr>
          </thead>
          <tbody className='text-center'>
            {paginatedTransactions.map((transaction) => (
              <tr key={transaction._id}>
                <td className="p-2 border-b border-gray-200">
                  {transaction.particulars}
                </td>
                <td className="p-2 border-b border-gray-200">
                  {transaction.amount}
                </td>
                <td className="p-2 border-b border-gray-200">
                  {format(new Date(transaction.date), "dd/MM/yyyy  | HH:mm")}
                </td>
                <td className="p-2 border-b border-gray-200">
                  {transaction._id}
                </td>
                <td className="p-2 border-b border-gray-200">
                  <span
                    className={`status ${transaction.status.toLowerCase()}`}
                  >
                    {capitalizeStatus(transaction.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        data={filteredTransactions}
        setPaginatedData={setPaginatedTransactions}
        itemsPerPage={5}
        maxVisiblePages={5}
      />
    </div>
  );
};

export default Wallet;