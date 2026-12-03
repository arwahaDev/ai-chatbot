
const generateAIResponse = require("../services/aiService");
const pool = require("../config/database");

// Send message and stream AI response
const sendMessage = async (req, res) => {
    let client;

    try {
        const { message, conversationId } = req.body;

        // Validate message
        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message is required"
            });
        }

        client = await pool.connect();

        let currentConversationId = conversationId;

        // Create new conversation if needed
        if (!currentConversationId) {
            const result = await client.query(
                `INSERT INTO conversations (title)
                 VALUES ($1)
                 RETURNING id`,
                [message.substring(0, 50)]
            );

            currentConversationId = result.rows[0].id;

        } else {
            // Check existing conversation
            const existing = await client.query(
                "SELECT id FROM conversations WHERE id = $1",
                [currentConversationId]
            );

            if (existing.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Conversation not found"
                });
            }
        }

        // Save user message in database
        await client.query(
            `INSERT INTO messages (conversation_id, role, content)
             VALUES ($1, $2, $3)`,
            [currentConversationId, "user", message]
        );

        // Streaming response headers
        res.setHeader("Content-Type", "application/x-ndjson");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        // Send conversation ID to frontend
        res.write(JSON.stringify({
            type: "conversation",
            conversationId: currentConversationId
        }) + "\n");

        // Generate AI response and stream tokens
        const aiReply = await generateAIResponse(
            message,
            (token) => {
                if (!res.writableEnded) {
                    res.write(JSON.stringify({
                        type: "token",
                        token: token
                    }) + "\n");

                    if (typeof res.flush === "function") {
                        res.flush();
                    }
                }
            }
        );

        // Save complete AI response in database
        await client.query(
            `INSERT INTO messages (conversation_id, role, content)
             VALUES ($1, $2, $3)`,
            [currentConversationId, "assistant", aiReply]
        );

        // Send completion event
        if (!res.writableEnded) {
            res.write(JSON.stringify({
                type: "done"
            }) + "\n");

            res.end();
        }

    } catch (error) {
        console.error("Chat Error:", error);

        if (res.headersSent) {
            if (!res.writableEnded) {
                res.write(JSON.stringify({
                    type: "error",
                    message: "AI response failed"
                }) + "\n");

                res.end();
            }

        } else {
            res.status(500).json({
                success: false,
                message: "Chat request failed"
            });
        }

    } finally {
        if (client) {
            client.release();
        }
    }
};


// Get all chat conversations
const getChatHistory = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                id,
                title,
                created_at
             FROM conversations
             ORDER BY created_at DESC`
        );

        res.status(200).json({
            success: true,
            total: result.rows.length,
            conversations: result.rows
        });

    } catch (error) {
        console.error("Chat History Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch chat history"
        });
    }
};


// Get messages of a specific conversation
const getConversationMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        // Check whether conversation exists
        const conversation = await pool.query(
            "SELECT id, title FROM conversations WHERE id = $1",
            [conversationId]
        );

        if (conversation.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        // Get all messages
        const result = await pool.query(
            `SELECT
                id,
                role,
                content,
                created_at
             FROM messages
             WHERE conversation_id = $1
             ORDER BY created_at ASC, id ASC`,
            [conversationId]
        );

        res.status(200).json({
            success: true,
            conversation: conversation.rows[0],
            messages: result.rows
        });

    } catch (error) {
        console.error("Conversation Messages Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch conversation messages"
        });
    }
};


// Delete a conversation
const deleteConversation = async (req, res) => {
    try {
        const { conversationId } = req.params;

        const result = await pool.query(
            `DELETE FROM conversations
             WHERE id = $1
             RETURNING id`,
            [conversationId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Conversation deleted successfully"
        });

    } catch (error) {
        console.error("Delete Conversation Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete conversation"
        });
    }
};


// Export all controller functions
module.exports = {
    sendMessage,
    getChatHistory,
    getConversationMessages,
    deleteConversation
};
