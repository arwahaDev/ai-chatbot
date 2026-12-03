
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);

    const [conversationId, setConversationId] = useState(() => {
        return localStorage.getItem("currentConversationId") || null;
    });

    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);

    // Load all chat history
    const loadChatHistory = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/chat-history"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error("Failed to load chat history");
            }

            if (data.success) {
                setChatHistory(data.conversations);
            }

        } catch (error) {
            console.error("History Error:", error);
        }
    };

    // Load current conversation after page refresh
    useEffect(() => {
        const loadInitialData = async () => {
            await loadChatHistory();

            const savedConversationId = localStorage.getItem(
                "currentConversationId"
            );

            if (!savedConversationId) return;

            try {
                const response = await fetch(
                    `http://localhost:5000/api/chat-history/${savedConversationId}`
                );

                if (!response.ok) {
                    localStorage.removeItem("currentConversationId");
                    setConversationId(null);
                    setMessages([]);
                    return;
                }

                const data = await response.json();

                if (data.success) {
                    setConversationId(savedConversationId);
                    setMessages(data.messages);
                }

            } catch (error) {
                console.error(
                    "Current Conversation Error:",
                    error
                );
            }
        };

        loadInitialData();
    }, []);

    // Auto scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    // Send message
    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || loading) return;

        const userMessage = message;

        setMessages((prev) => [
            ...prev,
            { role: "user", content: userMessage },
            { role: "assistant", content: "" }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        message: userMessage,
                        conversationId
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Chat request failed");
            }

            if (!response.body) {
                throw new Error("Streaming response is not available");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            let buffer = "";

            const processLine = (line) => {
                if (!line.trim()) return;

                const data = JSON.parse(line);

                if (data.type === "conversation") {
                    setConversationId(data.conversationId);

                    localStorage.setItem(
                        "currentConversationId",
                        data.conversationId
                    );
                }

                if (data.type === "token") {
                    setMessages((prev) => {
                        const updated = [...prev];
                        const lastIndex = updated.length - 1;

                        updated[lastIndex] = {
                            ...updated[lastIndex],
                            content:
                                updated[lastIndex].content + data.token
                        };

                        return updated;
                    });
                }

                if (data.type === "error") {
                    throw new Error(data.message);
                }

                if (data.type === "done") {
                    loadChatHistory();
                }
            };

            while (true) {
                const { value, done } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, {
                    stream: true
                });

                const lines = buffer.split("\n");
                buffer = lines.pop();

                for (const line of lines) {
                    processLine(line);
                }
            }

            buffer += decoder.decode();

            if (buffer.trim()) {
                processLine(buffer);
            }

        } catch (error) {
            console.error("Chat Error:", error);

            setMessages((prev) => {
                const updated = [...prev];

                if (updated.length > 0) {
                    updated[updated.length - 1] = {
                        role: "assistant",
                        content: "Sorry! Something went wrong. Please try again."
                    };
                }

                return updated;
            });

        } finally {
            setLoading(false);
        }
    };

    // Open previous conversation
    const openConversation = async (id) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/chat-history/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load chat"
                );
            }

            setConversationId(id);
            setMessages(data.messages);

            localStorage.setItem(
                "currentConversationId",
                id
            );

        } catch (error) {
            console.error("Open Chat Error:", error);
        }
    };

    // Start new chat
    const newChat = () => {
        setConversationId(null);
        setMessages([]);
        setMessage("");

        localStorage.removeItem("currentConversationId");
    };

    // Delete conversation
    const deleteChat = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this conversation?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/chat-history/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Delete failed"
                );
            }

            setChatHistory((prev) =>
                prev.filter(
                    (chat) => String(chat.id) !== String(id)
                )
            );

            // Clear current chat if it was deleted
            if (String(conversationId) === String(id)) {
                setConversationId(null);
                setMessages([]);

                localStorage.removeItem(
                    "currentConversationId"
                );
            }

            alert("Conversation deleted successfully!");

        } catch (error) {
            console.error("Delete Error:", error);
            alert("Unable to delete conversation.");
        }
    };

    return (
        <div className="app-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <h2>AI Chatbot</h2>

                <button onClick={newChat}>
                    + New Chat
                </button>

                <h3>Chat History</h3>

                {chatHistory.length === 0 ? (
                    <p className="empty-history">
                        No conversations yet
                    </p>
                ) : (
                    chatHistory.map((chat) => (
                        <div
                            className="history-row"
                            key={chat.id}
                        >

                            <button
                                className={`history-item ${
                                    String(conversationId) === String(chat.id)
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => openConversation(chat.id)}
                            >
                                {chat.title}
                            </button>

                            <button
                                className="delete-chat-btn"
                                onClick={() => deleteChat(chat.id)}
                                title="Delete conversation"
                            >
                                ×
                            </button>

                        </div>
                    ))
                )}

            </aside>

            {/* Main Chat Window */}
            <main className="chat-container">

                <h1>AI Assistant</h1>

                <div className="chat-messages">

                    {messages.map((item, index) => (
                        <div
                            key={item.id || index}
                            className={`message ${item.role}`}
                        >
                            <strong>
                                {item.role === "user" ? "You" : "AI"}
                            </strong>

                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                            >
                                {item.content}
                            </ReactMarkdown>
                        </div>
                    ))}

                    {loading && (
                        <p>AI is thinking...</p>
                    )}

                    <div ref={messagesEndRef}></div>

                </div>

                {/* Message Input */}
                <form onSubmit={sendMessage}>

                    <input
                        type="text"
                        placeholder="Ask me anything..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        Send
                    </button>

                </form>

            </main>

        </div>
    );
}

export default App;
