require("dotenv").config({ path: "../.env" });


const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const maptiler = require("@maptiler/client");

maptiler.config.apiKey = process.env.MAPTILER_KEY;

const MONGO_URL = "mongodb://127.0.0.1:27017/touristHub";

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("Connected to DB");

  await initDB();
}

main().catch(err => console.log(err));


async function initDB() {
  try {
    await Listing.deleteMany({});

    const updatedData = await Promise.all(
      initData.data.map(async (obj) => {
        const geoData = await maptiler.geocoding.forward(obj.location);

        return {
          ...obj,
          owner: "697a306dda5eed5b0ed17c96",
          geometry: {
            type: "Point",
            coordinates:
              geoData.features?.[0]?.geometry?.coordinates || [0, 0],
          },
        };
      })
    );

    await Listing.insertMany(updatedData);
    console.log("Database initialized");
  } catch (err) {
    console.log(err);
  }
}
