
async function generateAIResponse(message, onToken) {
    try {
        const response = await fetch(
            "http://localhost:11434/api/generate",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                
body: JSON.stringify({
    model: "llama3.2",

    system: `You are a professional and helpful AI assistant.

Follow these rules:
1. Understand the user's complete question before answering.
2. Answer in simple and clear language.
3. Use proper Markdown formatting.
4. Use headings when needed.
5. Use bullet points for lists.
6. If the user asks for exactly 3 examples, provide all 3 complete examples.
7. Never leave an example or sentence incomplete.
8. Explain concepts step by step when needed.
9. Keep answers informative but avoid unnecessary details.`,

    prompt: message,
    stream: true,
    keep_alive: "10m",
    options: {
        temperature: 0.5,
        num_predict: 600
    }
})

            }
        );

        if (!response.ok) {
            throw new Error("Ollama API request failed");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let fullResponse = "";
        let buffer = "";

        const processLine = (line) => {
            if (!line.trim()) return;

            const data = JSON.parse(line);

            if (data.response) {
                fullResponse += data.response;

                if (onToken) {
                    onToken(data.response);
                }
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

        // Process remaining data
        buffer += decoder.decode();

        if (buffer.trim()) {
            processLine(buffer);
        }

        return fullResponse;

    } catch (error) {
        console.error("Ollama Error:", error);
        throw error;
    }
}

module.exports = generateAIResponse;
