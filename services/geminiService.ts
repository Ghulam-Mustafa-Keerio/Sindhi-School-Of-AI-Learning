import { TeachingMode, Attachment } from '../types';

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };
type Turn = { role: 'user' | 'model'; parts: Part[] };

let history: Turn[] = [];
let currentMode: TeachingMode = TeachingMode.GENERAL;

export const initializeChat = (mode: TeachingMode = TeachingMode.GENERAL) => {
  currentMode = mode;
  history = [];
};

export const sendMessageToGemini = async (text: string, attachments: Attachment[] = []): Promise<string> => {
  const parts: Part[] = [
    ...(text.trim() ? [{ text }] : []),
    ...attachments.map(a => ({ inlineData: { mimeType: a.mimeType, data: a.data } })),
  ];
  const sentHistory = history;

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode: currentMode, history: sentHistory, message: parts }),
  });
  if (!response.ok) throw new Error(`Chat request failed (${response.status})`);

  const answer: string = (await response.json()).text || "مواف ڪجو، مونکي جواب نه مليو.";

  // Skip if the chat was reset while waiting. Attachments are not resent on later turns.
  if (history === sentHistory) {
    const note = attachments.map(a => `[attachment: ${a.name}]`).join(' ');
    history = [
      ...sentHistory,
      { role: 'user', parts: [{ text: `${text} ${note}`.trim() }] },
      { role: 'model', parts: [{ text: answer }] },
    ];
  }
  return answer;
};

export const switchMode = (mode: TeachingMode) => initializeChat(mode);
