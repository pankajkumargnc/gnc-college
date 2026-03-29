// src/components/admin/tabs/BackupTab.jsx
// 🛡️ Enhanced with Auto-Backup Status + Error Log Viewer
import { useState, useRef, useEffect } from 'react';
import { db } from "../../../firebase";
import {
  collection, getDocs, doc, getDoc,
  addDoc, setDoc, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { T, NAVY, GOLD } from '../AdminShared';
import { isBackupDue, getLocalBackup, runAutoBackupIfDue } from '../../../utils/backup';
import { getErrorLogs, getErrorSummary, clearErrorLogs } from '../../../utils/errorLogger';

export default function BackupTab({ logAct }) {
  const [loading, setLoading] = useState(false);
  const [restoreFile, setRestoreFile] = useState(null);
  const [backupMeta, setBackupMeta] = useState(null);
  const [autoStatus, setAutoStatus] = useState(null);
  const [errorLogs, setErrorLogs] = useState([]);
  const [errorSummary, setErrorSummary] = useState(null);
  const [showLogs, setShowLogs] = useState(false);
  const fileRef = useRef(null);

  // Auto-backup on mount + load error logs
  useEffect(() => {
    const local = getLocalBackup();
    if (local) {
      setAutoStatus({ time: local.timestamp, collections: Object.keys(local.collections || {}).length });
    }
    setErrorLogs(getErrorLogs());
    setErrorSummary(getErrorSummary());

    // Run auto if due
    runAutoBackupIfDue().then(ran => {
      if (ran) {
        toast.success('✅ Auto-backup completed!');
        const fresh = getLocalBackup();
        if (fresh) setAutoStatus({ time: fresh.timestamp, collections: Object.keys(fresh.collections || {}).length });
      }
    });
  }, []);

  // ── Download backup ──
  const handleBackup = async () => {
    setLoading(true);
    try {
      const cols = [
        'notices', 'announcements', 'events', 'gallery', 'pdfReports',
        'pages', 'faculties', 'placements', 'sliderSlides', 'alerts', 'adminLogs',
      ];
      const backup = {
        _meta: { version: '11.0', date: new Date().toISOString(), college: 'GNC Dhanbad' },
      };

      const [nb, yt, dr, site, contact] = await Promise.all([
        getDoc(doc(db, 'settings', 'navbar')),
        getDoc(doc(db, 'settings', 'youtube')),
        getDoc(doc(db, 'settings', 'drive')),
        getDoc(doc(db, 'settings', 'site')),
        getDoc(doc(db, 'settings', 'contact')),
      ]);
      if (nb.exists())      backup.navbar   = nb.data();
      if (yt.exists())      backup.youtube  = yt.data();
      if (dr.exists())      backup.drive    = dr.data();
      if (site.exists())    backup.site     = site.data();
      if (contact.exists()) backup.contact  = contact.data();

      for (const col of cols) {
        const snap = await getDocs(collection(db, col));
        backup[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }

      const totalDocs = cols.reduce((n, c) => n + (backup[c]?.length || 0), 0);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `GNC_Backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();

      setBackupMeta({ date: new Date().toLocaleString('en-IN'), docs: totalDocs, cols: cols.length });
      toast.success('✅ Backup downloaded!');
      logAct?.('add', 'Full backup created', 'backup');
    } catch (e) {
      toast.error(e.message);
    }
    setLoading(false);
  };

  // ── Restore ──
  const handleRestore = async () => {
    if (!restoreFile || !window.confirm('⚠️ This will ERASE ALL data. Are you 100% sure?')) return;
    setLoading(true);
    try {
      const text = await restoreFile.text();
      const data = JSON.parse(text);
      const cols = [
        'notices', 'announcements', 'events', 'gallery', 'pdfReports',
        'pages', 'faculties', 'placements', 'sliderSlides', 'alerts',
      ];
      for (const col of cols) {
        if (!data[col]) continue;
        const existing = await getDocs(collection(db, col));
        const b1 = writeBatch(db);
        existing.forEach(d => b1.delete(d.ref));
        await b1.commit();
        const b2 = writeBatch(db);
        data[col].forEach(({ id, ...d }) => b2.set(doc(collection(db, col)), d));
        await b2.commit();
      }
      if (data.navbar)   await setDoc(doc(db, 'settings', 'navbar'),   data.navbar);
      if (data.youtube)  await setDoc(doc(db, 'settings', 'youtube'),  data.youtube);
      if (data.drive)    await setDoc(doc(db, 'settings', 'drive'),    data.drive);
      if (data.site)     await setDoc(doc(db, 'settings', 'site'),     data.site);
      if (data.contact)  await setDoc(doc(db, 'settings', 'contact'),  data.contact);

      toast.success('✅ Database restored successfully!');
      logAct?.('update', 'Full restore from backup', 'backup');
      setRestoreFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (e) {
      toast.error('Restore failed: ' + e.message);
    }
    setLoading(false);
  };

  const sevColors = { critical: '#dc2626', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };

  return (
    <div className="fade-up">
      <p className="asec">💾 Backup, Restore & System Health</p>
      <p className="asub">Full database management + error monitoring dashboard</p>

      {/* ── Auto-Backup Status ── */}
      <div className="card" style={{ borderTop: '3px solid #8b5cf6' }}>
        <div className="actitle">🤖 Auto-Backup Status</div>
        {autoStatus ? (
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '10px 16px', fontSize: 13, flex: 1, minWidth: 200 }}>
              <strong style={{ color: '#166534' }}>✅ Last Auto-Backup:</strong>
              <span style={{ color: '#166534', marginLeft: 8 }}>{new Date(autoStatus.time).toLocaleString('en-IN')}</span>
              <span style={{ color: '#64748b', marginLeft: 8 }}>({autoStatus.collections} collections)</span>
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              {isBackupDue() ? '🟡 Next backup due' : '🟢 Up to date (24hr cycle)'}
            </div>
          </div>
        ) : (
          <div style={{ color: '#94a3b8', fontSize: 13 }}>No auto-backup found yet. Will trigger on next admin visit.</div>
        )}
      </div>

      {/* ── Download Backup ── */}
      <div className="card" style={{ borderTop: `3px solid ${T.green}` }}>
        <div className="actitle">⬇️ Download Full Backup</div>
        <p style={{ color: T.t2, marginBottom: 16, fontSize: 14, lineHeight: 1.7 }}>
          Includes all collections + settings (navbar, youtube, drive, site, contact)
        </p>
        {backupMeta && (
          <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: 13 }}>
            <strong style={{ color: '#166534' }}>✅ Last backup:</strong>
            <span style={{ color: '#166534', marginLeft: 8 }}>{backupMeta.date} — {backupMeta.docs} documents across {backupMeta.cols} collections</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="abtn abtn-green" onClick={handleBackup} disabled={loading}>
            {loading ? '⏳ Preparing...' : '⬇️ Download JSON Backup'}
          </button>
          <span style={{ fontSize: 12, color: T.t3 }}>File: GNC_Backup_YYYY-MM-DD.json</span>
        </div>
      </div>

      {/* ── Error Log Viewer ── */}
      <div className="card" style={{ borderTop: '3px solid #f59e0b' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div className="actitle" style={{ margin: 0 }}>📋 Error & System Logs</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {errorSummary && (
              <>
                {errorSummary.critical > 0 && <span style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 800 }}>🔴 {errorSummary.critical} Critical</span>}
                {errorSummary.errors > 0 && <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 800 }}>🟡 {errorSummary.errors} Errors</span>}
                <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 800 }}>{errorSummary.total} Total</span>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <button className="abtn" onClick={() => { setShowLogs(!showLogs); setErrorLogs(getErrorLogs()); }} style={{ background: '#f1f5f9', color: NAVY, border: 'none', fontSize: 13 }}>
            {showLogs ? '🔼 Hide Logs' : '🔽 Show Logs'}
          </button>
          {errorLogs.length > 0 && (
            <button className="abtn" onClick={() => { clearErrorLogs(); setErrorLogs([]); setErrorSummary(getErrorSummary()); toast.success('Logs cleared'); }} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', fontSize: 13 }}>
              🗑️ Clear All
            </button>
          )}
        </div>

        {showLogs && (
          <div style={{ maxHeight: 400, overflowY: 'auto', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            {errorLogs.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>✅ No errors logged. System healthy!</div>
            ) : errorLogs.slice(0, 50).map((log, i) => (
              <div key={log.id || i} style={{ padding: '10px 16px', borderBottom: '1px solid #f1f5f9', fontSize: 12, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ background: sevColors[log.severity] || '#64748b', color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 900, flexShrink: 0, textTransform: 'uppercase' }}>
                  {log.severity}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: NAVY }}>{log.source}</div>
                  <div style={{ color: '#64748b', marginTop: 2, wordBreak: 'break-word' }}>{log.message}</div>
                </div>
                <div style={{ color: '#94a3b8', fontSize: 10, flexShrink: 0, whiteSpace: 'nowrap' }}>
                  {new Date(log.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Restore ── */}
      <div className="card" style={{ borderTop: `3px solid ${T.red}` }}>
        <div className="actitle" style={{ color: T.red }}>🔥 Restore from Backup</div>
        <div style={{ background: '#fee2e2', border: '1.5px solid #fecaca', borderRadius: 12, padding: '14px 18px', marginBottom: 20 }}>
          <div style={{ fontWeight: 900, color: T.red, marginBottom: 6 }}>⚠️ DANGER ZONE</div>
          <p style={{ color: '#b91c1c', margin: 0, fontSize: 13, lineHeight: 1.6 }}>
            This will <strong>COMPLETELY ERASE</strong> all current data and replace with backup file.
            This action <strong>cannot be undone</strong>.
          </p>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label className="alabel">Select JSON Backup File</label>
          <input ref={fileRef} type="file" accept=".json" className="ainp" onChange={e => setRestoreFile(e.target.files[0])} />
          {restoreFile && (
            <div style={{ fontSize: 12, color: T.t3, marginTop: 6 }}>
              Selected: <strong>{restoreFile.name}</strong> ({(restoreFile.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>
        <button className="abtn abtn-red" style={{ background: T.red, color: '#fff', border: 'none' }} onClick={handleRestore} disabled={loading || !restoreFile}>
          {loading ? '⏳ Restoring...' : '🔥 Restore Database'}
        </button>
      </div>

      {/* ── Tips ── */}
      <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: 12, padding: '16px 20px' }}>
        <div style={{ fontWeight: 800, color: '#92400e', marginBottom: 10, fontSize: 14 }}>💡 Best Practices</div>
        <ul style={{ margin: 0, padding: '0 0 0 18px', color: '#78350f', fontSize: 13, lineHeight: 1.9 }}>
          <li>Auto-backup har 24 ghante mein localStorage mein save hota hai</li>
          <li>Manual backup download karein before any major changes</li>
          <li>Error logs mein Drive quota aur Firebase errors track hote hain</li>
          <li>Restore sirf emergency mein use karein</li>
        </ul>
      </div>
    </div>
  );
}
