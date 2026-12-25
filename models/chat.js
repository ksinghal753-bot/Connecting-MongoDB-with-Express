//for all schemas to set up basic model
const mongoose = require("mongoose");

//Creating Chat Schema
const chatSchema = new mongoose.Schema({
    from: {
        type: String,
        required: true,
    },
    to: {
        type: String,
        required: true,
    },
    msg: {
        type: String,
        maxLength: 50,
    },
    created_at: {
        type: Date,
        required: true,
    },
});

//Creating model
const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;
