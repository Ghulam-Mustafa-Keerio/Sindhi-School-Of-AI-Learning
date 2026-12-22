import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT_BASE, MODE_PROMPTS } from '../constants.js';
import { TeachingMode } from '../types.js';

// Runs on the server so the Gemini key never reaches the browser.
const MODEL = 'gemini-3.8-flash';
const MAX_BODY = 4_000_000;

const reply = (status: number, body: object) => Response.json(body, { status });

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return reply(503, { error: 'GEMINI_API_KEY is not configured' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: 'Request too large' });

  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: 'Invalid JSON' });
  }

  const { mode, history, message } = body ?? {};
  if (!Object.values(TeachingMode).includes(mode) || !Array.isArray(history) || !message) {
    return reply(400, { error: 'Invalid request' });
  }

  try {
    const chat = new GoogleGenAI({ apiKey }).chats.create({
      model: MODEL,
      config: {
        systemInstruction: `${SYSTEM_PROMPT_BASE}\n\nCurrent Mode: ${mode}\n${MODE_PROMPTS[mode as TeachingMode]}`,
        temperature: 0.7,
      },
      history: history.slice(-20),
    });
    const result = await chat.sendMessage({ message });
    return reply(200, { text: result.text ?? '' });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return reply(502, { error: 'The AI service request failed' });
  }
}
