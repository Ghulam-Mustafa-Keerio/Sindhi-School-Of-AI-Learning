import React, { useState, useEffect, useRef } from 'react';
import { Message, Role, TeachingMode, Attachment } from './types';
import { initializeChat, sendMessageToGemini, switchMode } from './services/geminiService';
import { INITIAL_GREETING } from './constants';
import Sidebar from './components/Sidebar';
import MessageBubble from './components/MessageBubble';

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState<TeachingMode>(TeachingMode.GENERAL);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Attachments and Recording State
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat on mount
    initializeChat(currentMode);
    
    // Add initial greeting
    setMessages([
      {
        id: 'init-1',
        role: Role.MODEL,
        text: INITIAL_GREETING,
        timestamp: new Date()
      }
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleModeChange = (mode: TeachingMode) => {
    setCurrentMode(mode);
    setIsSidebarOpen(false);
    switchMode(mode);
    
    // Start Fresh: Clear previous messages
    setMessages([]); 

    // Instead of a static local message, we trigger the AI to greet us in the new persona
    // We send a hidden system prompt to the AI to activate the new mode
    setIsLoading(true);
    sendMessageToGemini(`**SYSTEM TRIGGER:** The user has switched to ${mode}. Ignore previous context if needed. Greet the user immediately in your specific ${mode} persona as per your system instructions using relevant emojis. Do not say 'System switched'. Just speak naturally.`)
      .then(responseText => {
         const botMsg: Message = {
            id: Date.now().toString(),
            role: Role.MODEL,
            text: responseText,
            timestamp: new Date()
          };
          // Set messages to just the new greeting (Fresh Start)
          setMessages([botMsg]);
      })
      .catch(() => {
          // Fallback if API fails
          const fallbackMsg: Message = {
            id: Date.now().toString(),
            role: Role.MODEL,
            text: `**System:** Switched to ${mode}. 🔄`,
            timestamp: new Date()
          };
          setMessages([fallbackMsg]);
      })
      .finally(() => setIsLoading(false));
  };

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && attachments.length === 0) || isLoading) return;

    // Create User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: inputValue,
      timestamp: new Date()
    };
    
    // Add info about attachments to the UI message text if present
    if (attachments.length > 0) {
        const fileNames = attachments.map(a => `[📎 ${a.name}]`).join(' ');
        userMsg.text = `${inputValue}\n\n${fileNames}`.trim();
    }

    setMessages(prev => [...prev, userMsg]);
    
    // Clear inputs immediately
    const currentInput = inputValue;
    const currentAttachments = [...attachments];
    setInputValue('');
    setAttachments([]);
    setIsLoading(true);

    try {
      const responseText = await sendMessageToGemini(currentInput, currentAttachments);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: "معاف ڪجو، ڪنيڪشن ۾ خرابي آهي. مهرباني ڪري ٻيهر ڪوشش ڪريو. ⚠️", // Sorry, connection error.
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (messageId: string, type: 'up' | 'down') => {
    setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, feedback: type } : msg
    ));
    
    // In a real app, send this to backend.
    // console.log(`Feedback for ${messageId}: ${type}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --- Document Upload Logic ---
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      const newAttachments: Attachment[] = [];

      for (const file of files) {
        // Basic validation
        if (file.size > 2.5 * 1024 * 1024) {
           alert(`File ${file.name} is too large. Max 2.5MB.`);
           continue;
        }

        try {
          const base64Data = await readFileToBase64(file);
          newAttachments.push({
            name: file.name,
            mimeType: file.type,
            data: base64Data
          });
        } catch (err) {
          console.error("Error reading file", err);
        }
      }
      setAttachments(prev => [...prev, ...newAttachments]);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const readFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove Data URL prefix (e.g. "data:image/png;base64,")
        const base64Encoded = result.split(',')[1];
        resolve(base64Encoded);
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // --- Voice Integration Logic (Web Speech API) ---
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'sd-PK'; // Try Sindhi if supported, else defaults or maybe 'ur-PK'
    // Fallback language handling could be added here, but let's try Sindhi first
    // Note: 'sd-PK' support varies. 
    
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
         setInputValue(prev => prev + ' ' + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar 
        currentMode={currentMode} 
        onModeSelect={handleModeChange} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Header (Mobile Only / Slim) */}
        <div className="bg-white border-b border-gray-200 p-4 shadow-sm flex items-center justify-between md:justify-end z-10">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-md md:hidden"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          
          <div className="text-right flex items-center gap-3">
             <div className="hidden md:block">
                <h2 className="text-sm font-bold text-gray-800">{currentMode}</h2>
                <p className="text-xs text-green-600 flex items-center justify-end gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Online
                </p>
             </div>
             <div className="w-10 h-10 rounded-full bg-sindh-blue text-white flex items-center justify-center font-bold text-lg shadow-md">
                S
             </div>
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 bg-gray-50/50">
          {messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              onFeedback={handleFeedback}
            />
          ))}
          
          {isLoading && (
            <div className="flex w-full mb-6 justify-start">
               <div className="flex max-w-[75%] rounded-2xl p-4 bg-white border border-gray-100 rounded-bl-none items-center space-x-2">
                 <div className="flex space-x-1 space-x-reverse ml-2">
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
                 <span className="text-sm text-gray-500">لکي رهيو آهي... 🤖</span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-4xl mx-auto">
            
            {/* Attachments Preview */}
            {attachments.length > 0 && (
              <div className="flex gap-2 mb-3 overflow-x-auto py-1">
                {attachments.map((att, idx) => (
                  <div key={idx} className="relative group flex items-center bg-gray-100 rounded-lg p-2 pr-8 border border-gray-200 text-xs text-gray-700 whitespace-nowrap">
                    <span className="truncate max-w-[100px]">{att.name}</span>
                    <button 
                      onClick={() => removeAttachment(idx)}
                      className="absolute top-1 right-1 text-gray-400 hover:text-red-500"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex items-end gap-2">
              
              {/* File Upload Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                title="Upload Document/Image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                <input 
                  type="file" 
                  multiple 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="image/*,application/pdf,text/plain"
                  onChange={handleFileSelect}
                />
              </button>

              <div className="relative flex-1 rounded-2xl bg-gray-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-sindh-blue/20 transition-all border border-transparent focus-within:border-sindh-blue/30">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="هتي پنهنجو سوال لکو... (Write your question here)"
                  className="w-full max-h-32 min-h-[50px] py-3 px-4 bg-transparent border-none focus:ring-0 resize-none text-right placeholder-gray-400"
                  dir="auto"
                  rows={1}
                  disabled={isLoading}
                />
              </div>

              {/* Voice Input Button */}
              <button
                onClick={toggleRecording}
                className={`p-3 rounded-xl flex-shrink-0 transition-all duration-200 
                  ${isRecording 
                    ? 'bg-red-50 text-red-600 ring-2 ring-red-500 animate-pulse' 
                    : 'text-gray-500 hover:bg-gray-100 hover:text-sindh-blue'
                  }`}
                title="Voice Input (Sindhi)"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              </button>

              <button
                onClick={handleSendMessage}
                disabled={(!inputValue.trim() && attachments.length === 0) || isLoading}
                className={`p-3 rounded-xl flex-shrink-0 transition-all duration-200 
                  ${(!inputValue.trim() && attachments.length === 0) || isLoading 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-sindh-blue text-white hover:bg-teal-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                  }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isLoading ? 'animate-spin' : ''}>
                  {isLoading ? (
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  ) : (
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                  )}
                </svg>
              </button>
            </div>
            <div className="text-center mt-2">
               <p className="text-[10px] text-gray-400">AI can make mistakes. Please verify important information.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;