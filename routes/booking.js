const express = require("express");
const router = express.Router({ mergeParams: true }); // mergeParams to access :id from listings
const bookingController = require("../controllers/booking.js");
const { isLoggedIn } = require("../middleware.js"); 

// Create booking for a listing
router.post("/", isLoggedIn, bookingController.Createbooking);

// Show all bookings of current user
router.get("/", isLoggedIn, bookingController.Showbookings);

// Cancel a booking
router.post("/:bookingId/cancel", isLoggedIn, bookingController.Cancelbooking);

module.exports = router;