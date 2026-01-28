import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, User } from '../types';
import { Send } from 'lucide-react';
import { supabase } from '../services/supabase';

interface ChatProps {
  currentUser: User;
}

export const Chat: React.FC<ChatProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Load initial messages and subscribe to new ones
  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (data) {
        setMessages(data.reverse() as any);
      }
    };

    fetchMessages();

    const channel = supabase.channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
         const newMsg = payload.new as any;
         setMessages((prev) => [...prev, newMsg]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText;
    setInputText(''); // Optimistic update UI

    try {
      await supabase.from('messages').insert([{
        sender_id: currentUser.id,
        sender_name: currentUser.username,
        text: textToSend
      }]);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Falha ao enviar mensagem");
      setInputText(textToSend); // Revert on error
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {messages.length === 0 && (
          <div className="text-center text-xs text-gray-600 mt-4">
            Aviso: Tempo de jogo 10 minutos.<br/>Boa sorte, Paraense!
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.senderId === currentUser.id ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
              msg.senderId === currentUser.id 
                ? 'bg-white/10 text-white' 
                : 'bg-black/40 text-gray-300 border border-white/5'
            }`}>
              {msg.senderId !== currentUser.id && (
                <p className="text-[10px] text-agil-orange mb-0.5 font-bold uppercase">{msg.sender_name || msg.senderName}</p>
              )}
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-2 bg-transparent flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Conversar..."
          className="flex-1 bg-black/50 text-white rounded-lg px-3 py-2 text-xs focus:outline-none border border-white/10 focus:border-agil-orange/50 transition-colors"
        />
        <button 
          type="submit" 
          disabled={!inputText.trim()}
          className="bg-agil-orange text-black p-2 rounded-lg hover:bg-white transition disabled:opacity-50"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};