"use client";

import React, { useEffect, useRef, useState } from 'react';

export default function ChatPage() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{from: 'user'|'bot', text: string}>>([{ from: 'bot', text: 'Type your message below.' }]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!open) return;
      const target = e.target as Node;
      const el = document.getElementById('chat-window');
      const btn = document.getElementById('chat-button');
      if (el && !el.contains(target) && target !== btn) {
        setOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [open]);

  const sendMessage = () => {
    const val = inputRef.current?.value.trim();
    if (!val) return;
    setMessages(prev => [...prev, { from: 'user', text: val }]);
    setTimeout(() => setMessages(prev => [...prev, { from: 'bot', text: `Bot: ${val}` }]), 200);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div>
      <style>{`
        body {
            background: url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80') no-repeat center center fixed;
            background-size: cover;
            margin: 0;
            height: 100vh;
            filter: grayscale(50%);
            overflow: hidden;
        }

        /* Floating button */
        .chat-button {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: linear-gradient(45deg, #1976d2, #42a5f5);
            border-radius: 10px;
            width: 50px;
            height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            transition: transform 0.2s;
        }

        .chat-button:hover { transform: scale(1.05); }

        /* Chat window - no title or header */
        .chat-window {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 80%;
            max-width: 600px;
            height: 80%;
            max-height: 700px;
            background: linear-gradient(135deg, rgba(25, 118, 210, 0.3), rgba(66, 165, 245, 0.3));
            border-radius: 15px;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
            display: none;
            flex-direction: column;
            z-index: 1000;
            backdrop-filter: blur(5px);
        }

        /* Chat body */
        .chat-body {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            background: rgba(255, 255, 255, 0.4);
            border-radius: 10px;
            margin: 10px;
        }

        /* Chat input area */
        .chat-input {
            display: flex;
            padding: 15px;
            border-top: 1px solid rgba(0, 0, 0, 0.1);
            background: rgba(255, 255, 255, 0.2);
            border-bottom-left-radius: 15px;
            border-bottom-right-radius: 15px;
        }

        .chat-input input {
            flex: 1;
            padding: 10px;
            border: 1px solid rgba(0, 0, 0, 0.2);
            border-radius: 8px;
            margin-right: 10px;
            background: rgba(255, 255, 255, 0.6);
        }

        .chat-input button {
            padding: 10px 15px;
            background: linear-gradient(45deg, #1976d2, #42a5f5);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: background 0.2s;
        }

        .chat-input button:hover { background: linear-gradient(45deg, #1565c0, #2196f3); }

        /* Message styling */
        .chat-body p { margin: 10px 0; padding: 8px; border-radius: 8px; }

        .chat-body p.user-message { background: rgba(255, 255, 255, 0.7); margin-left: 20%; text-align: right; }

        .chat-body p.bot-message { background: rgba(66, 165, 245, 0.7); margin-right: 20%; }
      `}</style>

      <div id="chatButton" className="chat-button" onClick={(e) => { e.stopPropagation(); setOpen(true); }} />

      <div id="chat-window" className="chat-window" style={{ display: open ? 'flex' : 'none' }} onClick={(e) => e.stopPropagation()}>
        <div ref={bodyRef} className="chat-body" id="chatBody">
          {messages.map((m, i) => (
            <p key={i} className={m.from === 'user' ? 'user-message' : 'bot-message'}>{m.text}</p>
          ))}
        </div>

        <div className="chat-input">
          <input id="userInput" ref={inputRef} type="text" placeholder="..." onKeyDown={handleKey} />
          <button onClick={sendMessage} aria-label="Send message"></button>
        </div>
      </div>
    </div>
  );
}
