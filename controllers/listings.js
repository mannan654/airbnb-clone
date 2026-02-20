const Listing = require("../models/listing.js");
const maptiler = require("@maptiler/client");
maptiler.config.apiKey = process.env.MAPTILER_KEY;




module.exports.Deletelisting = async(req,res) => {
     let {id} = req.params;
    let deletedlist= await Listing.findByIdAndDelete(id);
    console.log(deletedlist);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};

module.exports.Updatelisting = async(req,res) => {

     let {id} = req.params;
     let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing})
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
     req.flash("success","Listing Updated!");
     res.redirect(`/listings/${id}`);
};

module.exports.Showlisting = async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({
      path: "reviews",
      populate: {
        path: "author"
      }
    })
    .populate("owner");
    //.populate("reviews").populate("owner");
    if(!listing) {
        req.flash("error","Listing not found");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.Editlisting = async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error","Listing not found");
        return res.redirect("/listings");
    } 

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/w_250");
    console.log(originalImageUrl);
   
    req.flash("success","Listing Edited");
    res.render("listings/edit.ejs",{listing,originalImageUrl})
};

module.exports.Newlisting = (req,res) => {
   
    res.render("listings/new.ejs");
};

module.exports.Createlisting = async(req,res,next) => {

        const geoData = await maptiler.geocoding.forward(req.body.listing.location);
        const coordinates = geoData.features[0].geometry.coordinates;
        console.log(coordinates);
        

        let url = req.file.path;
        let filename = req.file.filename;
        console.log(url,"...",filename);
        
       const newListing = new Listing(req.body.listing); 
       newListing.geometry = {
        type: "Point",
        coordinates: coordinates
       };
       newListing.owner = req.user._id; 
       newListing.image = {url,filename}   
       await newListing.save();
        req.flash("success", "new listing created!")
        res.redirect("/listings"); 
};

module.exports.Alllistings = async(req,res) => {
     const allListings = await Listing.find({});
     res.render("listings/index.ejs",{allListings});
};

