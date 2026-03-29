// src/utils/backup.js
// 🛡️ Backup & Security Engineer — Auto-Backup System
// Exports all Firestore collections to JSON for local backup

import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

const BACKUP_KEY = 'gnc_firestore_backup';
const BACKUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

// Collections to backup
const COLLECTIONS = [
  'notices', 'events', 'gallery', 'slider',
  'faculty', 'regulations', 'collegeDocs',
  'generalDocs', 'eventReports', 'activityLog'
];

/**
 * Export all Firestore collections to a JSON object
 */
export async function exportAllCollections() {
  const backup = {
    timestamp: new Date().toISOString(),
    version: '1.0',
    collections: {}
  };

  for (const col of COLLECTIONS) {
    try {
      const snapshot = await getDocs(collection(db, col));
      backup.collections[col] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (err) {
      console.warn(`⚠️ Backup skip: ${col} — ${err.message}`);
      backup.collections[col] = [];
    }
  }

  return backup;
}

/**
 * Download backup as .json file
 */
export function downloadBackupJSON(backup) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gnc-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Save backup to localStorage (auto-backup)
 */
export function saveBackupToLocal(backup) {
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));
    localStorage.setItem(`${BACKUP_KEY}_time`, Date.now().toString());
    return true;
  } catch (e) {
    console.error('❌ Backup save failed (storage full?):', e.message);
    return false;
  }
}

/**
 * Check if 24hr auto-backup is due
 */
export function isBackupDue() {
  const last = parseInt(localStorage.getItem(`${BACKUP_KEY}_time`) || '0', 10);
  return Date.now() - last > BACKUP_INTERVAL;
}

/**
 * Get last backup from localStorage
 */
export function getLocalBackup() {
  try {
    const raw = localStorage.getItem(BACKUP_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

/**
 * Run auto-backup if due (call from AdminPanel on mount)
 */
export async function runAutoBackupIfDue() {
  if (!isBackupDue()) return false;
  try {
    const data = await exportAllCollections();
    saveBackupToLocal(data);
    console.log('✅ Auto-backup completed:', data.timestamp);
    return true;
  } catch (e) {
    console.error('❌ Auto-backup failed:', e);
    return false;
  }
}
