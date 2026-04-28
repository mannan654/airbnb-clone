const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");

module.exports.Createbooking = async (req, res) => {
    let { id } = req.params; // listing id
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    const newBooking = new Booking(req.body.booking);
    newBooking.listing = listing._id;
    newBooking.guest = req.user._id;
    newBooking.host = listing.owner;

    await newBooking.save();
    req.flash("success", "Booking confirmed!");
    res.redirect(`/listings/${id}`);
};

module.exports.Showbookings = async (req, res) => {
    const bookings = await Booking.find({ guest: req.user._id })
        .populate("listing")
        .populate("host");
    res.render("bookings/index.ejs", { bookings });
};

module.exports.Cancelbooking = async (req, res) => {
    let { bookingId } = req.params;
    await Booking.findByIdAndUpdate(bookingId, { status: "cancelled" });
    req.flash("success", "Booking cancelled");
    res.redirect("/bookings");
};