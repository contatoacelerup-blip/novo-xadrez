import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { GeminiVoiceAssistant } from '../services/gemini';

export const VoiceAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [lastTranscript, setLastTranscript] = useState<string>('');
  const assistantRef = useRef<GeminiVoiceAssistant | null>(null);

  useEffect(() => {
    // Initialize assistant but don't connect yet
    assistantRef.current = new GeminiVoiceAssistant();
    return () => {
      if (assistantRef.current) {
        assistantRef.current.disconnect();
      }
    };
  }, []);

  const toggleSession = async () => {
    if (isActive) {
      assistantRef.current?.disconnect();
      setIsActive(false);
      setStatus('idle');
      setLastTranscript('');
    } else {
      setIsActive(true);
      setStatus('listening');
      await assistantRef.current?.connect({
        onConnectionStatus: (connected) => {
          if (!connected) setIsActive(false);
        },
        onError: (err) => {
          console.error("Voice Error:", err);
          setIsActive(false);
        },
        onTranscript: (text, role) => {
          setLastTranscript(text);
          setStatus(role === 'model' ? 'speaking' : 'listening');
          // Reset to listening after a few seconds if model stops
          if (role === 'model') {
            setTimeout(() => setStatus('listening'), 5000);
          }
        }
      });
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-4">
      {isActive && lastTranscript && (
        <div className="bg-agil-dark border border-agil-orange p-4 rounded-lg shadow-lg max-w-xs animate-fade-in mb-2">
          <p className="text-sm text-gray-300 italic">"{lastTranscript}"</p>
        </div>
      )}

      <button
        onClick={toggleSession}
        className={`h-14 w-14 rounded-full shadow-lg flex items-center justify-center transition-all transform hover:scale-105 ${
          isActive 
            ? 'bg-agil-orange text-white animate-pulse' 
            : 'bg-white text-agil-black'
        }`}
      >
        {isActive ? (
          status === 'speaking' ? <Volume2 size={24} /> : <Mic size={24} />
        ) : (
          <MicOff size={24} />
        )}
      </button>
      {isActive && (
        <span className="bg-black text-white text-xs py-1 px-2 rounded absolute bottom-16 right-0 mb-2">
          Mestre Tucupi
        </span>
      )}
    </div>
  );
};