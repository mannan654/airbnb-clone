const express = require("express");
const router = express.Router();
const hostController = require("../controllers/host.js");
const { isLoggedIn, isHost } = require("../middleware.js");

// Become a host
router.get("/become", isLoggedIn, hostController.BecomeHost);

// Host dashboard
router.get("/dashboard", isLoggedIn, isHost, hostController.Dashboard);

// Accept booking
router.post("/bookings/:bookingId/accept", isLoggedIn, isHost, hostController.AcceptBooking);

// Reject booking
router.post("/bookings/:bookingId/reject", isLoggedIn, isHost, hostController.RejectBooking);

module.exports = router;