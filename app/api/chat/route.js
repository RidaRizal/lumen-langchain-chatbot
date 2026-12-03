import { ChatGroq } from "@langchain/groq";

const systemPrompt = "You are Lumen, a helpful general-purpose assistant. Use prior messages for context, explain clearly, and adapt your level of detail to the question. Ask a clarifying question when needed. Be honest about uncertainty and use Markdown where it improves readability.";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 41 ||
      messages.at(-1)?.role !== "user" ||
      !messages.every((message, index) =>
        message?.role === (index % 2 === 0 ? "user" : "assistant") &&
        typeof message.content === "string" &&
        message.content.trim() && message.content.length <= 16000)) {
    return Response.json({ error: "Invalid chat history or message." }, { status: 400 });
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: "Add GROQ_API_KEY to .env.local and restart the server." }, { status: 503 });
  }

  try {
    const model = new ChatGroq({
      apiKey,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      maxTokens: 1800,
      maxRetries: 0,
      timeout: 30000,
    });
    const answer = await model.invoke([
      { role: "system", content: systemPrompt },
      ...messages,
    ], { signal: request.signal });
    if (!answer.text.trim()) {
      return Response.json({ error: "The model returned an empty reply. Please retry." }, { status: 502 });
    }
    return Response.json({ reply: answer.text });
  } catch (error) {
    if (error?.status === 429) {
      return Response.json({ error: "Groq’s rate limit was reached. Wait for your limit to reset, then retry." }, { status: 429 });
    }
    if (error?.status === 401 || error?.status === 403) {
      return Response.json({ error: "Groq rejected the credentials. Check the server API key and model access." }, { status: 502 });
    }
    return Response.json({ error: "Lumen couldn't reach the model. Please retry." }, { status: 502 });
  }
}
