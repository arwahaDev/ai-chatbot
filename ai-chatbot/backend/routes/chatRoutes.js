
const express = require("express");
const router = express.Router();

const {
    sendMessage,
    getChatHistory,
    getConversationMessages,
    deleteConversation
} = require("../controllers/chatController");

// Send message
router.post("/chat", sendMessage);

// Get all conversations
router.get("/chat-history", getChatHistory);

// Get specific conversation messages
router.get("/chat-history/:conversationId", getConversationMessages);

// Delete conversation
router.delete("/chat-history/:conversationId", deleteConversation);

module.exports = router;
