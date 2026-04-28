const { coordinates } = require("@maptiler/client");
const mongoose = require("mongoose");
const Schema = mongoose.Schema; 

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    }, 
    description: String,
     image: {
          url: String,
          filename: String,

     },
    owner: {
        type:Schema.Types.ObjectId,
        ref: "User"
    },
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: [Number]
    },
    price: Number,
    location: String,
    country: String,
    reviews: [{
        type: Schema.Types.ObjectId,
        ref: "Review",
    }],
   isBooked:{
    type:Boolean,
    default:false
   }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
