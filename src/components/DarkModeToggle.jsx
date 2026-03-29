// src/components/DarkModeToggle.jsx
// 🌙 Premium Dark Mode Toggle with smooth transition
import { useState, useEffect } from 'react';

const DarkModeToggle = ({ style = {} }) => {
  const [dark, setDark] = useState(() => {
    // Check localStorage first, then system preference
    const saved = localStorage.getItem('gnc_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('gnc_theme', dark ? 'dark' : 'light');
  }, [dark]);

  // Listen for system preference changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      if (!localStorage.getItem('gnc_theme')) {
        setDark(e.matches);
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return (
    <>
      <style>{`
        .dm-toggle {
          position: relative;
          width: 48px; height: 24px;
          border-radius: 50px;
          border: 1.5px solid rgba(255,255,255,0.15);
          background: linear-gradient(135deg, #1e3a5f 0%, #0a1832 100%);
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex; align-items: center;
          padding: 2px;
          flex-shrink: 0;
          overflow: hidden;
        }
        .dm-toggle.light {
          background: linear-gradient(135deg, #87ceeb 0%, #e0f0ff 100%);
          border-color: rgba(0,0,0,0.08);
        }
        .dm-knob {
          width: 18px; height: 18px;
          border-radius: 50%;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px;
          position: relative;
          box-shadow: 0 2px 6px rgba(0,0,0,0.2);
        }
        .dm-knob.dark {
          transform: translateX(22px);
          background: #1a2234;
        }
        .dm-knob.light {
          transform: translateX(0);
          background: #fbbf24;
        }
        /* Stars for dark mode */
        .dm-toggle::before, .dm-toggle::after {
          content: ''; position: absolute;
          width: 2px; height: 2px;
          border-radius: 50%;
          background: #fff;
          opacity: 0;
          transition: opacity 0.3s;
        }
        .dm-toggle:not(.light)::before { opacity: 0.6; top: 5px; right: 8px; box-shadow: 5px 3px 0 0 rgba(255,255,255,0.4), -2px 8px 0 0 rgba(255,255,255,0.3); }
        .dm-toggle:not(.light)::after  { opacity: 0.4; top: 12px; right: 15px; }
        .dm-toggle:hover { transform: scale(1.08); box-shadow: 0 2px 12px rgba(244,160,35,0.3); }
        @media(max-width: 480px) { .dm-toggle { width: 42px; height: 22px; } .dm-knob { width: 16px; height: 16px; font-size: 9px; } .dm-knob.dark { transform: translateX(18px); } }
      `}</style>
      <button
        className={`dm-toggle ${dark ? '' : 'light'}`}
        onClick={() => setDark(d => !d)}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
        style={style}
      >
        <div className={`dm-knob ${dark ? 'dark' : 'light'}`}>
          {dark ? '🌙' : '☀️'}
        </div>
      </button>
    </>
  );
};

export default DarkModeToggle;
