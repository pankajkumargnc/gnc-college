// src/components/GlobalSearch.jsx
// 🔍 Fuzzy search across all content — notices, events, departments, faculty
import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { COLORS } from '../styles/colors';
import { departments } from '../data/db';
import { DEPARTMENTS } from '../constants';

const SEARCH_CATEGORIES = {
  notice: { icon: '📋', color: '#f4a023', label: 'Notice' },
  event: { icon: '🎉', color: '#6366f1', label: 'Event' },
  department: { icon: '🏫', color: '#10b981', label: 'Department' },
  page: { icon: '📄', color: '#3b82f6', label: 'Page' },
  committee: { icon: '👥', color: '#8b5cf6', label: 'Committee' },
};

// Static searchable items
const STATIC_ITEMS = [
  { type: 'page', title: 'College Profile', href: '/about-us/college-profile' },
  { type: 'page', title: 'Vision & Mission', href: '/about-us/vision-mission' },
  { type: 'page', title: 'Principal Message', href: '/about-us/principal-message' },
  { type: 'page', title: 'Course Offered', href: '/academics/course-offered' },
  { type: 'page', title: 'Fee Structure', href: '/admission/fee-structure' },
  { type: 'page', title: 'Admission Rules', href: '/admission/rule' },
  { type: 'page', title: 'Academic Calendar', href: '/academics/academic-calendar' },
  { type: 'page', title: 'IQAC', href: '/academics/iqac' },
  { type: 'page', title: 'Photo Gallery', href: '/gallery/photos' },
  { type: 'page', title: 'Video Gallery', href: '/gallery/videos' },
  { type: 'page', title: 'Contact Us', href: '/contact' },
  { type: 'page', title: 'Events', href: '/events' },
  { type: 'page', title: 'Notifications', href: '/notifications' },
  { type: 'page', title: 'Documents', href: '/documents' },
  { type: 'page', title: 'NSS Activities', href: '/activity/nss' },
  { type: 'page', title: 'NCC Activities', href: '/activity/ncc' },
  { type: 'page', title: 'Sports', href: '/activity/games-sports' },
  { type: 'page', title: 'Library', href: '/publication/college-library' },
  { type: 'page', title: 'NAAC SSR Cycle 1', href: '/naac/ssr-1st-cycle/cycle-1-documents' },
  { type: 'page', title: 'NAAC SSR Cycle 2', href: '/naac/ssr-2nd-cycle/cycle-2-documents' },
  { type: 'page', title: 'Green Campus', href: '/campus/green-campus' },
  { type: 'page', title: 'Infrastructure', href: '/campus/infrastructure' },
  { type: 'committee', title: "Women's Cell", href: '/about-us/various-committees/womens-cell' },
  { type: 'committee', title: 'Anti Ragging Committee', href: '/about-us/various-committees/anti-ragging' },
  { type: 'committee', title: 'Grievance Cell', href: '/about-us/various-committees/grievance' },
  { type: 'committee', title: 'Placement Cell', href: '/about-us/various-committees/placement' },
  { type: 'committee', title: 'SC/ST Cell', href: '/about-us/various-committees/sc-st' },
  { type: 'committee', title: 'OBC Cell', href: '/about-us/various-committees/obc' },
  { type: 'committee', title: 'ICC Cell', href: '/about-us/various-committees/icc' },
  { type: 'committee', title: 'Minority Cell', href: '/about-us/various-committees/minority' },
  { type: 'committee', title: 'RUSA', href: '/about-us/various-committees/rusa' },
  ...departments.map(d => ({ type: 'department', title: d.name, href: '/academics/departments' })),
  ...DEPARTMENTS.map(d => ({ type: 'department', title: `${d} Department`, href: '/academics/departments' })),
];

const fuzzyMatch = (query, text) => {
  if (!query || !text) return false;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;
  // Simple fuzzy: all query chars exist in order
  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++;
  }
  return qi === q.length;
};

const GlobalSearch = memo(({ notices = [], events = [] }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const modalRef = useRef(null);

  // Keyboard shortcut: Ctrl+K or /
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName))) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  // Search logic
  const doSearch = useCallback((q) => {
    if (!q || q.length < 2) { setResults([]); return; }

    const dynamicItems = [
      ...notices.map(n => ({ type: 'notice', title: n.text || n.title || '', href: '/notifications' })),
      ...events.map(e => ({ type: 'event', title: e.title || '', href: '/events' })),
    ];

    const allItems = [...STATIC_ITEMS, ...dynamicItems];
    const matched = allItems
      .filter(item => fuzzyMatch(q, item.title))
      .slice(0, 12);

    setResults(matched);
  }, [notices, events]);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 150);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (!open) return null;

  return (
    <>
      <style>{`
        .gs-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); z-index: 999998; animation: gsFadeIn .2s ease; }
        @keyframes gsFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes gsSlideIn { from { opacity: 0; transform: translateY(-20px) scale(0.95); } to { opacity: 1; transform: none; } }
        .gs-modal {
          position: fixed; top: 15%; left: 50%; transform: translateX(-50%);
          width: min(600px, 92vw);
          background: var(--bg-card, #fff);
          border-radius: 16px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.25);
          z-index: 999999;
          overflow: hidden;
          animation: gsSlideIn .25s ease;
          border: 1px solid var(--border-color, #e2e8f0);
        }
        .gs-input-wrap {
          display: flex; align-items: center; gap: 12px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--border-color, #e2e8f0);
        }
        .gs-icon { font-size: 20px; opacity: 0.5; flex-shrink: 0; }
        .gs-input {
          flex: 1; border: none; outline: none;
          font-size: 16px; font-weight: 600;
          background: transparent;
          color: var(--text-primary, #1e293b);
          font-family: 'Inter', sans-serif;
        }
        .gs-input::placeholder { color: var(--text-muted, #94a3b8); }
        .gs-kbd {
          background: var(--overlay-light, rgba(15,35,71,0.06));
          color: var(--text-muted, #94a3b8);
          padding: 2px 8px; border-radius: 6px;
          font-size: 11px; font-weight: 700;
          border: 1px solid var(--border-color, #e2e8f0);
        }
        .gs-results { max-height: 360px; overflow-y: auto; padding: 8px; }
        .gs-item {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 14px; border-radius: 10px;
          text-decoration: none;
          color: var(--text-primary, #1e293b);
          transition: background 0.15s;
        }
        .gs-item:hover, .gs-item:focus { background: var(--overlay-light, rgba(15,35,71,0.06)); }
        .gs-item-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; }
        .gs-item-title { font-size: 14px; font-weight: 600; line-height: 1.3; }
        .gs-item-type { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.6; }
        .gs-empty { padding: 32px; text-align: center; color: var(--text-muted, #94a3b8); font-size: 14px; }
        .gs-hint { padding: 10px 16px; border-top: 1px solid var(--border-color, #e2e8f0); font-size: 11px; color: var(--text-muted, #94a3b8); display: flex; gap: 12px; flex-wrap: wrap; }
      `}</style>
      <div className="gs-overlay" onClick={() => setOpen(false)} />
      <div className="gs-modal" ref={modalRef} role="dialog" aria-label="Search">
        <div className="gs-input-wrap">
          <span className="gs-icon">🔍</span>
          <input
            ref={inputRef}
            className="gs-input"
            type="text"
            placeholder="Search notices, events, departments, pages..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoComplete="off"
          />
          <span className="gs-kbd">ESC</span>
        </div>
        <div className="gs-results">
          {query.length < 2 ? (
            <div className="gs-empty">Type at least 2 characters to search</div>
          ) : results.length === 0 ? (
            <div className="gs-empty">No results found for "{query}"</div>
          ) : (
            results.map((item, i) => {
              const cat = SEARCH_CATEGORIES[item.type] || SEARCH_CATEGORIES.page;
              return (
                <Link
                  key={`${item.type}-${i}`}
                  to={item.href}
                  className="gs-item"
                  onClick={() => setOpen(false)}
                >
                  <div className="gs-item-icon" style={{ background: cat.color + '15', color: cat.color }}>
                    {cat.icon}
                  </div>
                  <div>
                    <div className="gs-item-title">{item.title}</div>
                    <div className="gs-item-type" style={{ color: cat.color }}>{cat.label}</div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
        <div className="gs-hint">
          <span><strong>↵</strong> Select</span>
          <span><strong>↑↓</strong> Navigate</span>
          <span><strong>Esc</strong> Close</span>
          <span><strong>Ctrl+K</strong> Open</span>
        </div>
      </div>
    </>
  );
});

// Search trigger button for navbar
export const SearchButton = memo(({ onClick }) => (
  <>
    <style>{`
      .gs-trigger {
        display: flex; align-items: center; gap: 8px;
        background: var(--overlay-light, rgba(15,35,71,0.06));
        border: 1px solid var(--border-color, #e2e8f0);
        border-radius: 8px; padding: 6px 14px;
        cursor: pointer; font-size: 13px; color: var(--text-muted, #94a3b8);
        font-weight: 600; transition: all 0.2s;
        white-space: nowrap; flex-shrink: 0;
      }
      .gs-trigger:hover { border-color: #f4a023; color: #f4a023; background: rgba(244,160,35,0.06); }
      @media(max-width: 768px) { .gs-trigger span { display: none; } .gs-trigger { padding: 6px 10px; } }
    `}</style>
    <button className="gs-trigger" onClick={onClick} aria-label="Search website">
      🔍 <span>Search</span> <span className="gs-kbd" style={{ marginLeft: 4 }}>Ctrl+K</span>
    </button>
  </>
));

export default GlobalSearch;
