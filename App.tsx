
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Role } from './types';
import { lumina } from './services/geminiService';
import ChatBubble from './components/ChatBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: Role.LUMINA,
      parts: [{ text: "Hello there! I'm Lumina, your friendly AI companion. 🌟 How can I help you today? We can chat, or I can even draw something for you! 🎨✨" }],
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      parts: [
        { 
          text: input,
          imageUrl: selectedImage || undefined
        }
      ],
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    const currentImage = selectedImage;
    
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      // Logic to decide if we should generate an image
      const shouldGenerateImage = currentInput.toLowerCase().includes('draw') || 
                                   currentInput.toLowerCase().includes('generate image') ||
                                   currentInput.toLowerCase().includes('show me a picture of');

      let responseText = "";
      let generatedImgUrl = null;

      if (shouldGenerateImage) {
        // Inform user Lumina is drawing
        setMessages(prev => [...prev, {
          id: 'drawing-info',
          role: Role.LUMINA,
          parts: [{ text: "Oh, I'd love to draw that for you! Let me grab my magic pens... 🎨🖌️" }],
          timestamp: new Date()
        }]);
        
        generatedImgUrl = await lumina.generateImage(currentInput);
        responseText = generatedImgUrl ? "Ta-da! Here is what I made for you. I hope you like it! 🌈✨" : "Oh no, my magic pens ran out of ink! Can you try asking me to draw something else? 🥺";
      } else {
        responseText = await lumina.sendMessage(currentInput, currentImage || undefined);
      }

      const luminaResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: Role.LUMINA,
        parts: [
          { 
            text: responseText,
            imageUrl: generatedImgUrl || undefined
          }
        ],
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, luminaResponse]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 md:p-8">
      <div className="glass w-full max-w-4xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden relative border border-white/20">
        
        {/* Header */}
        <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white/50">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md">
              <i className="fa-solid fa-sparkles text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 tracking-tight">Lumina AI</h1>
              <div className="flex items-center space-x-1">
                <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-gray-500 font-medium">Always here to help</span>
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors" title="Settings">
              <i className="fa-solid fa-gear"></i>
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto chat-container p-6 space-y-2">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 text-indigo-500 animate-pulse ml-14">
              <div className="flex space-x-1">
                <div className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                <div className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
              </div>
              <span className="text-sm font-medium italic">Lumina is thinking...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </main>

        {/* Input Area */}
        <footer className="p-4 md:p-6 bg-white/80 border-t border-gray-100">
          {selectedImage && (
            <div className="mb-4 relative inline-block">
              <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-xl border-2 border-indigo-200 shadow-sm" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 h-6 w-6 flex items-center justify-center text-xs shadow-md hover:bg-red-600"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}
          
          <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Upload Image"
            >
              <i className="fa-solid fa-image text-lg"></i>
            </button>
            
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything or say 'Draw a cat'..." 
              className="flex-1 bg-transparent border-none focus:outline-none text-gray-700 placeholder-gray-400 px-2"
            />
            
            <button 
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !selectedImage)}
              className={`p-3 rounded-xl shadow-md transition-all flex items-center justify-center
                ${isLoading || (!input.trim() && !selectedImage) 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg active:scale-95'}`}
            >
              <i className={`fa-solid ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-lg`}></i>
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-3 font-medium uppercase tracking-widest">
            Powered by Gemini • Designed with ❤️ for Clarity
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
