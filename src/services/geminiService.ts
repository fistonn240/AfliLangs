import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function sendMessage(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[] = []) {
  const model = "gemini-3.1-pro-preview"; // Use pro for complex linguistic tasks
  
  const chat = ai.chats.create({
    model: model,
    config: {
      systemInstruction: SYSTEM_PROMPT,
    },
    history: history,
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}

export async function* sendMessageStream(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[] = []) {
  const model = "gemini-3.1-pro-preview";
  
  const chat = ai.chats.create({
    model: model,
    config: {
      systemInstruction: SYSTEM_PROMPT,
    },
    history: history,
  });

  const response = await chat.sendMessageStream({ message });
  for await (const chunk of response) {
    yield chunk.text;
  }
}
