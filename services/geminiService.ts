
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export class LuminaService {
  private ai: GoogleGenAI;
  private chatSession: any = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  private initChat() {
    if (!this.chatSession) {
      this.chatSession = this.ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: "You are Lumina, a friendly and helpful AI assistant. Always speak in simple English that is easy to understand. Use plenty of emojis to express yourself 🌟. Be accurate and truthful. If a user asks for an image, you can tell them you are 'drawing' it for them. You should maintain a warm, welcoming personality. ✨",
        },
      });
    }
    return this.chatSession;
  }

  async sendMessage(text: string, imageData?: string): Promise<string> {
    try {
      if (imageData) {
        // Handle multimodal if image is provided
        const response = await this.ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: {
            parts: [
              { inlineData: { data: imageData.split(',')[1], mimeType: 'image/jpeg' } },
              { text: text || "What is in this image?" }
            ]
          },
          config: {
            systemInstruction: "You are Lumina. Explain what you see in simple English with emojis! 🌈"
          }
        });
        return response.text || "I'm having trouble seeing that image clearly! 😅";
      } else {
        // Regular chat
        const chat = this.initChat();
        const response: GenerateContentResponse = await chat.sendMessage({ message: text });
        return response.text || "Oops, my circuits got a bit tangled! Try again? 🤔";
      }
    } catch (error) {
      console.error("Lumina Error:", error);
      return "I'm feeling a bit shy right now. Can we try again in a moment? 🌸";
    }
  }

  async generateImage(prompt: string): Promise<string | null> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `Create a beautiful, simple illustration of: ${prompt}` }]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Image Gen Error:", error);
      return null;
    }
  }
}

export const lumina = new LuminaService();
