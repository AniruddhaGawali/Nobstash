import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import axios from "axios";
import axiosInstance from "@/api/axios";
import { toast } from "sonner";

const ManageFAQs = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [position, setPosition] = useState("");
  const [deletePosition, setDeletePosition] = useState("");
  const [category, setCategory] = useState("");
  const [deleteCategory, setDeleteCategory] = useState("");
  const [insertMessage, setInsertMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");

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
    "General",
  ];

  const handleInsert = async () => {
    if (!question || !answer || !position || !category) {
      setInsertMessage("Please fill all fields.");
      return;
    }

    try {
      const response = await axiosInstance.post("faqs/insert", {
        question,
        answer,
        position: parseInt(position),
        category,
      });
      if (response.status === 201) {
        console.log("FAQ inserted successfully");
        toast.success("FAQ inserted successfully");
        setQuestion("");
        setAnswer("");
        setPosition("");
        setCategory("");
        setInsertMessage("");
      }
    } catch (error) {
      console.error("Error inserting FAQ:", error);
      toast.error("Error inserting FAQ.");
      setInsertMessage("Error inserting FAQ.");
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
    }
  };

  const handleDelete = async () => {
    if (!deletePosition || !deleteCategory) {
      setDeleteMessage("Please fill all fields.");
      return;
    }

    try {
      const response = await axiosInstance.delete("faqs/delete", {
        data: { position: parseInt(deletePosition), category: deleteCategory },
      });
      if (response.status === 200) {
        console.log("FAQ deleted successfully");
        toast.success("FAQ inserted successfully");
        setDeletePosition("");
        setDeleteCategory("");
        setDeleteMessage("");
      }
    } catch (error) {
      console.error("Error deleting FAQ:", error);
      toast.error("Error deleting FAQ.");
      setDeleteMessage("Error deleting FAQ.");
    }
  };

  const isInsertDisabled = !question || !answer || !position || !category;
  const isDeleteDisabled = !deletePosition || !deleteCategory;

  return (
    <div className="flex">
      <div className="flex-1 p-6">
        {/* Post FAQ */}
        <div className="mb-2">
          <h2 className="mb-2 border-b-2 border-black pb-4 text-xl font-bold">
            POST FAQs
          </h2>
          <div className="ml-4">
            <div className="mb-2 mt-5 flex items-center">
              <div className="mr-20 font-semibold">Category</div>
              <select
                name="category"
                className=" w-5/12 rounded border p-1"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-2 mt-5 flex items-center">
              <div className="mr-20 font-semibold">Question</div>
              <textarea
                name="question"
                placeholder="Enter question"
                className="w-5/12 rounded border p-1"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>

            <div className="mb-2 mt-5 flex items-center">
              <div className="mr-20 font-semibold">Answer</div>
              <textarea
                name="answer"
                placeholder="Enter answer"
                className="ml-3 w-5/12 rounded border p-1"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </div>

            <div className="mb-2 mt-5 flex items-center">
              <div className="mr-20 font-semibold">Position</div>
              <input
                name="position"
                type="number"
                onWheel={handleWheel}
                onKeyDown={handleKeyDown}
                onFocus={(e) =>
                  e.target.addEventListener(
                    "wheel",
                    function (e) {
                      e.preventDefault();
                    },
                    { passive: false }
                  )
                }
                min={1}
                placeholder="Enter Q&A position number"
                className="ml-2 w-5/12 rounded border p-1"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
              />
            </div>

            <button
              className={`mt-5 w-32 rounded-lg p-3 text-white ${isInsertDisabled ? "bg-gray-500 cursor-not-allowed" : "bg-black cursor-pointer"}`}
              onClick={handleInsert}
              disabled={isInsertDisabled}
            >
              Insert
            </button>
            {insertMessage && <span className="ml-4 text-red-500">{insertMessage}</span>}
          </div>
        </div>

        {/* Delete FAQ */}
        <div className=" mt-8">
          <h2 className="mb-4 border-b-2 border-black pb-4 text-xl font-bold">
            Delete FAQs
          </h2>
          <div className="ml-4">
            <div className="mb-2 mt-2 flex items-center">
              <div className="mr-20 font-semibold">Category</div>
              <select
                name="deleteCategory"
                className="w-5/12 rounded border p-1"
                value={deleteCategory}
                onChange={(e) => setDeleteCategory(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-2 mt-5 flex items-center">
              <div className="mr-20 font-semibold">Position</div>
              <input
                name="deletePosition"
                type="number"
                onWheel={handleWheel}
                onKeyDown={handleKeyDown}
                onFocus={(e) =>
                  e.target.addEventListener(
                    "wheel",
                    function (e) {
                      e.preventDefault();
                    },
                    { passive: false }
                  )
                }
                min={1}
                placeholder="Enter Q&A position number"
                className="ml-2 w-5/12 rounded border p-1"
                value={deletePosition}
                onChange={(e) => setDeletePosition(e.target.value)}
              />
            </div>

            <button
              className={`mt-5 w-32 rounded-lg p-3 text-white ${isDeleteDisabled ? "bg-gray-500 cursor-not-allowed" : "bg-black cursor-pointer"}`}
              onClick={handleDelete}
              disabled={isDeleteDisabled}
            >
              Delete
            </button>
            {deleteMessage && <span className="ml-4 text-red-500">{deleteMessage}</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageFAQs;
