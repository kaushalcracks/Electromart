// frontend/src/pages/Payment.jsx

import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../store/auth"; // Assuming you have auth context for user details

const Payment = () => {
  const location = useLocation();
  // Ensure cartItems are passed from Cart.jsx using navigate state
  const { grandTotal, cartItems } = location.state || {};
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    address: "",
    city: "",
    state: "",
    pincode: "",
    // We'll implicitly handle paymentMethod as online via Razorpay if this page is reached
  });
  const [loading, setLoading] = useState(false); // State for loading button

  // Function to load the Razorpay script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleConfirmPayment = async () => {
    setLoading(true); // Disable button immediately
    try {
      // Filter out invalid cart items before sending to backend
      const validCartItems = cartItems.filter(
        (item) => item.productId && item.productId._id && item.quantity > 0
      );

      if (validCartItems.length === 0) {
        alert(
          "Your cart is empty or contains invalid items. Please review your cart."
        );
        setLoading(false);
        return;
      }

      // Prepare payment data to send to backend
      const paymentData = {
        userId: user._id, // Assuming user is logged in
        grandTotal,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        paymentMethod: "Credit/Debit Card", // Default to online payment for Razorpay
        products: validCartItems.map((item) => ({
          // Send actual product IDs and quantities
          productId: item.productId._id,
          quantity: item.quantity,
        })),
      };

      console.log("Payment data being sent to backend:", paymentData);
      console.log("Original cartItems from location.state:", cartItems); // To debug if items are null initially

      // Step 1: Send request to backend to create a Payment record and Razorpay Order
      const response = await axios.post(
        "https://electromart-n-backend.onrender.com/api/payment",
        paymentData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`, // Send token
          },
        }
      );

      // Assuming backend responds with Razorpay order details upon success
      if (response.data.success && response.data.order) {
        const res = await loadRazorpayScript(); // Load Razorpay script dynamically

        if (!res) {
          alert("Razorpay SDK failed to load. Are you online?");
          setLoading(false);
          return;
        }

        const options = {
          key: response.data.key_id, // Your Razorpay Key ID from backend
          amount: response.data.order.amount, // Amount in paise
          currency: response.data.order.currency,
          name: "Electromart", // Your Business Name
          description: "Online Shopping Payment",
          order_id: response.data.order.id, // Razorpay Order ID from backend
          handler: async function (razorpayResponse) {
            // This function is called on successful payment
            console.log("Razorpay payment successful:", razorpayResponse);
            try {
              // Send success status back to your backend
              const updateRes = await axios.post(
                "https://electromart-n-backend.onrender.com/api/payment/update-status",
                {
                  internalPaymentId: response.data.paymentId, // Our internal payment ID
                  razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                  razorpayOrderId: razorpayResponse.razorpay_order_id,
                  razorpaySignature: razorpayResponse.razorpay_signature,
                  status: "Paid", // Explicitly 'Paid' for successful payment
                },
                {
                  headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                  },
                }
              );

              if (updateRes.data.success) {
                alert("Payment successful! Thank you for your purchase.");
                // Optional: Clear the cart on successful payment
                try {
                  await axios.delete(
                    "https://electromart-n-backend.onrender.com/api/cart/clear",
                    {
                      data: { userId: user._id },
                      headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                          "token"
                        )}`,
                      },
                    }
                  );
                } catch (clearCartError) {
                  console.error(
                    "Error clearing cart after successful payment:",
                    clearCartError
                  );
                }
                navigate("/thank-you", {
                  state: {
                    paymentStatus: "success",
                    orderId: razorpayResponse.razorpay_order_id,
                  },
                });
              } else {
                alert(
                  "Payment successful, but failed to update status on server. Please contact support."
                );
                navigate("/payment-failed", {
                  state: { error: "Server update failed" },
                });
              }
            } catch (backendUpdateError) {
              console.error(
                "Error updating payment status on backend:",
                backendUpdateError
              );
              alert(
                "Payment successful, but an error occurred on our end. Please contact support."
              );
              navigate("/payment-failed", {
                state: { error: backendUpdateError.message },
              });
            }
          },
          prefill: {
            name: user?.username || "",
            email: user?.email || "",
            contact: user?.phone || "",
          },
          notes: {
            address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,
            userId: user._id,
            internalPaymentId: response.data.paymentId, // Our internal payment ID
          },
          theme: {
            color: "#3399CC",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();

        // Handle payment modal close or failure
        rzp.on("payment.failed", async function (errorResponse) {
          console.error("Razorpay payment failed:", errorResponse.error);
          alert(
            `Payment failed: ${
              errorResponse.error.description || "Unknown error"
            }`
          );

          try {
            const updateRes = await axios.post(
              "https://electromart-n-backend.onrender.com/api/payment/update-status",
              {
                internalPaymentId: response.data.paymentId, // Our internal payment ID
                status: "Failed", // Explicitly 'Failed'
                razorpayPaymentId: errorResponse.error.field, // Sometimes payment_id is in field for failure
                razorpayOrderId: errorResponse.error.metadata.order_id, // Get order_id from metadata
              },
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
              }
            );
            if (updateRes.data.success) {
              console.log("Payment status updated to failed on backend.");
            } else {
              console.error(
                "Failed to update failed payment status on server."
              );
            }
          } catch (backendError) {
            console.error(
              "Error sending failed status to backend:",
              backendError
            );
          }
          navigate("/payment-failed", {
            state: { error: errorResponse.error },
          });
        });
      } else {
        alert("Failed to initiate online payment. Please try again.");
      }
    } catch (error) {
      console.error("Error in handleConfirmPayment:", error);
      alert("Payment processing failed. Please try again.");
    } finally {
      setLoading(false); // Enable button regardless of outcome
    }
  };

  // Redirect if grandTotal is not available (e.g., direct navigation)
  if (!grandTotal) {
    return (
      <p className="text-center text-lg font-semibold">
        Please go back to cart to proceed with payment.
      </p>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-semibold mb-4">
        How would you like to pay?
      </h2>

      {/* Display Total Bill */}
      <label htmlFor="bill" className="block text-sm font-medium text-gray-700">
        Total Bill
      </label>
      <input
        type="text"
        id="bill"
        name="bill"
        className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        value={`₹${grandTotal ? grandTotal.toFixed(2) : 0}`} // Display grandTotal
        readOnly
      />

      {/* Address Fields */}
      <div className="space-y-4 mb-6">
        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-gray-700"
          >
            Address
          </label>
          <input
            type="text"
            id="address"
            name="address"
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="1234 Main St"
            value={formData.address}
            onChange={handleInputChange}
          />
        </div>

        <div className="flex space-x-4">
          <div className="w-1/2">
            <label
              htmlFor="city"
              className="block text-sm font-medium text-gray-700"
            >
              City
            </label>
            <input
              type="text"
              id="city"
              name="city"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Your City"
              value={formData.city}
              onChange={handleInputChange}
            />
          </div>

          <div className="w-1/2">
            <label
              htmlFor="state"
              className="block text-sm font-medium text-gray-700"
            >
              State
            </label>
            <input
              type="text"
              id="state"
              name="state"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Your State"
              value={formData.state}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pincode"
            className="block text-sm font-medium text-gray-700"
          >
            Pin Code
          </label>
          <input
            type="text"
            id="pincode"
            name="pincode"
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="123456"
            value={formData.pincode}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {/* Removed Payment Options (Credit/Debit, UPI, COD) as requested */}
      <div className="space-y-4">
        <p className="text-gray-700 font-medium">
          Proceeding with online payment via Razorpay.
        </p>
      </div>

      {/* Confirm Payment Button */}
      <button
        className="mt-6 w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleConfirmPayment}
        disabled={loading} // Disable button when loading
      >
        {loading ? "Processing Payment..." : "Confirm Payment"}
      </button>
    </div>
  );
};

export default Payment;
