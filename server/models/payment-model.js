// server/models/payment-model.js

const mongoose = require("mongoose");

// Define the schema
const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    products: [ // This array is now required and comes from frontend
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Dashboardcard", // Ensure Dashboardcard model exists and is correct
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1 // Ensure quantity is at least 1
        },
      },
    ],
    grandTotal: {
      type: Number,
      required: true,
    },
    paymentMethod: { // Uncommented and made required
      type: String,
      enum: ["Credit/Debit Card", "UPI", "Cash on Delivery"], // Keep the enum for consistency
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    postalCode: { // Adjust to match frontend name `pincode` or vice-versa
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "Pending", // Set default for initial creation
      enum: ["Pending", "Paid", "Failed", "Refunded", "Placed"], // Add more statuses for clarity
    },
    // --- NEW RAZORPAY FIELDS ---
    razorpayOrderId: {
        type: String,
        required: false // Not required initially, only when order is created
    },
    razorpayPaymentId: {
        type: String,
        required: false // Populated after successful payment
    },
    razorpaySignature: {
        type: String,
        required: false // Populated after successful payment from webhook/frontend
    }
    // --- END NEW RAZORPAY FIELDS ---
  },
  { timestamps: true }
);

// Create the model
const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;