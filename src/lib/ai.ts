import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";

const groqApiKey = process.env.GROQ_API_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

let groq: Groq | null = null;
if (groqApiKey) {
  groq = new Groq({ apiKey: groqApiKey });
}

let genAI: GoogleGenerativeAI | null = null;
if (geminiApiKey) {
  genAI = new GoogleGenerativeAI(geminiApiKey);
}

export async function callLLM(
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; provider: "groq" | "gemini" }> {
  if (groq) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 4096,
        response_format: { type: "json_object" },
      });
      const text = completion.choices[0]?.message?.content || "";
      return { text, provider: "groq" };
    } catch (err) {
      console.warn("Groq failed, falling back to Gemini:", err);
    }
  }

  if (genAI) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent([
      { text: systemPrompt + "\n\n" + userPrompt },
    ]);
    const text = result.response.text();
    return { text, provider: "gemini" };
  }

  throw new Error("No LLM provider available. Set GROQ_API_KEY or GEMINI_API_KEY.");
}
