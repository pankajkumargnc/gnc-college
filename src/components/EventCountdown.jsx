// src/components/EventCountdown.jsx
// ⏰ Live countdown timer for upcoming college events
import { useState, useEffect, memo } from 'react';

const EventCountdown = memo(({ targetDate, eventName = 'Next Event', onExpire }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!targetDate) return;
    
    const target = new Date(targetDate).getTime();
    
    const update = () => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setExpired(true);
        onExpire?.();
        return;
      }

      setTimeLeft({
        days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours:   Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetDate, onExpire]);

  if (!targetDate || expired) return null;

  const blocks = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Min' },
    { value: timeLeft.seconds, label: 'Sec' },
  ];

  return (
    <>
      <style>{`
        .ec-root {
          background: linear-gradient(135deg, #0f2347 0%, #1a3a7c 50%, #0f2347 100%);
          border-radius: 16px;
          padding: 20px clamp(16px, 3vw, 28px);
          color: #fff;
          text-align: center;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(244,160,35,0.2);
          box-shadow: 0 8px 32px rgba(15,35,71,0.3);
        }
        .ec-root::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(circle at 30% 50%, rgba(244,160,35,0.08), transparent 60%);
          pointer-events: none;
        }
        .ec-label {
          font-size: clamp(10px, 1vw, 12px);
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #f4a023;
          margin-bottom: 6px;
        }
        .ec-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(14px, 1.5vw, 18px);
          font-weight: 800;
          margin-bottom: 16px;
          line-height: 1.3;
        }
        .ec-blocks {
          display: flex;
          justify-content: center;
          gap: clamp(8px, 1.5vw, 16px);
        }
        .ec-block {
          background: rgba(255,255,255,0.08);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: clamp(8px, 1.5vw, 14px) clamp(10px, 2vw, 18px);
          min-width: clamp(48px, 8vw, 68px);
          transition: transform 0.3s, background 0.3s;
        }
        .ec-block:hover {
          transform: translateY(-3px);
          background: rgba(244,160,35,0.15);
          border-color: rgba(244,160,35,0.3);
        }
        .ec-num {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(22px, 3vw, 34px);
          font-weight: 900;
          line-height: 1;
          color: #f4a023;
          text-shadow: 0 2px 8px rgba(244,160,35,0.3);
        }
        .ec-lbl {
          font-size: clamp(8px, 0.8vw, 10px);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: rgba(255,255,255,0.6);
          margin-top: 4px;
        }
        /* Pulse animation on seconds */
        @keyframes ecPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        .ec-block:last-child .ec-num { animation: ecPulse 1s ease-in-out infinite; }
      `}</style>
      <div className="ec-root">
        <div className="ec-label">⏰ Countdown</div>
        <div className="ec-title">{eventName}</div>
        <div className="ec-blocks">
          {blocks.map(b => (
            <div key={b.label} className="ec-block">
              <div className="ec-num">{String(b.value).padStart(2, '0')}</div>
              <div className="ec-lbl">{b.label}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
});

export default EventCountdown;
