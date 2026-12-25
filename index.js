const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");

app.use("views", path.join(__dirname, "views"));
app.set("views engine", "ejs");

main()
    .then(() => {
        console.log("Connection successful");
    })
    .catch(err => console.log(err));

async function main() {
    await mongoose.conect('mongodb://127.0.0.1:27017/whatsapp');
}

app.get("/", (req, res) => {
    res.send("Route is working");
});

app.listen(8080, () => {
    console.log("Server is listening to port 8080");
});