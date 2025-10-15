"use client";

import React, { useState, useRef, useEffect } from 'react';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{from: 'user'|'bot', text: string}>>([
    { from: 'bot', text: 'Type your message below.' }
  ]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  // --- draggable ---
  const boxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState({ x: window?.innerWidth ? Math.floor((window.innerWidth - 600) / 2) : 100, y: window?.innerHeight ? Math.floor((window.innerHeight - 400) / 2) : 100 });

  useEffect(() => {
    if (open && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, open]);

  // center the window when opening
  useEffect(() => {
    if (!open) return;
    const w = Math.min(600, Math.floor(window.innerWidth * 0.8));
    const h = Math.min(700, Math.floor(window.innerHeight * 0.6));
    setPos({
      x: Math.max(12, Math.floor((window.innerWidth - w) / 2)),
      y: Math.max(12, Math.floor((window.innerHeight - h) / 2))
    });
  }, [open]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!open) return;
      const target = e.target as Node;
      const el = document.getElementById('chat-window');
      const btn = document.getElementById('chatButton');
      if (el && !el.contains(target) && target !== btn) setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [open]);

  // drag listeners
  useEffect(() => {
    function onMove(e: MouseEvent | TouchEvent) {
      if (!draggingRef.current) return;
      const clientX = (e as TouchEvent).touches ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = (e as TouchEvent).touches ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;
      setPos({
        x: Math.max(8, clientX - offsetRef.current.x),
        y: Math.max(8, clientY - offsetRef.current.y)
      });
      e.preventDefault?.();
    }
    function onUp() {
      draggingRef.current = false;
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, []);

  function startDrag(e: React.MouseEvent | React.TouchEvent) {
    // avoid starting drag when user interacts with input/button inside the widget
    const target = (e.target as HTMLElement);
    if (target.closest('input, button, svg')) return;

    draggingRef.current = true;
    const clientX = (e as React.TouchEvent).touches ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = (e as React.TouchEvent).touches ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    const rect = boxRef.current?.getBoundingClientRect();
    offsetRef.current = {
      x: clientX - (rect?.left ?? 0),
      y: clientY - (rect?.top ?? 0)
    };
    e.stopPropagation();
    e.preventDefault();
  }
  // --- end draggable ---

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
    <>
      <style>{`
        /* Scoped widget styles matching the user's HTML/CSS */
        .chat-button { position: fixed; bottom: 20px; right: 20px; background: linear-gradient(45deg, #1976d2, #42a5f5); border-radius: 10px; width: 50px; height: 50px; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.3); z-index:1000; transition: transform 0.2s; }
        .chat-button:hover { transform: scale(1.05); }
        .chat-window { position: fixed; width:80%; max-width:600px; height:60%; max-height:700px; background: linear-gradient(135deg, rgba(25, 118, 210, 0.12), rgba(66, 165, 245, 0.12)); border-radius:15px; box-shadow:0 8px 16px rgba(0,0,0,0.2); display:flex; flex-direction:column; z-index:1002; touch-action: none; user-select: none; overflow: hidden; }
        .chat-header { height:48px; display:flex; align-items:center; justify-content:space-between; padding:8px 12px; cursor: grab; -webkit-user-select: none; border-bottom: 1px solid rgba(0,0,0,0.06); }
        .chat-header:active { cursor: grabbing; }
        .chat-icon { width:32px; height:32px; display:flex; align-items:center; justify-content:center; pointer-events:none; }
        .chat-action { width:40px; height:40px; border-radius:9999px; background: linear-gradient(45deg,#1976d2,#42a5f5); display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow: 0 6px 18px rgba(25,118,210,0.25); border: 1px solid rgba(255,255,255,0.08); z-index:1003; }
        .chat-action:hover { transform: translateY(-1px); }
        .chat-body { flex:1; padding:20px; overflow-y:auto; background: rgba(255,255,255,0.4); border-radius:10px; margin:10px; }
        .chat-input { display:flex; padding:15px; border-top:1px solid rgba(0,0,0,0.1); background: rgba(255,255,255,0.2); border-bottom-left-radius:15px; border-bottom-right-radius:15px; }
        .chat-input input { flex:1; padding:10px; border:1px solid rgba(0,0,0,0.2); border-radius:8px; margin-right:10px; background: rgba(255,255,255,0.6); }
        .chat-input button { padding:8px; width:44px; height:36px; background: linear-gradient(45deg, #9bb8d499, #42a5f5); color:white; border:none; border-radius:8px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; }
        .chat-input button:hover { background: linear-gradient(45deg, #1565c0, #2196f3); }
        .chat-body p { margin:10px 0; padding:8px; border-radius:8px; }
        .chat-body p.user-message { background: rgba(255,255,255,0.7); margin-left:20%; text-align:right; }
        .chat-body p.bot-message { background: rgba(179, 202, 222, 0.7); margin-right:20%; }
      `}</style>

      <div id="chatButton" className="chat-button" onClick={(e) => { e.stopPropagation(); setOpen(true); }} aria-label="Open chat">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" fill="white" />
        </svg>
      </div>

      <div
        id="chat-window"
        ref={boxRef}
        className="chat-window"
        style={{
          display: open ? 'flex' : 'none',
          left: `${pos.x}px`,
          top: `${pos.y}px`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* header: drag handle */}
        <div
          className="chat-header"
          onMouseDown={startDrag}
          onTouchStart={startDrag}
          role="toolbar"
          aria-label="Chat header - drag to move"
        >
          {/* <div className="chat-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" fill="white" />
            </svg>
          </div> */}
          <div style={{ flex: 1 }} />
          {/* <div
            className="chat-action"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={() => inputRef.current?.focus()}
            aria-label="Focus chat input"
            role="button"
            title="Focus input"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="white" />
            </svg>
          </div> */}
        </div>

        <div ref={bodyRef} id="chatBody" className="chat-body">
          {messages.map((m, i) => (
            <p key={i} className={m.from === 'user' ? 'user-message' : 'bot-message'}>{m.text}</p>
          ))}
        </div>

        <div className="chat-input">
          <input id="userInput" ref={inputRef} type="text" placeholder="..." onKeyDown={handleKey} />
          <button onClick={sendMessage} aria-label="Send message" title="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="white" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
