
import React from 'react';
import { ChatMessage, Role } from '../types';

interface ChatBubbleProps {
  message: ChatMessage;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isLumina = message.role === Role.LUMINA;

  return (
    <div className={`flex w-full mb-4 ${isLumina ? 'justify-start' : 'justify-end animate-in slide-in-from-right-4 duration-300'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isLumina ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white text-lg shadow-lg
          ${isLumina ? 'bg-indigo-500 mr-3' : 'bg-purple-500 ml-3'}`}>
          {isLumina ? <i className="fa-solid fa-sparkles"></i> : <i className="fa-solid fa-user"></i>}
        </div>
        
        <div className={`flex flex-col ${isLumina ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed
            ${isLumina 
              ? 'bg-white text-gray-800 border border-indigo-50 rounded-tl-none' 
              : 'bg-indigo-600 text-white rounded-tr-none'}`}>
            
            {message.parts.map((part, idx) => (
              <div key={idx} className="space-y-3">
                {part.text && <p className="whitespace-pre-wrap">{part.text}</p>}
                {part.imageUrl && (
                  <img 
                    src={part.imageUrl} 
                    alt="Generated or Shared" 
                    className="rounded-lg max-w-full h-auto shadow-md border border-gray-100 hover:scale-105 transition-transform duration-300" 
                  />
                )}
              </div>
            ))}
          </div>
          <span className="text-[10px] text-gray-400 mt-1 uppercase font-semibold tracking-wider">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
