const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync= require("../utils/wrapAsync.js");
const routes = require("./review.js");
const {isLoggedIn, isOwner , validateListing ,addImageToBody} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require("../cloudconfig.js");
const upload = multer({ storage });

//NEW ROUTE

router.route("/new")
.get( isLoggedIn, listingController.Newlisting);


router.route("/:id")
.delete(isLoggedIn,isOwner, wrapAsync(listingController.Deletelisting) )
.put(isLoggedIn,isOwner,upload.single("listing[image]"),addImageToBody,validateListing, wrapAsync(listingController.Updatelisting) )
.get(validateListing, wrapAsync(listingController.Showlisting) );


//edit route
router.route("/:id/edit")
.get(isLoggedIn,isOwner, wrapAsync(listingController.Editlisting));


//create route
router.route("/")
.post(isLoggedIn,upload.single('listing[image]'),addImageToBody,validateListing, wrapAsync(listingController.Createlisting) )
.get( wrapAsync(listingController.Alllistings) )




module.exports = router;