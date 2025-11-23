import React, { useEffect, useState } from 'react';
import { FaArrowLeft, FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router";
import axiosInstance from '@/api/axios';
import useAuth from '@/redux/dispatch/useAuth';
import profileImage from "@/assets/profile.png";
import {
  Card,
  CardContent,
  CardCenteredContent
} from "@/components/ui/card";
import { FaInfoCircle } from 'react-icons/fa';
import { MdDeleteOutline } from "react-icons/md";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemWithHeader
} from "@/components/ui/dropdown-menu";
import CartPopup from './CartPopup';

const ConsultAssist = ({ receiver }) => {
  const [promotions, setPromotions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [cart, setCart] = useState({});
  const [selectedType, setSelectedType] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const { auth } = useAuth();
  const navigate = useNavigate();
  const id = auth.user.id;

  // Fetch Promotions and Appointments
  const fetchPromotions = async () => {
    try {
      const response = await axiosInstance.get(`/consultation/promotion/templete/user/${receiver._id}`);
      setPromotions(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await axiosInstance.get(`/consultation/appointment/templete/user/${receiver._id}`);
      setAppointments(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCoupons = async () => {
    try {
      const response = await axiosInstance.get(`/consultation/coupon/user/${receiver._id}`);
      setCoupons(response.data);console.log(response.data)
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await axiosInstance.get(`/consultation/cart/self/${receiver._id}`);
      setCart(response.data.cart);
    } catch (error) {
      console.error(error);
    }
  };

  const updateCart = async (updatedCart) => {
  try {
    const response = await axiosInstance.put('/consultation/cart/self/update', {
      consultantId: receiver._id,
      cart: updatedCart
    });
    console.log('Cart updated:', response.data);
  } catch (error) {
    console.error('Error updating cart:', error);
  }
};

  useEffect(() => {
    fetchPromotions();
    fetchAppointments();
    fetchCoupons();
    fetchCart();
  }, [receiver]);

  const handleCardClick = (type) => {
    setSelectedType(type);
    setSelectedItem(null);
  };

  const handleItemClick = (item) => {console.log(item);
    setSelectedItem(item);
  };

  const handleBackClick = () => {
    if (selectedItem) {
      setSelectedItem(null);
    } else if (selectedType) {
      setSelectedType(null);
    } else {
      navigate(-1);
    }
  };

  const renderHeader = () => (
    <div className="flex justify-between border-b border-gray-300 items-center mb-4 p-4 sticky top-0 bg-white z-1">
      <button onClick={handleBackClick} className="p-2 bg-white text-black rounded-full">
        <FaArrowLeft className="h-4 w-4" />
      </button>
<div className="flex-1 flex justify-left items-center">
      <span className="ml-2 font-semibold">
        {selectedItem ? selectedItem.title : selectedType === 'promotions' ? 'Promotions' : selectedType === 'appointments' ? 'Appointments' : ''}
      </span>

      {selectedType === 'appointments' && selectedItem?.description && (
        <div className="relative w-full ml-2 group">
          <FaInfoCircle className="cursor-pointer text-gray-500" /> {/* Circle Icon */}

          <div className="absolute left-1/4 transform -translate-x-1/2 mt-1 hidden group-hover:block bg-gray-700 text-white text-xs rounded-lg py-1 px-2 z-10">
            {selectedItem.description}
          </div>
        </div>
      )}
    </div>
      <div className="flex-1 flex justify-left items-center">
        {receiver?.profileImage ? (
          <img src={receiver.profileImage} alt="profile" className="h-10 w-10 rounded-full" />
        ) : (
          <img src={profileImage} alt="default-profile" className="h-10 w-10 rounded-full" />
        )}
        <span className="ml-2 font-semibold">@{receiver.userName}</span>
      </div>
      <div className="flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger className="p-2 bg-white border rounded-full shadow-sm mr-2">
            Offers
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {coupons.length > 0 ? (
              coupons.map((coupon) => (
                <DropdownMenuItemWithHeader
                  key={coupon._id}
                  header={
                    coupon.promotion
                      ? `${coupon.promotion.offer} Get 1 Free`
                      : coupon.appointment
                      ? `${coupon.appointment.discount}% OFF`
                      : 'Coupon'
                  }
                  content={
                    coupon.promotion
                      ? `on Promotions, COUPON: ${coupon.code}`
                      : coupon.appointment
                      ? `on Appointments, COUPON: ${coupon.code}`
                      : `COUPON: ${coupon.code}`
                  }
                  onSelect={() => handleCouponSelect(coupon)}
                />
              ))
            ) : (
              <DropdownMenuItem disabled>No coupons available</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
<button className="p-2 bg-white rounded-full" onClick={() => setIsCartOpen(true)}>
  <FaShoppingCart className="h-5 w-5" />
</button>
      </div>
    </div>
  );

const handleCouponSelect = (coupon) => {
  let isValidCoupon = true;

  // Check if the coupon has a promotion and if the cart has promotions
  if (coupon.promotion && (!cart.promotions || cart.promotions.length === 0)) {
    console.log(`Cannot apply coupon: ${coupon.code}. No promotions in the cart.`);
    isValidCoupon = false;
  }

  // Check if the coupon has an appointment discount and if the cart has an appointment
  if (coupon.appointment && !cart.appointment) {
    console.log(`Cannot apply coupon: ${coupon.code}. No appointment in the cart.`);
    isValidCoupon = false;
  }

  // Apply the coupon if it passed all checks
  if (isValidCoupon) {
    console.log(`Coupon selected: ${coupon.code}`, cart);

    setCart(prevCart => {
      // Initialize coupons if not present
      const updatedCoupons = { ...prevCart.coupons };

      // Add the new coupon based on its type
      if (coupon.promotion) {
        updatedCoupons.promotion = coupon._id;
      } else if (coupon.appointment) {
        updatedCoupons.appointment = coupon._id;
      }

      const updatedCart = {
        ...prevCart,
        coupons: updatedCoupons,
      };

      updateCart(updatedCart);

      return updatedCart;
    });
  }
};

  const renderInitialCards = () => (
    <div className="flex justify-center items-center space-x-4 mt-8">
      <Card className="w-48 h-48 shadow-lg cursor-pointer" onClick={() => handleCardClick('promotions')}>
        <CardCenteredContent>
          <span className="text-lg font-bold">Promotions</span>
        </CardCenteredContent>
      </Card>
      <Card className="w-48 h-48 shadow-lg cursor-pointer" onClick={() => handleCardClick('appointments')}>
        <CardCenteredContent>
          <span className="text-lg font-bold">Appointments</span>
        </CardCenteredContent>
      </Card>
    </div>
  );

  const renderPromotions = () => (
    <div className="flex justify-center items-center space-x-4 mt-8">
      {promotions.map((promotion) => (
        <Card key={promotion._id} className="w-48 h-48 shadow-lg cursor-pointer" onClick={() => handleItemClick(promotion)}>
        <CardCenteredContent>
          <span className="text-lg font-bold">{promotion.title}</span>
        </CardCenteredContent>
        </Card>
      ))}
    </div>
  );

  const renderAppointments = () => (
    <div className="flex justify-center items-center space-x-4 mt-8">
      {appointments.map((appointment) => (
        <Card key={appointment._id} className="w-48 h-48 shadow-lg cursor-pointer" onClick={() => handleItemClick(appointment)}>
        <CardCenteredContent>
          <span className="text-lg font-bold">{appointment.title}</span>
        </CardCenteredContent>
        </Card>
      ))}
    </div>
  );

const renderSelectedItem = () => (
  <>
    <div className="bg-gray-100 p-2 mb-4 rounded shadow-md text-gray-700 text-center aspect-square">
      {selectedItem.note}
    </div>

    <div className="flex justify-center items-center space-x-4 mt-8">
      {selectedType === 'promotions' ?
        selectedItem.promotion.map((promotion) => {
          // Check if the promotion._id exists in cart.products
          const productCount = cart?.promotions?.filter(product => product.reference === promotion._id).length;

          return (
            <Card key={promotion._id} className="w-48 h-48 shadow-lg cursor-pointer">
              <CardContent className="p-4">
                <h2 className="text-xl font-bold text-center mb-4">{promotion.type}</h2>
                <p className="text-center">Price:</p>
                <h2 className="text-xl font-bold text-center mb-4">Rs. {promotion.price}/-</h2>
                <div className="flex mt-10">
                  <button 
                    className="py-1 px-2 text-sm bg-black text-white rounded-lg mr-2" 
                    onClick={() => window.open(promotion.reference, '_blank')}
                  >
                    Demo
                  </button>
                  {productCount > 0 ? (
<div className="w-full shadow-md py-[1px] bg-gray-100 border-solid border-[1px] border-gray-200 text-slate-600 font-bold rounded-lg text-center flex justify-between items-center">
  {/* Minus Button */}
  <button 
    className="text-md font-bold px-2" 
    onClick={() => removeFromCart(promotion._id, 'promotion')}
    disabled={productCount === 0} // Disable if product count is 0
  >
    -
  </button>

  {/* Display Product Count */}
  <span className="px-2">
    {productCount}
  </span>

  {/* Plus Button */}
  <button 
    className="text-md font-bold px-2" 
    onClick={() => addToCart(promotion._id, 'promotion')}
  disabled={productCount >= promotion.maxQuantity}
  >
    +
  </button>
</div>
                  ) : (
                    <button 
                      className="w-full shadow-md py-[1px] bg-gray-100 border-solid border-[1px] border-gray-200 text-slate-600 font-bold rounded-lg" 
                      onClick={() => addToCart(promotion._id, 'promotion')}
                    >
                      ADD
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })
      :
        selectedItem.appointment.map((appointment) => {
          // Check if the appointment._id exists in cart.products
          const productCount = cart?.appointment?.reference === appointment._id;

          return (
            <Card key={appointment._id} className="w-48 h-48 shadow-lg cursor-pointer">
              <CardContent className="p-4">
                <h2 className="text-xl font-bold text-center mb-4">{appointment.time} {appointment.unit.charAt(0).toUpperCase() + appointment.unit.slice(1)}</h2>
                <p className="text-center">Price:</p>
                <h2 className="text-xl font-bold text-center mb-4">Rs. {appointment.price}/-</h2>
                {productCount > 0 ? (
                <div className="flex mt-10">
                  <button 
                    className="py-1 px-2 text-sm bg-red-600 text-white rounded-lg mr-2" 
                    onClick={() => removeFromCart(appointment._id, 'appointment')}
                  >
                    <MdDeleteOutline />
                  </button>
                  <div 
                    className="w-full shadow-md py-[1px] bg-gray-100 border-solid border-[1px] border-gray-200 text-slate-600 font-bold rounded-lg text-center"
                    onClick={() => setIsCartOpen(true)}
                  >
                    Go to cart
                  </div>
                  </div>
                ) : (
                  <button 
                    className="w-full shadow-md mt-6 py-[1px] bg-gray-100 border-solid border-[1px] border-gray-200 text-slate-600 font-bold rounded-lg" 
                    onClick={() => addToCart(appointment._id, 'appointment')}
                  >
                    ADD
                  </button>
                )}
              </CardContent>
            </Card>
          );
        })}
    </div>
  </>
);

// Add product to cart
const addToCart = (id, type) => {console.log(cart);
  setCart(prevCart => {
    if (type === 'appointment') {
      // Replace the existing appointment with the new one
      const updatedCart = {
        ...prevCart,
        appointment: { reference: id, parent: selectedItem._id },
      };

      updateCart(updatedCart);

      return updatedCart;
    } else if (type === 'promotion') {
      // Add promotion to the promotions array
      let updatedPromotions = prevCart.promotions ? [...prevCart.promotions] : [];
      updatedPromotions.push({ reference: id, parent: selectedItem._id });
      const updatedCart = {
        ...prevCart,
        promotions: updatedPromotions
      };

      updateCart(updatedCart);

      return updatedCart;
    }

    return prevCart; // In case of unknown type, return the cart unchanged
  });
};

// Remove product from cart
const removeFromCart = (id, type) => {
  if (type === 'appointment') {
    // Clear the appointment if the ID matches
    if (cart.appointment?.reference === id) {
      setCart(prevCart => {const updatedCart = ({
        ...prevCart,
        appointment: null, // Remove the appointment
      })

      updateCart(updatedCart);

      return updatedCart;
      });
    }
  } else if (type === 'promotion') {
    // Find and remove the promotion from the promotions array
    const index = cart.promotions.findIndex(promo => promo.reference === id);

    if (index !== -1) {
      setCart(prevCart => {
        const updatedPromotions = [...prevCart.promotions];
        updatedPromotions.splice(index, 1); // Remove the promotion
        const updatedCart = {
          ...prevCart,
          promotions: updatedPromotions,
        };

      updateCart(updatedCart);

      return updatedCart;
      });
    }
  }
};

  return (
    <div className="flex flex-col h-full">
      {renderHeader()}
      {!selectedType && renderInitialCards()}
      {selectedType === 'promotions' && !selectedItem && renderPromotions()}
      {selectedType === 'appointments' && !selectedItem && renderAppointments()}
      {selectedItem && renderSelectedItem()}
{isCartOpen && (
  <CartPopup
    cart={cart}
    setCart={setCart}
    updateCart={updateCart}
    receiver={receiver}
promotions = {cart.promotions?.map(product => {
  const parent = promotions.find(promo => promo._id === product.parent);
  
  if (parent) {
    return {
      ...parent,
      // Filter the promotions array to include only matching promotions based on reference
      promotion: parent.promotion.filter(promo => promo._id === product.reference)
    };
  }
  
  return null;
}).filter(Boolean)
}
    appointment={appointments.filter(parent => 
  cart.appointment?.parent === parent._id
).map(parent => ({
    ...parent,
    // Filter the appointment array inside each parent to only include those with matching references
    appointment: parent.appointment.filter(appoint => 
      cart.appointment.reference === appoint._id
    )[0]
  }))[0]
}
    selectedCoupons={coupons.reduce((acc, coupon) => {
  if (coupon._id === cart.coupons?.appointment) {
    acc.appointment = coupon;
  } else if (coupon._id === cart.coupons?.promotion) {
    acc.promotion = coupon;
  }
  return acc;
}, { appointment: null, promotion: null })}
    rawCoupons={coupons}
    handleCouponSelect={handleCouponSelect}
    addToCart={addToCart}
    removeFromCart={removeFromCart}
    onClose={() => setIsCartOpen(false)}
  />
)}
    </div>
  );
};

export default ConsultAssist;