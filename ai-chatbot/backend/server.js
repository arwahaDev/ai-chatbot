
const express = require("express");
const cors = require("cors");
const path = require("path");

// Load .env from the backend folder
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const chatRoutes = require("./routes/chatRoutes");
const pool = require("./config/database");
const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("AI Chatbot Backend is Running!");
});

// Chat routes
app.use("/api", chatRoutes);

console.log("Chat routes loaded successfully");

// Test API
app.post("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "API route is working!"
    });
});

// Server port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
