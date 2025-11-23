import React, { useEffect, useState } from "react";
import { MdOutlineQuestionMark } from "react-icons/md";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import { app } from "@/firbaseConfig";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import NotAuthenticated from "@/components/NotAuthenticated";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import Carousel from "@/components/ui/carousel"; // Import the Carousel component

const HostAuction = () => {
  const location = useLocation();
  const { auth, isAuthenticated } = useAuth();
  const { auctionImages } = location.state; // Assume auctionImages is an array of image URLs

  const indianStatesAndUnionTerritory = [
    {
      value: "Andaman and Nicobar Islands",
      label: "Andaman and Nicobar Islands",
    },
    { value: "Andhra Pradesh", label: "Andhra Pradesh" },
    { value: "Arunachal Pradesh", label: "Arunachal Pradesh" },
    { value: "Assam", label: "Assam" },
    { value: "Bihar", label: "Bihar" },
    { value: "Chandigarh", label: "Chandigarh" },
    { value: "Chhattisgarh", label: "Chhattisgarh" },
    {
      value: "Dadra and Nagar Haveli and Daman and Diu",
      label: "Dadra and Nagar Haveli and Daman and Diu",
    },
    { value: "Delhi", label: "Delhi" },
    { value: "Goa", label: "Goa" },
    { value: "Gujarat", label: "Gujarat" },
    { value: "Haryana", label: "Haryana" },
    { value: "Himachal Pradesh", label: "Himachal Pradesh" },
    { value: "Jammu and Kashmir", label: "Jammu and Kashmir" },
    { value: "Jharkhand", label: "Jharkhand" },
    { value: "Karnataka", label: "Karnataka" },
    { value: "Kerala", label: "Kerala" },
    { value: "Ladakh", label: "Ladakh" },
    { value: "Lakshadweep", label: "Lakshadweep" },
    { value: "Madhya Pradesh", label: "Madhya Pradesh" },
    { value: "Maharashtra", label: "Maharashtra" },
    { value: "Manipur", label: "Manipur" },
    { value: "Meghalaya", label: "Meghalaya" },
    { value: "Mizoram", label: "Mizoram" },
    { value: "Nagaland", label: "Nagaland" },
    { value: "Odisha", label: "Odisha" },
    { value: "Puducherry", label: "Puducherry" },
    { value: "Punjab", label: "Punjab" },
    { value: "Rajasthan", label: "Rajasthan" },
    { value: "Sikkim", label: "Sikkim" },
    { value: "Tamil Nadu", label: "Tamil Nadu" },
    { value: "Telangana", label: "Telangana" },
    { value: "Tripura", label: "Tripura" },
    { value: "Uttar Pradesh", label: "Uttar Pradesh" },
    { value: "Uttarakhand", label: "Uttarakhand" },
    { value: "West Bengal", label: "West Bengal" },
  ];

  const allIndia = { value: "All India", label: "All over India" };
  const allLocations = [allIndia, ...indianStatesAndUnionTerritory];
  const allCategories = [
    { value: "Antiques", label: "Antiques" },
    { value: "Design Jewelry", label: "Design Jewelry" },
    { value: "Fashion Accessories", label: "Fashion Accessories" },
    { value: "Licenses", label: "Licenses" },
    { value: "Assets", label: "Assets" },
    { value: "Vehicles", label: "Vehicles" },
    { value: "Fashion Apparel", label: "Fashion Apparel" },
    { value: "Event Tickets", label: "Event Tickets" },
    { value: "Appointments", label: "Appointments" },
    { value: "Awards", label: "Awards" },
    { value: "Art", label: "Art" },
    { value: "Gadgets", label: "Gadgets" },
    { value: "Others", label: "Others" },
  ];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reservePrice, setReservePrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [serviceableLocations, setServiceableLocations] = useState([]);
  const [messageToBidders, setMessageToBidders] = useState("");
  const [category, setCategory] = useState("");
  const [provenanceDocuments, setProvenanceDocuments] = useState(null);
  const [provenperc, setProvenperc] = useState(0);
  const [conditionReport, setConditionReport] = useState(null);
  const [condperc, setCondperc] = useState(0);
  const [isFormValid, setIsFormValid] = useState(false);
  const [error, setError] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [inputs, setInputs] = useState({ imageUrl: auctionImages }); // Initialize with the first image
  const [isAllIndiaSelected, setIsAllIndiaSelected] = useState(false);
  const [provName, setProvName] = useState(""); // State for provenance document name
  const [condName, setCondName] = useState(""); // State for condition report name
  const [isPublic, setIsPublic] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isResticted, setIsRestricted] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isEmd, setIsEmd] = useState(false);

  const navigate = useNavigate();

  // Emd
  const handleAuctionTypeToggle = (type) => {
    setIsPublic(true);
    setIsPrivate(false);
    setIsOffline(false);
  };
  const handleAuctionTypePrivate = (type) => {
    setIsPublic(false);
    setIsPrivate(true);
    setIsOffline(false);
  };
  const handleAuctionTypeOffline = (type) => {
    setIsPublic(false);
    setIsPrivate(false);
    setIsOffline(true);
  };

  const handleFileChange = (event, setter, nameSetter) => {
    const file = event.target.files[0];
    setter(file);
    if (file) {
      nameSetter(file.name); // Set the file name
    }
  };

  const handleFormSubmit = async () => {
    const validateForm = () => {
      let newError = {};
      if (reservePrice <= 0) {
        newError.reservePrice = "Reserve Price cannot be zero or negative";
      } else if (reservePrice % 100 !== 0) {
        newError.reservePrice = "Reserve Price must be a multiple of 100";
      }
      if (quantity <= 0) {
        newError.quantity = "Quantity cannot be zero or negative";
      }
      setError(newError);
      return Object.keys(newError).length === 0;
    };

    if (!validateForm()) {
      toast.error("Please fill all the required fields appropriately");
      return;
    }

    try {
      const locations = serviceableLocations.filter(
        (location) => location.value !== "All India",
      );

      const data = {
        Title: title,
        HostName: auth.user.userName,
        HostId: auth.user.id,
        description: description,
        reserved_price: reservePrice,
        Quantity: quantity,
        Location: isAllIndiaSelected
          ? indianStatesAndUnionTerritory
          : locations,
        MessagetoBidders: messageToBidders,
        Category: category,
        visibility: isPublic ? "public" : isPrivate? "private" : isOffline? "offline": "restricted", // Add visibility
        emdRequested: isEmd ? "Requested" : "Not Requested", // Add emdEnabled
        ...inputs,
        provName, // Add the provenance document name
        condName, // Add the condition report name
      };
      setIsLoading(true);
      await axiosInstance.post("/auctions/hostAuction", data).then((res) => {
        setIsLoading(false);
        toast.success("Auction registered successfully");
        navigate("/center");
      });
    } catch (error) {
      console.log(error.response.data);
      toast.error("Something went wrong! Please try again");
      setIsLoading(false);
    }
  };

  const uploadFile = (file, urlType, setPrecFunc, setInputs) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + file.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setPrecFunc(Math.round(progress));
        switch (snapshot.state) {
          case "paused":
            break;
          case "running":
            break;
          default:
            break;
        }
      },
      (error) => {
        console.error("Error uploading file:", error);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setInputs((prev) => {
            return { ...prev, [urlType]: downloadURL };
          });
        });
      },
    );
  };

  useEffect(() => {
    provenanceDocuments &&
      uploadFile(provenanceDocuments, "provenance", setProvenperc, setInputs);
  }, [provenanceDocuments]);

  useEffect(() => {
    conditionReport &&
      uploadFile(conditionReport, "condition", setCondperc, setInputs);
  }, [conditionReport]);

  useEffect(() => {
    const validateForm = () => {
      return (
        title &&
        description &&
        reservePrice &&
        quantity &&
        serviceableLocations.length &&
        messageToBidders &&
        category
      );
    };
    setIsFormValid(validateForm());
  }, [
    title,
    description,
    reservePrice,
    quantity,
    serviceableLocations,
    messageToBidders,
    category,
    provenanceDocuments,
    conditionReport,
  ]);

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  const handleLocationChange = (selectedOptions) => {
    if (selectedOptions.some((option) => option.value === "All India")) {
      setIsAllIndiaSelected(true);
      setServiceableLocations([allIndia]);
    } else {
      setIsAllIndiaSelected(false);
      setServiceableLocations(selectedOptions);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  };

  return (
    <div className="px-4 py-2">
      {/* Header */}
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-4 border-b border-black p-3 text-xl font-bold">
          Host Auction
        </h1>
      </div>

      {/* Container */}
      <div className="mt-2 flex flex-col space-y-3 md:flex-row md:space-x-8 md:space-y-0">
        {/* Left Section */}
        <div className="flex items-center space-y-4 md:w-3/5 md:flex-col">
          <div className="h-9/12 xl:h-9/12 w-9/12 md:h-auto md:w-full xl:w-9/12">
            <Carousel images={auctionImages} />
          </div>
          <div className="ml-4 flex w-full flex-col md:ml-0">
            <div className="mx-auto w-full xl:h-auto xl:w-9/12">
              <label
                htmlFor="provenanceDocuments"
                className="flex cursor-pointer items-center justify-center rounded-md border border-black bg-white p-4 text-xs font-bold shadow-sm sm:text-base"
              >
                Provenance '
                <span className="text-xs font-normal"> (optional)</span>'
              </label>
              <input
                type="file"
                id="provenanceDocuments"
                accept=".pdf, .doc, .docx, .txt"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e, setProvenanceDocuments, setProvName)
                }
              />
              {provenperc > 0 && <p>{provenperc}%</p>}
              {provenanceDocuments && (
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-600">
                    {provenanceDocuments.name}
                  </p>
                  <button
                    className="ml-2 font-semibold text-red-500"
                    onClick={() => {
                      setProvenanceDocuments(null);
                      setProvenperc(0);
                    }}
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>
            <div className="mx-auto mt-3 w-full xl:h-auto xl:w-9/12">
              <label
                htmlFor="conditionReport"
                className="flex cursor-pointer items-center justify-center rounded-md border border-black bg-white py-4 text-xs font-bold shadow-sm sm:text-base"
              >
                Condition(s) '
                <span className="text-xs font-normal"> (optional)</span>'
              </label>
              <input
                type="file"
                id="conditionReport"
                accept=".pdf, .doc, .docx, .txt"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e, setConditionReport, setCondName)
                }
              />
              {condperc > 0 && <p>{condperc}%</p>}
              {conditionReport && (
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-600">
                    {conditionReport.name}
                  </p>
                  <button
                    className="ml-2 font-semibold text-red-500"
                    onClick={() => {
                      setConditionReport(null);
                      setCondperc(0);
                    }}
                  >
                    &times;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="mt-3 flex flex-col space-y-4 md:w-full">
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Product / Service
            </label>
            <input
              type="text"
              placeholder="Title"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={title}
              maxLength={30}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">Description</label>
            <textarea
              placeholder="Description"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={250}
            ></textarea>
          </div>
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Reserve Price
            </label>
            <input
              type="number"
              onWheel={handleWheel}
              onKeyDown={handleKeyDown}
              onFocus={(e) =>
                e.target.addEventListener(
                  "wheel",
                  function (e) {
                    e.preventDefault();
                  },
                  { passive: false },
                )
              }
              min={1}
              value={reservePrice}
              onChange={(e) => setReservePrice(e.target.value)}
              required
              placeholder="min base price Rs.8000/-"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
            />
          </div>
          {error.reservePrice && (
            <div className="font-bold text-red-500">{error.reservePrice}</div>
          )}
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">Quantity</label>
            <input
              type="number"
              onWheel={handleWheel}
              onKeyDown={handleKeyDown}
              onFocus={(e) =>
                e.target.addEventListener(
                  "wheel",
                  function (e) {
                    e.preventDefault();
                  },
                  { passive: false },
                )
              }
              min={1}
              placeholder="number of units"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          {error.quantity && (
            <div className="font-bold text-red-500">{error.quantity}</div>
          )}
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Service Locations
            </label>
            <Select
              isMulti
              options={allLocations}
              value={isAllIndiaSelected ? [allIndia] : serviceableLocations}
              onChange={handleLocationChange}
              placeholder="Serviceable Locations"
              className="w-full md:w-3/4"
            />
          </div>
          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">Category</label>
            <Select
              options={allCategories}
              value={allCategories.find((option) => option.value === category)}
              onChange={(selectedOption) => setCategory(selectedOption.value)}
              className="mt-1 w-full md:w-3/4"
              required
            />
          </div>

          <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="block font-semibold md:w-1/4">Message</label>
            <textarea
              placeholder="Important message that you want to communicate with buyers. Ex: delivery timelines"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              rows="3"
              value={messageToBidders}
              onChange={(e) => setMessageToBidders(e.target.value)}
              required
              maxLength={250}
            ></textarea>
          </div>
          {/* New Auction Type Row */}
          { <div className="flex flex-col gap-1 md:flex-row md:items-center md:space-x-2">
            <div className="block font-semibold md:w-1/4">Auction Type:</div>
            <div className="flex flex-wrap gap-2 md:flex-nowrap">
              <button
                className={`rounded-lg border p-2 text-sm font-semibold ${isPublic ? "bg-black text-white" : "bg-white text-black"}`}
                onClick={() => handleAuctionTypeToggle("Public")}
              >
                Public
              </button>
              <button
                className={`rounded-lg border p-2 text-sm font-semibold ${isPrivate ? "bg-black text-white" : "bg-white text-black"}`}
                onClick={() => handleAuctionTypePrivate("Private")}
              >
                Private
              </button>
              <button
                className={`rounded-lg border p-2 text-sm font-semibold ${isOffline ? "bg-black text-white" : "bg-white text-black"}`}
                onClick={() => handleAuctionTypeOffline("Offline")}
              >
                Offline Record
              </button>
            </div>
          </div> }
          {/* emd Checkbox */}
          { <div className="md:items-top flex flex-col gap-1 md:flex-row md:space-x-2">
            <label className="flex items-center text-sm font-medium md:text-base">
              <input
                type="checkbox"
                checked={isEmd}
                onChange={(e) => setIsEmd(e.target.checked)}
                className={`custom-checkbox mr-2 text-sm md:text-base`}
              />
              Request to Enable Dynamic EMD(Earnest Money Deposit) previlege for Bidders
            </label>
          </div> }
        </div>
      </div>
      <div className="mt-8 flex justify-center">
        <button
          className={`w-full rounded-md border border-black px-6 py-3 md:w-1/3 ${
            isFormValid && !isLoading
              ? "cursor-pointer bg-black text-white"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
          onClick={handleFormSubmit}
          disabled={!isFormValid && isLoading}
        >
          {isLoading ? "Loading..." : "Host"}
        </button>
        {!isFormValid && (
          <div className="ml-4 mt-2 font-bold text-red-500">
            Please fill all details
          </div>
        )}
      </div>
    </div>
  );
};

export default HostAuction;
