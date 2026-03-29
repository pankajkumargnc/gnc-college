// src/components/StudentTestimonials.jsx
// 💡 Auto-rotating testimonial slider with premium glass cards
import { useState, useEffect, useRef, memo } from 'react';

const TESTIMONIALS = [
  {
    name: 'Rahul Kumar Singh',
    course: 'B.Com (Hons) — Batch 2022',
    quote: 'Guru Nanak College ne meri life transform kar di. Yahan ke teachers ne sirf padhai nahi, life skills bhi sikhaye. Aaj main ek successful CA aspirant hoon.',
    avatar: '👨‍🎓',
    rating: 5,
  },
  {
    name: 'Priya Kumari',
    course: 'BCA — Batch 2023',
    quote: 'BCA department ka lab facility aur coding culture amazing hai. College ne placements mein bahut help ki. Main aaj TCS mein kaam kar rahi hoon.',
    avatar: '👩‍💻',
    rating: 5,
  },
  {
    name: 'Amit Kumar Mahto',
    course: 'B.A. (History) — Batch 2021',
    quote: 'NSS aur NCC activities ne mujhe ek better citizen banaya. College ka environment bahut supportive hai, especially for competitive exam preparation.',
    avatar: '👨‍🎓',
    rating: 5,
  },
  {
    name: 'Sneha Gupta',
    course: 'BBA — Batch 2024',
    quote: 'BBA course ka syllabus industry-relevant hai. Regular seminars aur workshops se practical knowledge milti hai. Best college in Dhanbad!',
    avatar: '👩‍🎓',
    rating: 5,
  },
  {
    name: 'Vikash Kumar',
    course: 'B.Com — Batch 2020',
    quote: 'College ki library aur study environment outstanding hai. Faculty members har doubt solve karne ke liye available rehte hain. Proud GNC alumnus!',
    avatar: '👨‍💼',
    rating: 4,
  },
];

const StudentTestimonials = memo(() => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const len = TESTIMONIALS.length;

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setCurrent(c => (c + 1) % len), 5000);
    return () => clearInterval(id);
  }, [paused, len]);

  const t = TESTIMONIALS[current];

  return (
    <>
      <style>{`
        .st-root {
          padding: clamp(50px, 7vw, 80px) 20px;
          background: linear-gradient(135deg, var(--bg-secondary, #fff) 0%, var(--bg-primary, #f4f7f9) 100%);
          overflow: hidden;
        }
        .st-inner { max-width: 800px; margin: 0 auto; text-align: center; }
        .st-card {
          background: var(--bg-card, #fff);
          border: 1px solid var(--border-color, #e2e8f0);
          border-radius: 20px;
          padding: clamp(28px, 4vw, 44px);
          box-shadow: var(--shadow-md, 0 8px 25px rgba(0,0,0,0.07));
          position: relative;
          animation: stFadeIn 0.5s ease;
        }
        @keyframes stFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .st-quote-mark {
          font-size: clamp(40px, 6vw, 60px);
          color: #f4a023;
          opacity: 0.3;
          line-height: 1;
          font-family: Georgia, serif;
          position: absolute;
          top: 16px; left: 24px;
        }
        .st-avatar {
          width: 64px; height: 64px;
          border-radius: 50%;
          background: linear-gradient(135deg, #0f2347, #1a3a7c);
          display: flex; align-items: center; justify-content: center;
          font-size: 28px;
          margin: 0 auto 16px;
          box-shadow: 0 4px 16px rgba(15,35,71,0.2);
          border: 3px solid #f4a023;
        }
        .st-quote {
          font-size: clamp(14px, 1.2vw, 17px);
          line-height: 1.8;
          color: var(--text-secondary, #475569);
          font-style: italic;
          margin-bottom: 20px;
          text-align: justify;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }
        .st-name {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: clamp(15px, 1.3vw, 18px);
          font-weight: 800;
          color: var(--text-primary, #0f2347);
        }
        .st-course {
          font-size: clamp(11px, 0.9vw, 13px);
          color: #f4a023;
          font-weight: 700;
          margin-top: 4px;
        }
        .st-stars { margin-top: 10px; font-size: 16px; letter-spacing: 2px; }
        .st-dots {
          display: flex; justify-content: center; gap: 8px;
          margin-top: 24px;
        }
        .st-dot {
          width: 10px; height: 10px; border-radius: 50%;
          background: var(--border-color, #e2e8f0);
          border: none; cursor: pointer;
          transition: all 0.3s;
        }
        .st-dot.active {
          width: 28px; border-radius: 8px;
          background: #f4a023;
          box-shadow: 0 2px 8px rgba(244,160,35,0.4);
        }
      `}</style>
      <section className="st-root">
        <div className="st-inner">
          <div
            className="st-card"
            key={current}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="st-quote-mark">"</div>
            <div className="st-avatar">{t.avatar}</div>
            <p className="st-quote">"{t.quote}"</p>
            <div className="st-name">{t.name}</div>
            <div className="st-course">{t.course}</div>
            <div className="st-stars">
              {'⭐'.repeat(t.rating)}
            </div>
          </div>
          <div className="st-dots">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                className={`st-dot${i === current ? ' active' : ''}`}
                onClick={() => setCurrent(i)}
                aria-label={`Testimonial ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
});

export default StudentTestimonials;
