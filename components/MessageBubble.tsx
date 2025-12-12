import React from 'react';
import { Message, Role } from '../types';

interface MessageBubbleProps {
  message: Message;
  onFeedback?: (messageId: string, type: 'up' | 'down') => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onFeedback }) => {
  const isUser = message.role === Role.USER;

  // Simple formatter to handle basic markdown-like syntax specifically for code blocks
  const formatText = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        // Extract content and optional language
        const content = part.slice(3, -3).trim();
        const firstLineBreak = content.indexOf('\n');
        let language = 'Code';
        let code = content;

        if (firstLineBreak > -1) {
            const potentialLang = content.substring(0, firstLineBreak).trim();
            // Basic check if the first line is likely a language identifier
            if (/^[a-zA-Z0-9]+$/.test(potentialLang)) {
                language = potentialLang;
                code = content.substring(firstLineBreak + 1);
            }
        }

        return (
          <div key={index} className="my-3 rounded-md overflow-hidden bg-gray-900 border border-gray-800 shadow-sm" dir="ltr">
            <div className="bg-gray-800 px-4 py-1 text-xs text-gray-400 flex justify-between items-center">
                <span>{language}</span>
                <span className="text-[10px] uppercase tracking-wider">Copy</span>
            </div>
            <pre className="p-4 text-sm text-gray-100 overflow-x-auto whitespace-pre font-mono">
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      
      // Handle bold text (**text**) and Live Highlights ([[text]])
      // We split by both regex patterns
      const mixedParts = part.split(/(\*\*.*?\*\*|\[\[.*?\]\])/g);
      
      return (
        <span key={index}>
            {mixedParts.map((subPart, subIndex) => {
                // Handle **Bold**
                if (subPart.startsWith('**') && subPart.endsWith('**')) {
                    return <strong key={subIndex} className="font-bold">{subPart.slice(2, -2)}</strong>;
                }
                // Handle [[Highlight]] for Live Mode "Pointing"
                if (subPart.startsWith('[[') && subPart.endsWith(']]')) {
                    return (
                        <span key={subIndex} className="mx-1 inline-flex items-center px-2 py-0.5 rounded text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200 transform hover:scale-105 transition-transform cursor-default">
                           <span className="mr-1 text-amber-600">👉</span>
                           {subPart.slice(2, -2)}
                        </span>
                    );
                }
                return subPart;
            })}
        </span>
      )
    });
  };

  return (
    <div className={`flex w-full mb-6 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`
        flex flex-col max-w-[85%] md:max-w-[75%]
        ${isUser ? 'items-end' : 'items-start'}
      `}>
        <div className={`
          flex w-full rounded-2xl p-4 shadow-sm
          ${isUser 
            ? 'bg-sindh-blue text-white rounded-br-none' 
            : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
          }
        `}>
          {!isUser && (
            <div className="mr-3 mt-1 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold border border-teal-200">
                AI
              </div>
            </div>
          )}
          
          <div className={`flex-1 text-base leading-relaxed overflow-hidden whitespace-pre-wrap ${isUser ? '' : 'text-right'}`} dir="rtl">
            {formatText(message.text)}
          </div>
        </div>

        {/* Feedback Mechanism (Only for Model) */}
        {!isUser && onFeedback && (
          <div className="flex items-center gap-2 mt-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
             <span className="text-[10px] text-gray-400">Did this help?</span>
             <button 
               onClick={() => onFeedback(message.id, 'up')}
               className={`p-1 rounded hover:bg-gray-100 transition-colors ${message.feedback === 'up' ? 'text-green-600 bg-green-50' : 'text-gray-400'}`}
               title="Helpful"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>
             </button>
             <button 
               onClick={() => onFeedback(message.id, 'down')}
               className={`p-1 rounded hover:bg-gray-100 transition-colors ${message.feedback === 'down' ? 'text-red-600 bg-red-50' : 'text-gray-400'}`}
               title="Not Helpful"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22h0a3.13 3.13 0 0 1-3-3.88Z"/></svg>
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;