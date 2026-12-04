# 🤖 AI Chatbot

A full-stack AI Chatbot built with **React.js, Node.js, Express.js, PostgreSQL, and Ollama**. This project provides an interactive chat experience with locally running AI, real-time response streaming, and conversation history.

## ✨ Features

- 💬 Interactive AI Chat Interface
- 🤖 Local AI Integration using Ollama (Llama 3.2)
- ⚡ Real-time Streaming AI Responses
- 📝 Markdown Response Rendering
- 💾 PostgreSQL Database Integration
- 📚 Conversation History
- 🔄 Continue Previous Conversations
- 🗑️ Delete Conversations
- 🔃 Restore Current Conversation after Page Refresh
- 🎨 Clean and Responsive User Interface

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| CSS | Styling |
| Node.js | Backend Runtime |
| Express.js | Backend Framework |
| PostgreSQL | Database |
| Ollama | Local AI Model |
| Llama 3.2 | AI Model |
| React Markdown | Markdown Rendering |
| Git & GitHub | Version Control |

## 📁 Project Structure

```text
ai/
│
├── ai-chatbot/
│   └── backend/
│       ├── config/
│       │   └── database.js
│       ├── controllers/
│       │   └── chatController.js
│       ├── routes/
│       │   └── chatRoutes.js
│       ├── services/
│       │   └── aiService.js
│       └── server.js
│
├── frontend/
│   └── src/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── package.json
└── package-lock.json
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/ai-chatbot.git
```

### 2. Open Project Folder

```bash
cd ai-chatbot
```

### 3. Install Backend Dependencies

From the project root:

```bash
npm install
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 5. Setup PostgreSQL

- Install PostgreSQL.
- Create a database named `ai_chatbot_db`.
- Configure your database connection in the backend `.env` file.
- Create the required database tables.

### 6. Setup Ollama

Install Ollama and download the Llama 3.2 model:

```bash
ollama run llama3.2
```

Ollama runs locally and provides AI responses without requiring a paid AI API key.

## 🚀 Run the Project

### Start Backend

Open a terminal in the project root:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### Start Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the frontend URL shown in your terminal, usually:

```text
http://localhost:5173
```

Make sure PostgreSQL and Ollama are running before testing the chatbot.

## 🗄️ Database

This project uses PostgreSQL with the following main tables:

- **users** – Stores user records.
- **conversations** – Stores chat conversations.
- **messages** – Stores user and AI messages.

## 🧠 AI Integration

The chatbot uses Ollama with the Llama 3.2 model.

AI responses are generated locally and streamed to the frontend, allowing users to see responses gradually instead of waiting for the complete answer.

## 🔐 Environment Variables

Create a `.env` file inside:

```text
ai-chatbot/backend/
```

Configure your PostgreSQL connection variables according to `config/database.js`.

**Important:** Never upload your `.env` file, database passwords, or private credentials to GitHub.


## 🎯 Project Purpose

This project was developed as a practical full-stack development project to learn and implement:

- React frontend development
- Node.js and Express backend development
- PostgreSQL database connectivity
- Local AI model integration
- Real-time streaming responses
- REST API development
- Full-stack application structure

## 👩‍💻 Author

Arwaha

GitHub: [arwahaDev](https://github.com/arwahaDev)

---

⭐ If you like this project, consider giving it a star!
