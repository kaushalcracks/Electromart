// server/controllers/payment-controller.js

const Payment = require("../models/payment-model"); // Adjust path as needed
const User = require("../models/user-models");     // Assuming you have a User model, adjust path as needed
const Product = require("../models/Product"); // NEW: Import your Product model, adjust path as needed
const Razorpay = require('razorpay');
const { sendEmail } = require('../utils/emailService'); // Import the email service

const RAZORPAY_ID_KEY = process.env.RAZORPAY_ID_KEY;
const RAZORPAY_SECRET_KEY = process.env.RAZORPAY_SECRET_KEY;
const EMAIL_USER = process.env.EMAIL_USER || '2022.vedant.dhoke@ves.ac.in'; // Add this to your .env

const razorpayInstance = new Razorpay({
  key_id: RAZORPAY_ID_KEY,
  key_secret: RAZORPAY_SECRET_KEY,
});

const createPayment = async (req, res) => {
  try {
    const { userId, grandTotal, address, city, state, pincode, paymentMethod, products } = req.body;

    // --- Backend validation ---
    if (
      !userId ||
      !grandTotal ||
      !address ||
      !city ||
      !state ||
      !pincode ||
      !paymentMethod ||
      !products || !Array.isArray(products) || products.length === 0 ||
      products.some(p => !p.productId || !p.quantity)
    ) {
      return res.status(400).json({ message: "All required fields (including valid products) are needed." });
    }
    // --- End backend validation ---

    const amountInPaise = Math.round(grandTotal * 100);

    const newPayment = new Payment({
      userId,
      products, // This array only contains { productId, quantity }
      grandTotal,
      address,
      city,
      state,
      postalCode: pincode,
      paymentMethod,
      status: "Pending", // Initial status before Razorpay interaction
    });

    const savedPayment = await newPayment.save();

    // --- Create Razorpay Order ---
    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: savedPayment._id.toString(),
      payment_capture: 1, // Auto capture payment
    };

    const order = await razorpayInstance.orders.create(options);

    savedPayment.razorpayOrderId = order.id;
    await savedPayment.save();

    res.status(200).json({
      success: true,
      order: order,
      key_id: RAZORPAY_ID_KEY,
      paymentId: savedPayment._id,
    });

  } catch (error) {
    console.error("Error creating Razorpay order or initial payment record:", error);
    res.status(500).json({
      message: "Failed to process payment at server. Please check server logs.",
      error: error.message
    });
  }
};


// --- New Endpoint: To update payment status from frontend after Razorpay modal ---
const updatePaymentStatus = async (req, res) => {
  try {
    const { internalPaymentId, razorpayPaymentId, razorpayOrderId, status } = req.body;

    // Validate inputs
    if (!internalPaymentId || !status) {
      return res.status(400).json({ success: false, message: "Missing required parameters for status update." });
    }

    console.log("Attempting to populate payment record for ID:", internalPaymentId);

    // Populate userId AND products.productId to get user and product details
    const paymentRecord = await Payment.findById(internalPaymentId)
      .populate('userId')
      .populate('products.productId'); // NEW: Populate product details

      console.log("Payment Record after population:", JSON.stringify(paymentRecord, null, 2)); // LOG THE ENTIRE POPULATED RECORD
    
    if (!paymentRecord) {
      console.error("Payment record not found for internal ID:", internalPaymentId);
      return res.status(404).json({ success: false, message: "Payment record not found." });
    }

    // --- Removed all server-side signature verification logic as requested ---

    // Update status based on frontend report
    paymentRecord.status = status;
    // Store Razorpay IDs if payment was successful (still good to store for reference)
    if (status === 'Paid') {
      paymentRecord.razorpayPaymentId = razorpayPaymentId;
      await paymentRecord.save(); // Save the status update

      // --- Start Email Sending Logic ---

      let userEmail = '';
      let userName = 'Customer'; // Default name
      if (paymentRecord.userId && paymentRecord.userId.email) {
        userEmail = paymentRecord.userId.email;
        userName = paymentRecord.userId.name || paymentRecord.userId.username || 'Customer'; // Get user's name if available
      } else {
        console.warn(`User email not found for payment ${paymentRecord._id}. Cannot send confirmation email to user.`);
        // Consider if you want to fail here or proceed without user email
      }

      // Get product details for email content from populated products.productId
      
      const productListHtml = paymentRecord.products.map(p => {
        // --- Keep your console.logs for now, they are helpful! ---
        // console.log("Current product in map (p):", JSON.stringify(p, null, 2));
        
        // Convert populated product object to a plain JavaScript object
        const populatedProduct = p.productId ? p.productId.toObject() : null; // <--- KEY CHANGE HERE
        
        // console.log("Populated product (as plain object):", JSON.stringify(populatedProduct, null, 2));

        const productName = populatedProduct ? populatedProduct.name : 'Unknown Product';
        
        // Access offerprice from the plain object
        const rawOfferPrice = populatedProduct ? populatedProduct.offerprice : ''; 
        
        // console.log("Raw offerprice from plain object:", rawOfferPrice); // Check this log

        let productPrice = 0;

        if (rawOfferPrice) { // Check if the raw string is not empty
            const cleanedPriceString = rawOfferPrice.replace(/[₹,]/g, '');
            productPrice = parseFloat(cleanedPriceString);
        }

        // console.log("Cleaned price string:", rawOfferPrice.replace(/[₹,]/g, ''));
        // console.log("Parsed productPrice (float):", productPrice); // Check this value

        const calculatedPrice = isNaN(productPrice) ? 0 : (productPrice * p.quantity);
        // console.log("Calculated Price:", calculatedPrice);
        // --- END OF LOGS FOR EACH PRODUCT ---

        return `<li>${productName} x ${p.quantity} - Price: ₹${calculatedPrice.toFixed(2)}</li>`;
      }).join('');
      


      // 1. Send confirmation email to the user
      if (userEmail) {
        await sendEmail(
          userEmail,
          'Your Order Confirmation - Payment Successful!',
          `<h2>Hello ${userName},</h2>
          <p>Thank you for your purchase from ElectroMart!</p>
          <p>Your payment of <strong>₹${paymentRecord.grandTotal.toFixed(2)}</strong> for Order ID <strong>${paymentRecord.razorpayOrderId}</strong> has been successfully processed.</p>
          <h3>Order Details:</h3>
          <ul>
            ${productListHtml}
          </ul>
          <p>Your order will be shipped to:</p>
          <p>
            ${paymentRecord.address}, ${paymentRecord.city}, ${paymentRecord.state} - ${paymentRecord.postalCode}
          </p>
          <p>If you have any questions, please contact us.</p>
          <p>Thanks,<br/>ElectroMart Team</p>
          `
        );
      }

      // 2. Send notification email to the website owner
      const ownerEmailContent = `
        <h3>New Successful Payment Notification</h3>
        <p>A new payment has been successfully made on your website.</p>
        <ul>
          <li><strong>Payment ID:</strong> ${paymentRecord._id}</li>
          <li><strong>Razorpay Order ID:</strong> ${razorpayOrderId}</li>
          <li><strong>Razorpay Payment ID:</strong> ${razorpayPaymentId}</li>
          <li><strong>Grand Total:</strong> ₹${paymentRecord.grandTotal.toFixed(2)}</li>
          <li><strong>User:</strong> ${userName} (${userEmail || 'Email Not Found'})</li>
          <li><strong>Payment Method:</strong> ${paymentRecord.paymentMethod}</li>
          <li><strong>Shipping Address:</strong> ${paymentRecord.address}, ${paymentRecord.city}, ${paymentRecord.state} - ${paymentRecord.postalCode}</li>
        </ul>
        <h3>Purchased Products:</h3>
        <ul>
          ${productListHtml}
        </ul>
        <p>Please log in to your admin panel for more details.</p>
      `;

      await sendEmail(
        EMAIL_USER, // Your designated owner email
        'New Payment Received on ElectroMart!',
        ownerEmailContent
      );

      // --- End Email Sending Logic ---

    } else {
      // If status is 'Failed' or 'Cancelled', just save it. No email needed here,
      // but you could add an email for failed payments if desired.
      await paymentRecord.save();
    }

    res.status(200).json({ success: true, message: "Payment status updated successfully and emails sent (if paid)." });

  } catch (error) {
    console.error("Error updating payment status or sending emails:", error);
    res.status(500).json({ success: false, message: "Failed to update payment status or send emails", error: error.message });
  }
};

module.exports = { createPayment, updatePaymentStatus };