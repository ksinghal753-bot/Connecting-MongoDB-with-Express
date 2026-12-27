const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js");
const methodOverride = require("method-override");
const ExpressError = require("./ExpressError");

main()
    .then(() => {
        console.log("Connection successful");
    })
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/fakewhatsapp');
}

app.use("views", path.join(__dirname, "views"));
app.set("views engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));

//Index Route
app.get("/chats", async (req, res) => {
    try{
    
    let chats = await Chat.find();
    
    //console.log(chats);
    //res.send("working");
    
    res.render("index.ejs", { chats });
    
    } catch(err) {
        next(err);
    }
});

//New Route
app.get("/chats/new", (req, res) => {
    res.render("new.ejs");
});

//Create Route 
app.post("/chats", async (req, res) => {
    
    try{
        
    let {from, to, msg} = req.body;
        
    let newChat = new Chat({
        from: from,
        to: to,
        msg: msg,
        created_at: new Date(),
    });
        
    //console.log(newChat);
    
    //saving new added chat
    
    await newChat.save();
    
    //.then((res) => {
        //console.log("Chat was saved");
    //})
    //.catch(err => {
    //  console.log(err);
    //});
        
    res.redirect("/chats");
    
    } catch(err) {
        next(err);
    }
});


//Better error handling than try and catch
function asyncwrap(fn) {
    return function(req, res, next) {
        fn(req, res, next).catch(err => next(err));
    };
}

//Handling Errors
//NEW- SHOW Route
app.get("/chats/:id", async (req, res, next) => {
    try {
    let { id } = req.params;
    let chat = await Chat.findById(id);
    
    if (!chat) {
        return next(new ExpressError(400, "Chat not found or deleted"));
    }
    res.render("edit.ejs", { chat });
    } catch(err) {
        next(err);
    }
});

//Edit Route
app.get("/chats/:id/edit", async (req, res) => {
    
    try {
    
    //getting id
    let { id } = req.params;

    //searching chat in database through id
    let chat = await Chat.findById(id);   //findById is a asynchronous function

    res.render("edit.ejs", { chat });   //edit form rendering
    
    } catch(err) {
        next(err);
    }
});

//Update Route
app.put("/chats/:id", async (req, res) => {
    
    try {
    
    //extracting id
    let { id } = req.params;
    
    //extracting message
    let { msg: newMsg } = req.body;
    
    //console.log(newMsg);

    //Finding id
    let updatedChat = await Chat.findByIdAndUpdate(
        id, 
        { msg: newMsg }, 
        { runValidators: true, new: true }
    );

    console.log(updatedChat);

    //redirecting to chats page
    res.redirect("/chats");
    
    } catch(err) {
        next(err);
    } 
});

//Destroy Route
app.delete("/chats/:id", async (req, res) => {
    
    try {
    
    //extracting id
    let { id } = req.params;

    let deletedChat = await Chat.findByIdAndDelete(id);
    console.log(deletedChat);

    res.redirect("/chats");
    
    } catch(err) {
          next(err);
    }
});

//Home Route
app.get("/", (req, res) => {
    res.send("Route is working");
});

const handleReferenceErr = (err) => {
    console.log("This was a Reference Error");
    return err;
}

//Mongoose Error
app.use((err, req, res, next) => {
    console.log(err.name);
    if(err.name === "RefernceError") {
        err = handleReferenceErr(err);
    }
    next(err);
});

//Defining middleware -> Error handling middleware
app.use((err, req, res, next) => {
    let { status = 500, message = "Some error occured" } = err;
    res.status(status).send(message);
});

app.listen(8080, () => {
    console.log("Server is listening to port 8080");
});