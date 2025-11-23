import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { fetchProductById, updateProductVariants } from "@/api/directSellApi";
import Carousel from "./../../components/ui/carousel";
import { toast } from "sonner";

const ProductUpdate = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedOption1, setSelectedOption1] = useState("");
  const [updates, setUpdates] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await fetchProductById(productId);
        setProduct(data);
        if (
          data.variants &&
          data.variants.inputList1 &&
          data.variants.inputList1.length > 0
        ) {
          setSelectedOption1(data.variants.inputList1[0].value);
        }
      } catch (error) {
        console.error("Error fetching product data:", error);
      }
    };
    fetchProduct();
  }, [productId]);

  if (!product) return <div>Loading...</div>;

  const validateInputs = (option1Value, option2Value, field, value) => {
    let error = null;
    if (value < 0) {
      error = `${field.charAt(0).toUpperCase() + field.slice(1)} cannot be negative`;
    } else if (field === "discount" && value > 100) {
      error = "Discount cannot be greater than 100";
    }

    setErrors((prevErrors) => {
      const existingErrorIndex = prevErrors.findIndex(
        (err) => err.option1Value === option1Value && err.option2Value === option2Value && err.field === field
      );

      if (existingErrorIndex !== -1) {
        const newErrors = [...prevErrors];
        if (error) {
          newErrors[existingErrorIndex] = { option1Value, option2Value, field, error };
        } else {
          newErrors.splice(existingErrorIndex, 1);
        }
        return newErrors;
      } else if (error) {
        return [...prevErrors, { option1Value, option2Value, field, error }];
      } else {
        return prevErrors;
      }
    });

    return !error;
  };

  const handleOption1Change = (value) => {
    setSelectedOption1(value);
  };

  const handleInputChange = (option1Value, option2Value, field, value) => {
    const valid = validateInputs(option1Value, option2Value, field, value);
    if (!valid) return;

    setProduct((prevProduct) => {
      const updatedProduct = { ...prevProduct };
      const option1 = updatedProduct.variants.inputList1.find(
        (o) => o.value === option1Value,
      );
      if (option1) {
        const option2 = option1.inputList2.find(
          (o) => o.value === option2Value,
        );
        if (option2) {
          option2[field] = parseInt(value, 10);
        }
      }
      return updatedProduct;
    });

    setUpdates((prevUpdates) => {
      const existingUpdate = prevUpdates.find(
        (update) =>
          update.option1Value === option1Value &&
          update.option2Value === option2Value,
      );

      if (existingUpdate) {
        return prevUpdates.map((update) =>
          update.option1Value === option1Value &&
          update.option2Value === option2Value
            ? { ...update, [field]: parseInt(value, 10) }
            : update,
        );
      }

      return [
        ...prevUpdates,
        { option1Value, option2Value, [field]: parseInt(value, 10) },
      ];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (errors.length > 0) {
      toast.error("Please fix the validation errors before submitting.");
      return;
    }
    try {
      await updateProductVariants(productId, product.variants);
      toast.success("Product variants updated successfully");
    } catch (error) {
      toast.error("Error updating product variants:", error);
    }
  };

  const currentOption1 = product.variants.inputList1.find(
    (option) => option.value === selectedOption1,
  );

  return (
    <div>
      <div className="mx-4 border-b-2 border-black p-4 text-base font-bold sm:text-lg">
        Product ID : {product.productId}
      </div>

      <div className="px-5">
        <div className="mt-4 flex w-full flex-row items-center gap-2 sm:items-start">
          <div className="sm:5/12 w-5/12 lg:w-2/12">
            <Carousel images={product.imageURL} />
          </div>

          <div className="sm:7/12 ml-2 w-7/12">
            <div className="text-xs font-bold text-gray-500 sm:text-sm md:text-base">
              <div className="break-words">{product.productService}</div>
            </div>
            <div className="font-bold sm:text-xl">{product.brand}</div>
            <div className="mt-3 text-sm sm:mt-5 sm:text-base md:text-base">
              Category: <span className="font-bold">{product.category}</span>
            </div>
            <div className="mt-3 text-sm sm:mt-5 sm:text-base md:text-base">
              Sub Category:{" "}
              <span className="font-bold">{product.subcategory}</span>
            </div>
            <div className="mt-3 flex items-center text-sm sm:mt-5 sm:text-base md:text-base">
              Model:{" "}
              <div className="ml-2 w-5/12 rounded-md border-gray-100 bg-gray-100 px-2 py-1 text-gray-600">
                {product.modelNumber}
              </div>
            </div>
          </div>

          <div className="w-3/12 mr-4">
            <button
              className="rounded-md border-2 border-black p-3 px-6 font-semibold w-full"
              onClick={handleSubmit}
            >
              Update Details
            </button>
            {errors.length > 0 && (
              <div className="mt-2 text-red-600">
                {errors.map((error, index) => (
                  <div key={index}>{error.error}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        {product.variants && (
          <div className="mb-2 mt-4">
            <div className="flex items-center">
              <label className="mr-4 block font-bold text-gray-700">
                {product.variants.selectedOption1.label}:
              </label>
              {product.variants.inputList1.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleOption1Change(option.value)}
                  className={`mr-2 rounded-md border px-4 py-2 ${
                    selectedOption1 === option.value
                      ? "bg-black text-white"
                      : "border-black bg-white"
                  }`}
                >
                  {option.value}
                </button>
              ))}
            </div>

            {currentOption1 && (
              <div className="mt-1 w-1/3">
                <div className="grid grid-cols-3 gap-4 font-bold text-gray-700 mt-4">
                  <div>{product.variants.selectedOption2.label}</div>
                  <div className="text-center">Quantity</div>
                  <div className="text-center">Discount</div>
                </div>
                {currentOption1.inputList2.map((option) => (
                  <div
                    key={option.value}
                    className="mt-2 grid grid-cols-3 items-center gap-4"
                  >
                    <div>{option.value}</div>
                    <input
                      type="number"
                      value={option.quantity}
                      onChange={(e) =>
                        handleInputChange(
                          selectedOption1,
                          option.value,
                          "quantity",
                          e.target.value,
                        )
                      }
                      className="block w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                    <input
                      type="number"
                      value={option.discount}
                      onChange={(e) =>
                        handleInputChange(
                          selectedOption1,
                          option.value,
                          "discount",
                          e.target.value,
                        )
                      }
                      className="block w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductUpdate;