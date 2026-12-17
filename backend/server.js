import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();

const corsOptions = {
  origin: ["http://localhost:5174","https://ai-bot-groq-adil-f4kzldctx-adhilahmmedvv-9826s-projects.vercel.app/"],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

app.get("/", (req, res) => {
  res.send("AI Engineering Backend Running");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        message: "Messages are required",
      });
    }

    // Keep only valid user and assistant messages
    const conversationHistory = messages
      .filter(
        (item) =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string" &&
          item.content.trim()
      )
      .slice(-10);

    const systemPrompt = `
      You are a simple, professional AI assistant.

      Follow these rules:
      1. Answer only what the user asks.
      2. Keep answers short and easy to understand.
      3. Do not invent facts.
      4. For coding questions, provide accurate code.
    `;

    const response = await openai.chat.completions.create({
      model: "openai/gpt-oss-20b",
      temperature: 0.3,
      max_tokens: 500,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...conversationHistory,
      ],
    });

    const reply = response.choices[0].message.content;

    return res.json({ reply });
  } catch (error) {
    console.error("AI Error:", error);

    return res.status(500).json({
      message: "AI request failed",
    });
  }
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
