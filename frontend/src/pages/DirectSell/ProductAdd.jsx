import React, { useEffect, useState } from "react";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import NotAuthenticated from "@/components/NotAuthenticated";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import Carousel from "@/components/ui/carousel";
import CreatableSelect from "react-select/creatable";
import { AiOutlinePlusCircle, AiOutlineMinusCircle } from "react-icons/ai";

//apis
import { addProduct } from "@/api/directSellApi";
import { add } from "date-fns";


const AddProduct = () => {
  const location = useLocation();
  const { auth, isAuthenticated } = useAuth();
  const { sellImages } = location.state; // Assume sellImages is an array of image URLs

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

  const categories = [
    { value: "Fashion", label: "Fashion" },
    { value: "Electronics", label: "Electronics" },
  ];

  const subcategories = {
    Fashion: [
      { value: "Men Fashion", label: "Men Fashion" },
      { value: "Women Fashion", label: "Women Fashion" },
    ],
    Electronics: [
      { value: "Mobiles", label: "Mobiles" },
      { value: "Laptops", label: "Laptops" },
    ],
  };

  const [brand, setBrand] = useState("");
  const [productService, setProductService] = useState("");
  const [description, setDescription] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [mrp, setMrp] = useState("");
  const [serviceableLocations, setServiceableLocations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [seller, setSeller] = useState("");
  const [country, setCountry] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const [error, setError] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAllIndiaSelected, setIsAllIndiaSelected] = useState(false);
  const navigate = useNavigate();

  // State for the first selected option
  const [selectedOption1, setSelectedOption1] = useState(null);

  // State for the second selected option
  const [selectedOption2, setSelectedOption2] = useState(null);

  // State for the first list of inputs
  const [inputList1, setInputList1] = useState([
    { id: 1, value: "", selectedOption2: null, inputList2: [] },
  ]);

  // State for the second list of inputs
  const [inputList2, setInputList2] = useState([
    { id: 1, value: "", quantity: 0, discount: 0 },
  ]);

  // Options for the first dropdown
  const [options1, setOptions1] = useState([
    { value: "Color", label: "Color" },
    { value: "Variant", label: "Variant" },
  ]);

  // Options for the second dropdown
  const [options2, setOptions2] = useState([
    { value: "Variant", label: "Variant" },
    { value: "Size", label: "Size" },
    { value: "Specs", label: "Specs" },
  ]);

  // State to hold the combined variants information
  const [variants, setVariants] = useState({
    selectedOption1: null,
    inputList1: [null],
  });

  // Effect to update the variants state whenever selectedOption1 or inputList1 changes
  useEffect(() => {
    setVariants({ selectedOption1,selectedOption2, inputList1 });
  }, [selectedOption1,selectedOption2, inputList1]);

  // Effect to update inputList1 whenever inputList2 or selectedOption2 changes
  useEffect(() => {
    const updatedInputList1 = inputList1.map((item) => ({
      ...item,
      selectedOption2: selectedOption2,
      inputList2: inputList2,
    }));
    setInputList1(updatedInputList1);
  }, [inputList2, selectedOption2]);

  // Function to create a new option for the first dropdown
  const handleCreateOption1 = (inputValue) => {
    const newOption = { value: inputValue, label: inputValue };
    setOptions1([...options1, newOption]);
    setSelectedOption1(newOption);
  };

  // Function to create a new option for the second dropdown
  const handleCreateOption2 = (inputValue) => {
    const newOption = { value: inputValue, label: inputValue };
    setOptions2([...options2, newOption]);
    setSelectedOption2(newOption);
  };

  // Function to handle changes in the first list of inputs
  const handleInputChange1 = (e, index) => {
    const newList = [...inputList1];
    newList[index].value = e.target.value;
    setInputList1(newList);
  };

  // Function to handle changes in the second list of inputs
  const handleInputChange2 = (e, index) => {
    const newList = [...inputList2];
    newList[index].value = e.target.value;
    setInputList2(newList);
  };

  // Function to add a new input to the first list
  const handleAddInput1 = () => {
    const newId = inputList1.length + 1;
    setInputList1([
      ...inputList1,
      {
        id: newId,
        value: "",
        selectedOption2: selectedOption2,
        inputList2: inputList2,
      },
    ]);
  };

  // Function to add a new input to the second list
  const handleAddInput2 = () => {
    const newId = inputList2.length + 1;
    const newList = [
      ...inputList2,
      { id: newId, value: "", quantity: 0, discount: 0 },
    ];
    setInputList2(newList);
  };

  // Function to remove an input from the first list
  const handleRemoveInput1 = (index) => {
    const newList = [...inputList1];
    newList.splice(index, 1);
    setInputList1(newList);
  };

  // Function to remove an input from the second list
  const handleRemoveInput2 = (index) => {
    const newList = [...inputList2];
    newList.splice(index, 1);
    setInputList2(newList);
  };

  // product details //

  const [details, setDetails] = useState([{ feature: "", specification: "" }]);

  const handleAddFields = () => {
    setDetails([...details, { feature: "", specification: "" }]);
  };

  const handleRemoveFields = (index) => {
    const values = [...details];
    values.splice(index, 1);
    setDetails(values);
  };

  const handleChangeInput = (index, event) => {
    const values = [...details];
    if (event.target.name === "feature") {
      values[index].feature = event.target.value;
    } else {
      values[index].specification = event.target.value;
    }
    setDetails(values);
  };

  //category and subcategory //

  const handleCategoryChange = (selectedOption) => {
    setSelectedCategory(selectedOption);
    setSelectedSubcategory(null); // Reset subcategory when category changes
  };

  const handleSubcategoryChange = (selectedOption) => {
    setSelectedSubcategory(selectedOption);
  };

  //
  const handleFileChange = (event, setter) => {
    setter(event.target.files[0]);
  };

  const handleFormSubmit = async () => {
    const validateForm = () => {
      let newError = {};

      if (mrp <= 0) {
        newError.mrp = "M.R.P cannot be zero or negative";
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
        brand,
        hostName: auth.user.userName,
        hostId: auth.user.id,
        productService,
        modelNumber,
        description,
        category: selectedCategory.value,
        subcategory: selectedSubcategory.value,
        variants,
        seller,
        country,
        mrp,
        details,
        location: isAllIndiaSelected
          ? indianStatesAndUnionTerritory
          : locations,
        imageURL: sellImages,
      };
      setIsLoading(true);
      await addProduct(data);
      toast.success("Product added successfully");
      setIsLoading(false);
      navigate("/direct-sell");
    } catch (error) {
      console.error(error.response.data);
      toast.error("Something went wrong! Please try again");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const validateForm = () => {
      return (
        brand &&
        productService &&
        description &&
        selectedCategory &&
        selectedSubcategory &&
        modelNumber &&
        seller &&
        country &&
        mrp &&
        serviceableLocations.length &&
        selectedOption1 &&
        selectedOption2 &&
        inputList1.every((item) => item.value.trim() !== "") &&
        inputList2.every((item) => item.value.trim() !== "") &&
        details.every(
          (detail) =>
            detail.feature.trim() !== "" && detail.specification.trim() !== "",
        )
      );
    };
    setIsFormValid(validateForm());
  }, [
    brand,
    productService,
    description,
    seller,
    selectedCategory,
    selectedSubcategory,
    country,
    modelNumber,
    mrp,
    serviceableLocations,
    selectedOption1,
    selectedOption2,
    inputList1,
    inputList2,
    details,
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
        <h1 className="border-b-2 border-black p-3 text-xl font-bold">
          Add Product
        </h1>
      </div>

      {/* Container */}
      <div className="mt-2 flex flex-col space-y-3 md:flex-row md:space-x-8 md:space-y-0">
        {/* Left Section */}
        <div className="flex items-center space-y-4 md:w-3/5 md:flex-col">
          <div className="h-8/12 xl:h-8/12 w-8/12 md:h-auto md:w-full xl:w-8/12">
            <Carousel images={sellImages} />
          </div>

          <div className="mx-auto w-full xl:h-auto xl:w-8/12">
            <div>
              <label htmlFor="category">Category</label>
              <Select
                id="category"
                value={selectedCategory}
                onChange={handleCategoryChange}
                options={categories}
                placeholder="Select Category"
              />
            </div>

            <div className="mb-4 mt-4">
              <label htmlFor="subcategory">Sub Category</label>
              <Select
                id="subcategory"
                value={selectedSubcategory}
                onChange={handleSubcategoryChange}
                options={
                  selectedCategory ? subcategories[selectedCategory.value] : []
                }
                placeholder="Select Subcategory"
                isDisabled={!selectedCategory}
              />
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="mt-3 flex flex-col space-y-3 md:w-full">
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">Brand</label>
            <input
              type="text"
              placeholder="Brand name"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={brand}
              maxLength={20}
              onChange={(e) => setBrand(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Product/service
            </label>
            <input
              type="text"
              placeholder="Product or service name"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={productService}
              onChange={(e) => setProductService(e.target.value)}
              required
              maxLength={30}
            ></input>
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">M.R.P</label>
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
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              required
              placeholder="Price of the product"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
            />
          </div>
          {error.mrp && (
            <div className="font-bold text-red-500">{error.mrp}</div>
          )}

          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">Model</label>
            <input
              type="text"
              placeholder="Model number"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={modelNumber}
              onChange={(e) => setModelNumber(e.target.value)}
              required
              maxLength={30}
            ></input>
          </div>

          {/* variants */}
          <div className="flex flex-col space-y-4">
            <div className="flex flex-row items-start space-x-2">
              <div className="w-1/4">
                <CreatableSelect
                  placeholder="Select/Add"
                  options={options1}
                  value={selectedOption1}
                  onChange={setSelectedOption1}
                  onCreateOption={handleCreateOption1}
                  isClearable
                  className="w-full"
                />
              </div>
              <div className="grid w-3/4 grid-cols-4 gap-4">
                {inputList1.map((input, index) => (
                  <div
                    key={input.id}
                    className="flex min-w-0 items-center space-x-1"
                  >
                    <input
                      type="text"
                      value={input.value}
                      onChange={(e) => handleInputChange1(e, index)}
                      maxLength={10}
                      placeholder={`Add a ${selectedOption1 ? selectedOption1.label : ""}`}
                      className="min-w-0 flex-grow rounded border border-gray-300 px-2 py-2"
                    />
                    {index === inputList1.length - 1 ? (
                      <button onClick={handleAddInput1} className="ml-2">
                        <AiOutlinePlusCircle size={24} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRemoveInput1(index)}
                        className="ml-2"
                      >
                        <AiOutlineMinusCircle size={24} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-row items-start space-x-2">
              <div className="w-1/4">
                <CreatableSelect
                  placeholder="Select/Add"
                  options={options2}
                  value={selectedOption2}
                  onChange={setSelectedOption2}
                  onCreateOption={handleCreateOption2}
                  isClearable
                  className="w-full"
                />
              </div>
              <div className="grid w-3/4 grid-cols-4 gap-4">
                {inputList2.map((input, index) => (
                  <div
                    key={input.id}
                    className="flex min-w-0 items-center space-x-1"
                  >
                    <input
                      type="text"
                      value={input.value}
                      maxLength={10}
                      onChange={(e) => handleInputChange2(e, index)}
                      placeholder={`Add a ${selectedOption2 ? selectedOption2.label : ""}`}
                      className="min-w-0 flex-grow rounded border border-gray-300 px-2 py-2"
                    />
                    {index === inputList2.length - 1 ? (
                      <button onClick={handleAddInput2} className="ml-2">
                        <AiOutlinePlusCircle size={24} />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRemoveInput2(index)}
                        className="ml-2"
                      >
                        <AiOutlineMinusCircle size={24} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/*  */}

          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">Description</label>
            <textarea
              type="text"
              placeholder="Description"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={30}
            ></textarea>
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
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

          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Seller Details
            </label>
            <input
              type="text"
              placeholder="Company_Name/Name as per Pan"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              required
              maxLength={30}
            ></input>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Country of Origin
            </label>
            <input
              type="text"
              placeholder="Country Name"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              maxLength={20}
            ></input>
          </div>
        </div>
      </div>

      {/* Product details */}
      <div className="mt-4 px-4">
        <div className="border-b-2 border-black py-2 text-lg font-bold">
          Product Details
        </div>
        {details.map((detail, index) => (
          <div key={index} className="mt-4 flex items-center gap-4">
            <input
              type="text"
              placeholder="Feature"
              className="w-4/12 rounded-md border border-gray-300 p-2"
              name="feature"
              value={detail.feature}
              onChange={(event) => handleChangeInput(index, event)}
              required
              maxLength={30}
            />
            <input
              type="text"
              placeholder="Specification"
              className="w-4/12 rounded-md border border-gray-300 p-2"
              name="specification"
              value={detail.specification}
              onChange={(event) => handleChangeInput(index, event)}
              required
              maxLength={30}
            />
            {index === details.length - 1 ? (
              <button onClick={handleAddFields}>
                <AiOutlinePlusCircle size={24} />
              </button>
            ) : (
              <button onClick={() => handleRemoveFields(index)}>
                <AiOutlineMinusCircle size={24} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Button */}
      <div className="ml-4 mt-8 flex">
        <button
          className={`w-full rounded-md border border-black px-6 py-3 md:w-1/5 ${
            isFormValid && !isLoading
              ? "cursor-pointer bg-black text-white"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
          onClick={handleFormSubmit}
          disabled={!isFormValid && isLoading}
        >
          {isLoading ? "Loading..." : "Add to Catalogue"}
        </button>
        {!isFormValid && (
          <div className="ml-4 mt-2 font-bold text-red-500">
            Please fill all the fields
          </div>
        )}
      </div>
    </div>
  );
};

export default AddProduct;