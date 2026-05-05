if (process.env.NODE_ENV != "production") {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose =require("mongoose");
const  path =require("path");
const methodOverride=require("method-override");
const ejsmate = require("ejs-mate");
const ExpressError= require("./utils/ExpressError.js");
const paymentRouter = require("./routes/payment.js");
const hostRouter = require("./routes/host.js");




const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const users = require("./routes/user.js");
const bookingRouter = require("./routes/booking.js");


//cookie and session
const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");

//authentication
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");



const dbUrl = process.env.ATLASDB_URL;
//const MONGO_URL="mongodb://127.0.0.1:27017/touristHub";
console.log(dbUrl);


main()
 .then(() => {
    console.log("connect to DB");
}).catch(err => {
    console.log(err);
}); 

async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine('ejs', ejsmate);
app.use(express.static(path.join(__dirname, "/public")));


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24*3600
});

store.on("error", (err) => {
    console.log("error in mongo session store",err);
    
})

const sessionOptions = {
    store, 
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 *1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httponly: true
    }
};




//cookies and session
app.use(session(sessionOptions)); 
app.use(flash()); 

//authentication
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user
     res.locals.currUser = req.user;
    res.locals.search = "";        
    res.locals.checkIn = "";       
    res.locals.checkOut = "";
    next();
})

app.use("/listings",listings);
app.use("/listings/:id/reviews",reviews);
app.use("/",users);

app.use("/listings/:id/bookings", bookingRouter);

//  for viewing all bookings
app.use("/bookings", bookingRouter);

app.use("/", paymentRouter);

app.use("/host", hostRouter);


app.use((req,res,next) => {
    next(new ExpressError(404, "Page Not Found"));
});

app.use((err,req,res,next) => {
    let {statusCode=500 , message="something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{message});
   // res.status(statusCode).send(message);
});


app.listen(8080,() => {
    console.log("server is listening");
    
});