import { GoogleGenAI, Chat, Content } from "@google/genai";
import { SYSTEM_PROMPT_BASE, MODE_PROMPTS } from '../constants';
import { TeachingMode, Role, Attachment } from '../types';

let chatInstance: Chat | null = null;
let currentMode: TeachingMode = TeachingMode.GENERAL;

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const initializeChat = (mode: TeachingMode = TeachingMode.GENERAL) => {
  const ai = getClient();
  currentMode = mode;
  
  const fullSystemInstruction = `${SYSTEM_PROMPT_BASE}\n\nCurrent Mode: ${mode}\n${MODE_PROMPTS[mode]}`;

  chatInstance = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: fullSystemInstruction,
      temperature: 0.7,
    },
    history: []
  });
};

export const sendMessageToGemini = async (text: string, attachments: Attachment[] = []): Promise<string> => {
  if (!chatInstance) {
    initializeChat();
  }

  try {
    if (!chatInstance) throw new Error("Chat not initialized");
    
    let messageParam: string | any[] = text;

    // If there are attachments, construct a multipart message
    if (attachments.length > 0) {
      const parts: any[] = [];
      
      // Add text part if it exists
      if (text.trim()) {
        parts.push({ text: text });
      }

      // Add attachment parts
      attachments.forEach(att => {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        });
      });

      messageParam = parts;
    }
    
    // sendMessage accepts 'message' which can be a string or an array of parts
    const result = await chatInstance.sendMessage({ message: messageParam });
    return result.text || "مواف ڪجو، مونکي جواب نه مليو.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const switchMode = (mode: TeachingMode) => {
  // When switching modes, we re-initialize to inject the new system prompt context strongly
  // Ideally, we might want to summarize history, but for a clean mode switch, a reset is safer for the persona.
  // However, to keep context, we can just send a steering message.
  // For this implementation, let's re-initialize to ensure the "Persona" shifts correctly.
  initializeChat(mode);
};