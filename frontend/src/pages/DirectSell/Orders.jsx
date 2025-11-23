import { fetchOrdersBySellerId} from "@/api/directSellApi";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "@/redux/dispatch/useAuth";
import NotAuthenticated from "@/components/NotAuthenticated";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import Carousel from "@/components/ui/carousel";


//apis
import { useParams } from "react-router";

const Orders = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const { auth, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleBackButtonEvent = (e) => {
      e.preventDefault();
      navigate("/direct-sell"); // Navigate to the previous page
    };

    window.onpopstate = handleBackButtonEvent;

    return () => {
      window.onpopstate = null; // Clean up the event handler
    };
  }, [navigate]);

  useEffect(() => {
    if (orderId) {
      const fetchOrder = async () => {
        try {
          const data = await fetchOrdersBySellerId(orderId);
          setOrder(data);
          // Pre-fill the form fields with existing order data
          setBrand(data.product.brand);
          setOrderService(data.product.productService);
          setDescription(data.description);
          setModelNumber(data.modelNumber);
          setMrp(data.mrp);
          setSeller(data.seller);
          setCountry(data.country);
          if (["Pending", "Cancelled"].includes(data.status)) {
            setIsDisabled(true);
          }
        } catch (error) {
          console.error("Error fetching order data:", error);
        }
      };
      fetchOrder();
    }
  }, [orderId]);

  //   add order


  const [brand, setBrand] = useState("");
  const [orderService, setOrderService] = useState("");
  const [description, setDescription] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [mrp, setMrp] = useState("");
  const [seller, setSeller] = useState("");
  const [country, setCountry] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const [error, setError] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);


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

      const data = {
        _id: order._id,
        brand,
        hostName: auth.user.userName,
        hostId: auth.user.id,
        orderService,
        modelNumber,
        description,
        seller,
        country,
        mrp,
        imageURL: order.imageURL,
      };
      setIsLoading(true);
      await addOrder(data);
      toast.success("Order updated successfully");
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
        orderService &&
        description &&
        modelNumber &&
        seller &&
        country &&
        mrp 
      );
    };
    setIsFormValid(validateForm());
  }, [
    brand,
    orderService,
    description,
    seller,
    country,
    modelNumber,
    mrp,
  ]);

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  };

  if (!order) return <div>Loading...</div>;

  return (
    <div className="mb-10">
      <div className="mx-4 border-b-2 border-black p-4 text-base font-bold sm:text-lg">
        Order ID : {order?.orderId}
      </div>
      <div className="px-5">
        <div className="mt-4 flex w-full flex-row items-center gap-2 sm:items-start">
          <div className="sm:5/12 w-5/12 lg:w-2/12">
            <Carousel images={order?.imageURL} />
          </div>


          <div className="mr-4 w-3/12 flex flex-col gap-2">
          {
            (order.status === "Unlist" || order.status === "Listed") && (
              <button
              className="w-full rounded-md border-2 border-black  p-3 px-6 font-semibold "
              onClick={handleFormSubmit}
            >
              Update Details
            </button>
            ) 
          }
            
            <button
              className="w-full rounded-md border-2 border-black bg-black p-3 px-6 font-semibold text-white"
              disabled
            >
              {order?.status}
            </button>
          </div>
        </div>
        {order.status === "Cancelled" ? (
          <div className="mt-6 flex items-center  border-y-2 border-black p-4 shadow-sm">
          <div>Remarks:</div>
          <input
            type="text"
            className="ml-4 w-full rounded-md border-gray-600 bg-gray-200 opacity-30 p-1 px-2 text-sm font-medium text-black"
            value={order.remarks}
            disabled
          />
        </div>
        ) : (
          <></>
        )}
        <div className="mt-3 flex flex-col space-y-3 md:w-full px-4 py-2">
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">Brand</label>
            <input
              type="text"
              placeholder="Brand name"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={brand}
              maxLength={20}
              onChange={(e) => setBrand(e.target.value)}
              disabled={isDisabled} 
            />
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
            <label className="block font-semibold md:w-1/4">
              Order/service
            </label>
            <input
              type="text"
              placeholder="Order or service name"
              className="w-full rounded-md border border-gray-300 p-2 md:w-3/4"
              value={orderService}
              onChange={(e) => setOrderService(e.target.value)}
              disabled={isDisabled}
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
              disabled={isDisabled}
              placeholder="Price of the order"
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
              disabled={isDisabled}
              maxLength={30}
            ></input>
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
              disabled={isDisabled}
              maxLength={30}
            ></textarea>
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
              disabled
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
              disabled
            ></input>
          </div>
        </div>
 
      </div>
    </div>
  );
};

export default Orders;