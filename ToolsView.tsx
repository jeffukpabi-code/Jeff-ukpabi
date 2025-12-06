import React, { useState, useEffect, useRef } from 'react';
import { getChatModel } from './ai';
import { Send, Calculator as CalcIcon, MessageSquare } from 'lucide-react';
import { DuoButton } from './App';

export default function ToolsView() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'partner'>('partner');

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col p-6">
      <div className="flex space-x-4 mb-6">
        <button 
          onClick={() => setActiveTab('partner')}
          className={`flex-1 py-4 rounded-2xl font-extrabold uppercase tracking-wide flex items-center justify-center space-x-2 transition border-b-4 active:border-b-0 active:translate-y-1 ${activeTab === 'partner' ? 'bg-brand-green text-white border-brand-green_dark' : 'bg-white text-gray-400 border-gray-200'}`}
        >
          <MessageSquare size={20} />
          <span>Chat Partner</span>
        </button>
        <button 
          onClick={() => setActiveTab('calculator')}
          className={`flex-1 py-4 rounded-2xl font-extrabold uppercase tracking-wide flex items-center justify-center space-x-2 transition border-b-4 active:border-b-0 active:translate-y-1 ${activeTab === 'calculator' ? 'bg-brand-blue text-white border-brand-blue_dark' : 'bg-white text-gray-400 border-gray-200'}`}
        >
          <CalcIcon size={20} />
          <span>Calculator</span>
        </button>
      </div>

      <div className="flex-1 bg-white rounded-3xl border-2 border-gray-200 overflow-hidden relative shadow-sm">
        {activeTab === 'partner' ? <ChatInterface /> : <CalculatorInterface />}
      </div>
    </div>
  );
}

function ChatInterface() {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: "Hi! I'm Praise El! 👋 What are we studying today?" }
  ]);
  const [input, setInput] = useState('');
  const [chat] = useState(() => getChatModel());
  const endRef = useRef<HTMLDivElement>(null);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    try {
      const result = await chat.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: result.text || "..." }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Connection error!" }]);
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-bold leading-relaxed shadow-sm ${
              m.role === 'user' 
                ? 'bg-brand-blue text-white rounded-br-none' 
                : 'bg-white border-2 border-gray-100 text-gray-700 rounded-bl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="p-4 border-t-2 border-gray-100 bg-white flex space-x-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type a message..."
          className="flex-1 bg-gray-100 border-2 border-transparent focus:border-gray-300 rounded-xl px-4 py-3 outline-none font-bold text-gray-600 placeholder-gray-400"
        />
        <button 
          onClick={send}
          className="bg-brand-green text-white p-3 rounded-xl hover:bg-green-600 transition border-b-4 border-brand-green_dark active:border-b-0 active:translate-y-1"
        >
          <Send size={24} />
        </button>
      </div>
    </div>
  );
}

function CalculatorInterface() {
  const [display, setDisplay] = useState('0');
  
  const handleBtn = (val: string) => {
    if (val === 'C') setDisplay('0');
    else if (val === '=') {
      try {
        // eslint-disable-next-line no-eval
        setDisplay(String(eval(display)));
      } catch {
        setDisplay('Error');
      }
    } else {
      setDisplay(prev => prev === '0' ? val : prev + val);
    }
  };

  const btns = [
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+',
    'C', '(', ')', '%'
  ];

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 bg-brand-blue">
      <div className="w-full max-w-xs bg-white rounded-3xl p-4 shadow-3d border-b-8 border-black/10">
        <div className="bg-gray-100 rounded-xl p-4 mb-4 text-right text-4xl font-extrabold text-gray-700 truncate h-20 flex items-center justify-end">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-3">
          {btns.map(b => (
            <button 
              key={b}
              onClick={() => handleBtn(b)}
              className={`h-16 rounded-xl font-extrabold text-xl transition active:scale-95 border-b-4 active:border-b-0 active:translate-y-1 ${
                b === '=' ? 'bg-brand-green border-brand-green_dark text-white col-span-2' :
                b === 'C' ? 'bg-brand-red border-brand-red_dark text-white' :
                'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
              style={{ gridColumn: b === '=' ? 'span 2' : 'span 1' }}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}