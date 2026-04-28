const Razorpay = require("razorpay");
const crypto = require("crypto");
const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Step 1 — Create Razorpay order (called before payment)
module.exports.CreateOrder = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    const { checkIn, checkOut } = req.body.booking;
    const nights = (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);
    const totalRent = nights * listing.price;

    const options = {
        amount: totalRent * 100,
        currency: "INR",
        receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        listing: listing.title,
        checkIn,
        checkOut,
        totalRent
    });
};

// Step 2 — Verify payment & save booking
module.exports.VerifyPayment = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        checkIn,
        checkOut,
        totalRent,
        listingId
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

    if (expectedSignature !== razorpay_signature) {
        req.flash("error", "Payment verification failed!");
        return res.redirect(`/listings/${listingId}`);
    }

    // Payment verified — save booking
    const listing = await Listing.findById(listingId);
    const newBooking = new Booking({
        listing: listingId,
        guest: req.user._id,
        host: listing.owner,
        checkIn,
        checkOut,
        totalRent,
        status: "confirmed",
        paymentId: razorpay_payment_id
    });

    await newBooking.save();
    req.flash("success", "Booking & Payment Successful!");
    res.redirect("/bookings");
};