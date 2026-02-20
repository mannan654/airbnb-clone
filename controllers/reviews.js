const Listing = require("../models/listing");
const Review = require("../models/review");

module.exports.Newreview = async(req,res) => {
    console.log(req.params.id);
    
   let listing = await Listing.findById(req.params.id)
   .populate({path: "reviews" , populate: {path: "author"}});

   let newReview = new Review(req.body.review);
   newReview.author = req.user._id;
    
    console.log(newReview);
    
   listing.reviews.push(newReview);
   await newReview.save();
   await listing.save(); 

   req.flash("success","New Review Added");
   console.log("new review saved");

   res.redirect(`/listings/${listing._id}`);
};

module.exports.deleteReview = async(req,res) =>{
    let {id ,reviewId} = req.params;
    await Review.findByIdAndDelete(reviewId);
    await Listing.findByIdAndUpdate(id ,{$pull: {reviews: reviewId}});
    req.flash("success","Deleted Review");
    res.redirect(`/listings/${id}`);
}