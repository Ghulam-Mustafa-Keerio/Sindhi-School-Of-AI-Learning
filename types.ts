export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  isError?: boolean;
  feedback?: 'up' | 'down';
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // base64 encoded string
}

export enum TeachingMode {
  GENERAL = 'General Learning',
  LIVE = 'Live Teaching',
  CODE = 'Code Workshop',
  QUIZ = 'Quiz Mode',
  PROJECT = 'Project Builder',
  SUMMARY = 'Book Summarizer',
  TRANSLATION = 'Translation Mode'
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  mode: TeachingMode;
}