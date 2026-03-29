// src/components/AIChatbot.jsx
// 🤖 Smart AI Assistant for students & parents
import { useState, useRef, useEffect, memo } from 'react';

const QA_DB = [
  { q: ['admission', 'apply', 'form'], a: "Admission process is conducted through the Chancellor Portal. Keep your 12th marksheet ready. Need the link?" },
  { q: ['fee', 'payment', 'structure'], a: "Fees can be paid online via our student portal. B.Com usually costs around ₹12,000/year. Would you like to see the exact fee structure?" },
  { q: ['timing', 'hours', 'open'], a: "College office hours are 8:00 AM to 2:00 PM, Monday to Saturday." },
  { q: ['course', 'degree', 'subject'], a: "We offer B.A., B.Sc., B.Com (Hons & Gen), B.Ed, BCA, and BBA. Which department are you interested in?" },
  { q: ['hi', 'hello', 'hey'], a: "Sat Sri Akal! Welcome to Guru Nanak College. How can I help you today?" },
];

const AIChatbot = memo(() => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Sat Sri Akal! 👋 Main GNC Assistant hoon. Main aapki kaise madad kar sakta hoon?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { text: userText, isBot: false }]);
    setInput('');
    setTyping(true);

    // Simple NLP Mock
    setTimeout(() => {
      const lower = userText.toLowerCase();
      let reply = "Mujhe samajh nahi aaya. Please try asking about 'admissions', 'fees', or 'courses'. Aap chahein toh call par bhi baat kar sakte hain.";
      
      for (const item of QA_DB) {
        if (item.q.some(kw => lower.includes(kw))) {
          reply = item.a;
          break;
        }
      }

      setMessages(prev => [...prev, { text: reply, isBot: true }]);
      setTyping(false);
    }, 1200 + Math.random() * 1000);
  };

  return (
    <>
      <style>{`
        .ai-fab {
          position: fixed;
          bottom: 24px; left: 24px; /* Placed left so WhatsApp is right */
          width: 56px; height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f4a023 0%, #e08e12 100%);
          color: #111;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px;
          box-shadow: 0 4px 14px rgba(244,160,35,0.4);
          cursor: pointer;
          z-index: 99999;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          border: 2px solid #fff;
        }
        .ai-fab:hover { transform: scale(1.1) rotate(5deg); box-shadow: 0 8px 24px rgba(244,160,35,0.6); }
        .ai-fab.open { transform: scale(0); opacity: 0; pointer-events: none; }
        
        .ai-badge {
          position: absolute; top: 0; right: 0;
          background: #ef4444; color: #fff;
          font-size: 10px; font-weight: 800;
          padding: 2px 6px; border-radius: 10px;
          border: 2px solid #fff;
        }

        .ai-window {
          position: fixed;
          bottom: 24px; left: 24px;
          width: 340px; height: 480px; max-height: calc(100vh - 100px);
          background: var(--bg-card, #fff);
          border-radius: 20px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.15);
          display: flex; flex-direction: column;
          z-index: 100000;
          transform-origin: bottom left;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s;
          opacity: 0; transform: scale(0.8) translateY(20px); pointer-events: none;
          border: 1px solid var(--border-color, #e2e8f0);
          overflow: hidden;
        }
        .ai-window.open { opacity: 1; transform: scale(1) translateY(0); pointer-events: auto; }

        .ai-head {
          background: linear-gradient(135deg, #0f2347, #1a3a7c);
          padding: 16px 20px;
          display: flex; align-items: center; justify-content: space-between;
          color: #fff;
        }
        .ai-head-info { display: flex; align-items: center; gap: 12px; }
        .ai-avatar { width: 36px; height: 36px; background: #f4a023; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
        .ai-title { font-weight: 800; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 15px; }
        .ai-status { font-size: 11px; opacity: 0.8; display: flex; align-items: center; gap: 4px; }
        .ai-dot { width: 6px; height: 6px; background: #10b981; border-radius: 50%; animation: pulse 2s infinite; }
        
        .ai-close { background: rgba(255,255,255,0.1); border: none; color: #fff; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; transition: background 0.2s; display: flex; align-items: center; justify-content: center; }
        .ai-close:hover { background: rgba(255,255,255,0.25); }

        .ai-body { flex: 1; overflow-y: auto; padding: 20px; background: var(--bg-primary, #f4f7f9); display: flex; flex-direction: column; gap: 12px; }
        
        .ai-msg { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 13.5px; line-height: 1.5; animation: popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .ai-msg.bot { background: var(--bg-secondary, #fff); color: var(--text-primary, #1e293b); border-bottom-left-radius: 2px; align-self: flex-start; border: 1px solid var(--border-color, #e2e8f0); box-shadow: 0 2px 6px rgba(0,0,0,0.02); }
        .ai-msg.user { background: #0f2347; color: #fff; border-bottom-right-radius: 2px; align-self: flex-end; box-shadow: 0 2px 8px rgba(15,35,71,0.2); }
        
        .ai-typing { display: flex; gap: 4px; padding: 12px 16px; background: var(--bg-secondary, #fff); border-radius: 14px; width: fit-content; border: 1px solid var(--border-color, #e2e8f0); align-self: flex-start; border-bottom-left-radius: 2px; }
        .ai-tdot { width: 5px; height: 5px; background: #64748b; border-radius: 50%; animation: tBlink 1.4s infinite ease-in-out; }
        .ai-tdot:nth-child(1) { animation-delay: -0.32s; } .ai-tdot:nth-child(2) { animation-delay: -0.16s; }

        .ai-foot { padding: 12px; background: var(--bg-card, #fff); border-top: 1px solid var(--border-color, #e2e8f0); display: flex; gap: 8px; }
        .ai-input { flex: 1; border: 1px solid var(--border-color, #e2e8f0); border-radius: 20px; padding: 10px 16px; font-size: 13.5px; outline: none; background: var(--bg-primary, #f8fafc); color: var(--text-primary, #1e293b); font-family: 'Inter', sans-serif; transition: border-color 0.2s; }
        .ai-input:focus { border-color: #f4a023; background: var(--bg-card, #fff); }
        .ai-send { width: 40px; height: 40px; border-radius: 50%; background: #0f2347; color: #fff; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
        .ai-send:hover:not(:disabled) { background: #f4a023; color: #000; transform: scale(1.05); }
        .ai-send:disabled { opacity: 0.5; cursor: not-allowed; }

        @keyframes popIn { from { opacity: 0; transform: translateY(10px) scale(0.95); } to { opacity: 1; transform: none; } }
        @keyframes tBlink { 0%, 80%, 100% { transform: scale(0); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
        
        @media(max-width: 480px) {
          .ai-window { width: calc(100vw - 32px); left: 16px; bottom: 16px; right: 16px; }
          .ai-fab { left: 16px; bottom: 16px; }
        }
      `}</style>

      <button className={`ai-fab ${open ? 'open' : ''}`} onClick={() => setOpen(true)} aria-label="Open AI Assistant">
        🤖
        <span className="ai-badge">1</span>
      </button>

      <div className={`ai-window ${open ? 'open' : ''}`}>
        <div className="ai-head">
          <div className="ai-head-info">
            <div className="ai-avatar">🤖</div>
            <div>
              <div className="ai-title">GNC Assistant</div>
              <div className="ai-status"><span className="ai-dot"></span> Online</div>
            </div>
          </div>
          <button className="ai-close" onClick={() => setOpen(false)}>×</button>
        </div>
        
        <div className="ai-body">
          {messages.map((m, i) => (
            <div key={i} className={`ai-msg ${m.isBot ? 'bot' : 'user'}`}>{m.text}</div>
          ))}
          {typing && (
            <div className="ai-typing">
              <span className="ai-tdot"></span><span className="ai-tdot"></span><span className="ai-tdot"></span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="ai-foot" onSubmit={handleSend}>
          <input
            className="ai-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={typing}
          />
          <button type="submit" className="ai-send" disabled={!input.trim() || typing}>
            ➤
          </button>
        </form>
      </div>
    </>
  );
});

export default AIChatbot;
