const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.js");
const { isLoggedIn } = require("../middleware.js");

router.post("/listings/:id/bookings/create-order", isLoggedIn, paymentController.CreateOrder);
router.post("/payment/verify", isLoggedIn, paymentController.VerifyPayment);

module.exports = router;