import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "@/api/axios";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

const FAQ = () => {
  const { category } = useParams();
  const [faqs, setFaqs] = useState([]);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await axiosInstance.get(`faqs/fetch/${category}`);
        setFaqs(response.data);
      } catch (error) {
        console.error("Error fetching FAQs:", error);
      }
    };

    fetchFaqs();
  }, [category]);

  const toggleExpand = (position) => {
    setExpanded(expanded === position ? null : position);
  };

  return (
    <div className="flex">
      <div className="flex-1 m-2">
        <h2 className="text-lg font-bold p-2 border-black border-b">
          Frequently Asked Questions
        </h2>
        <h3 className="text-lg border-b py-2 px-2 border-gray-400 shadow-b-md font-semibold mb-2 mx-2">{category}</h3>
        {faqs.map((faq) => (
          <div key={faq.position} className="mb-2 mx-1">
            <div
              className={`flex justify-between items-center bg-white p-2 pl-4   cursor-pointer shadow-sm ${expanded === faq.position  && "shadow-md rounded-t-xl border-gray-400 border  border-t border-x"}${expanded !== faq.position  && "shadow-md rounded-xl border-gray-400 border"} ${toggleExpand > 0 ? "" : "rounded-t-xl border-gray-400 border  border-t border-x"}`}
              onClick={() => toggleExpand(faq.position)}
            >
              <span className="font-bold">
                {faq.position}. {faq.question}
              </span>
              {expanded === faq.position ? (
                <ExpandLessIcon />
              ) : (
                <ExpandMoreIcon />
              )}
            </div>
            {expanded === faq.position && (
              <div className="p-4  bg-white rounded-b-xl border-gray-400 border-b border-x shadow-inner">
                
                <p style={{ whiteSpace: "pre-line" }}>{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
