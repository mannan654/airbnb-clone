const express = require("express");
const routes = express.Router({mergeParams:true});
const Review = require("../models/review.js");
const wrapAsync= require("../utils/wrapAsync.js");
const ExpressError= require("../utils/ExpressError.js");
const { validateReview, isLoggedIn, isReviewOwner } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");



routes.route("/").post(isLoggedIn, validateReview , wrapAsync(reviewController.Newreview));

//delete reviews

routes.route("/:reviewId")
   .delete(isReviewOwner, reviewController.deleteReview);

module.exports = routes;