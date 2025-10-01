// server/router/payment-router.js

const express = require("express");
const router = express.Router();
const { createPayment, updatePaymentStatus } = require("../controllers/payment-controller");
const authMiddleware = require("../middleswares/auth-middleware"); // Assuming you have this middleware

// Route to create a payment record and Razorpay order
router.post("/payment", authMiddleware, createPayment); // Added authMiddleware for protection

// Route to update payment status after Razorpay checkout interaction
router.post("/payment/update-status", authMiddleware, updatePaymentStatus); // Added authMiddleware

module.exports = router;