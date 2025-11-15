import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { useShop } from '../../context/ShopContext';

type ChatMessage = {
  sender: 'user' | 'bot';
  text: string;
};

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { menu, shopSettings } = useShop();
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<Chat | null>(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);
  
  useEffect(() => {
    if (isOpen && shopSettings) {
        setMessages([
            { sender: 'bot', text: "Hi there! I'm JuiceBot. How can I help you today? You can ask me about our menu, prices, or if we're open!" }
        ]);
        
        // Initialize the chat session when the chatbot is opened
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const menuContext = JSON.stringify(
          menu.flatMap(category => category.items.map(item => ({
              name: item.name,
              price: item.price,
              isAvailable: item.isAvailable,
              category: category.name,
              volume: item.volume,
              prepTime: `${item.prepTime} minutes`,
              isBestseller: item.isBestseller,
              nutrition: item.nutritionInfo,
          })))
        );
        const shopStatusContext = `The shop is currently ${shopSettings.isOpen ? 'open' : 'closed'}.`;
        const systemInstruction = `You are JuiceBot, a friendly and helpful chatbot for "Shivam Bhai Juice Shop". Answer questions based on the provided menu data and shop status. You can answer questions about prices, availability, nutritional information (calories, sugar, protein), preparation times, and bestsellers. The shop's contact number is 9555363184. Be conversational and concise.
      
        Current Menu: ${menuContext}
        Shop Status: ${shopStatusContext}`;

        chatSessionRef.current = ai.chats.create({
            model: "gemini-2.5-flash",
            config: {
                systemInstruction,
            },
        });

    } else {
        // Clear the session when the chatbot is closed
        chatSessionRef.current = null;
    }
  }, [isOpen, menu, shopSettings]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const userMessage = inputValue.trim();
    if (!userMessage || isLoading || !chatSessionRef.current) return;

    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: userMessage });
      const botResponse = response.text;
      setMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);

    } catch (error) {
      console.error('Gemini API error:', error);
      setMessages(prev => [...prev, { sender: 'bot', text: "Sorry, I'm having a little trouble connecting. Please try again in a moment." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isBot = message.sender === 'bot';
    return (
      <div className={`flex ${isBot ? 'justify-start' : 'justify-end'}`}>
        <div className={`max-w-xs md:max-w-sm rounded-2xl px-4 py-2 ${isBot ? 'bg-gray-200 text-gray-800 rounded-bl-none' : 'bg-orange-500 text-white rounded-br-none'}`}>
          <p className="text-sm" dangerouslySetInnerHTML={{ __html: message.text.replace(/\n/g, '<br />') }} />
        </div>
      </div>
    );
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-4 md:bottom-6 md:right-6 bg-orange-500 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg text-3xl hover:bg-orange-600 transition-all transform hover:scale-110 focus:outline-none z-50"
        aria-label="Open chatbot"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
      </button>

      {isOpen && (
        <div className="fixed bottom-0 right-0 md:bottom-24 md:right-6 w-full h-full md:w-96 md:h-[60vh] bg-white rounded-t-2xl md:rounded-2xl shadow-2xl flex flex-col z-50 animate-slide-up-fast">
          {/* Header */}
          <div className="flex justify-between items-center p-4 bg-orange-500 text-white rounded-t-2xl md:rounded-t-xl">
            <h3 className="text-lg font-bold">JuiceBot Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="text-2xl font-bold">&times;</button>
          </div>

          {/* Chat Body */}
          <div ref={chatBodyRef} className="flex-1 p-4 space-y-4 overflow-y-auto bg-gray-50">
            {messages.map((msg, index) => <ChatBubble key={index} message={msg} />)}
            {isLoading && (
              <div className="flex justify-start">
                  <div className="max-w-xs md:max-w-sm rounded-2xl px-4 py-2 bg-gray-200 text-gray-800 rounded-bl-none">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                      </div>
                  </div>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-4 border-t bg-white md:rounded-b-xl">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading} className="bg-orange-500 text-white p-2 rounded-lg disabled:bg-orange-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </button>
            </div>
          </form>
        </div>
      )}
      <style>{`
        @keyframes slide-up-fast { 
          0% { transform: translateY(100%); opacity: 0; } 
          100% { transform: translateY(0); opacity: 1; } 
        }
        @media (min-width: 768px) {
          @keyframes slide-up-fast { 
            0% { transform: translateY(20px) scale(0.95); opacity: 0; } 
            100% { transform: translateY(0) scale(1); opacity: 1; } 
          }
        }
        .animate-slide-up-fast { animation: slide-up-fast 0.3s ease-out forwards; }
      `}</style>
    </>
  );
};

export default Chatbot;