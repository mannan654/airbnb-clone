const Listing = require("./models/listing.js");
const ExpressError= require("./utils/ExpressError.js");
const {listingSchema ,reviewSchema}= require("./schema.js");
const Review = require("./models/review.js");
const Booking = require("./models/booking.js");


module.exports.isLoggedIn = (req,res,next) => {
     if(!req.isAuthenticated()){
      req.session.redirectUrl = req.originalUrl;
        req.flash("error" , "Login To Process!");
       return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req,res,next) => {
   if(req.session.redirectUrl){
      res.locals.redirectUrl= req.session.redirectUrl;
   }
   next();
};  

module.exports.isOwner = async (req,res,next) => {
    let {id} = req.params;
     let listing = await Listing.findById(id);
     if (!listing.owner._id.equals(res.locals.currUser._id )) {
        req.flash("error", "You don't have permission to edit");
         return res.redirect(`/listings/${id}`);
     }
     next();
}; 

module.exports.validateListing = (req,res,next) => {
    let {error} =listingSchema.validate(req.body);
           if(error){
               let errMsg = error.details.map((el) => el.message).join(",");
               throw new ExpressError(400, errMsg);
           } else {
               next();
           }
};

module.exports.validateReview= (req,res,next) => {
    let {error} =reviewSchema.validate(req.body);
    if(error){
        let errmsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errmsg);
    }else{
        next();
    }
};

module.exports.isReviewOwner = async (req, res, next) => {

  let { reviewId } = req.params;
  let {id} = req.params;

  const review = await Review.findById(reviewId);

  if (!review.author.equals(req.user._id)) {
    req.flash("error", "You don't have permission to do that");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

module.exports.addImageToBody = (req, res, next) => {
    if (req.file) {
        req.body.listing.image = req.file.path; 
        
    }
    next();
};
 module.exports.global=((req, res, next) => {
    res.locals.currUser = req.user;
    next();
});


module.exports.checkDateConflict = async (req, res, next) => {
    const { id } = req.params; // listing id
    const { checkIn, checkOut } = req.body.booking;

    const conflict = await Booking.findOne({
        listing: id,
        status: { $ne: "cancelled" },
        $or: [
            { checkIn: { $lt: new Date(checkOut), $gte: new Date(checkIn) } },
            { checkOut: { $gt: new Date(checkIn), $lte: new Date(checkOut) } }
        ]
    });

    if (conflict) {
         req.flash("booking already exists");
         return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.isBookingOwner = async (req, res, next) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    if (!booking.guest.equals(req.user._id)) {
        req.flash("error", "You don't have permission to do that!");
        return res.redirect("/bookings");
    }
    next();
};

module.exports.isHost = (req, res, next) => {
    if (!req.user.isHost) {
        req.flash("error", "You need to be a host to access this!");
        return res.redirect("/host/become");
    }
    next();
};
