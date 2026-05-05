const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const User = require("../models/user.js");

module.exports.BecomeHost = async(req, res) => {
    await User.findByIdAndUpdate(req.user._id, { isHost: true });
    req.flash("success", "Welcome! You are now a host.");
    res.redirect("/host/dashboard");
};

module.exports.Dashboard = async(req, res) => {
    const myListings = await Listing.find({ owner: req.user._id });

    const pendingBookings = await Booking.find({ host: req.user._id, status: "pending" })
        .populate("listing")
        .populate("guest");

    const confirmedBookings = await Booking.find({ host: req.user._id, status: "confirmed" })
        .populate("listing")
        .populate("guest");

    const cancelledBookings = await Booking.find({ host: req.user._id, status: "cancelled" })
        .populate("listing")
        .populate("guest");

    // sum of all confirmed bookings
    const earnings = confirmedBookings.reduce((sum, booking) => sum + booking.totalRent, 0);

    res.render("host/dashboard.ejs", {
        myListings,
        pendingBookings,
        confirmedBookings,
        cancelledBookings,
        earnings
    });
};


module.exports.AcceptBooking = async(req, res) => {
    let { bookingId } = req.params;
    await Booking.findByIdAndUpdate(bookingId, { status: "confirmed" });
    req.flash("success", "Booking Accepted!");
    res.redirect("/host/dashboard");
};


module.exports.RejectBooking = async(req, res) => {
    let { bookingId } = req.params;
    await Booking.findByIdAndUpdate(bookingId, { status: "cancelled" });
    req.flash("success", "Booking Rejected!");
    res.redirect("/host/dashboard");
};