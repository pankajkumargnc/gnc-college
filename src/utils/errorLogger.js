// src/utils/errorLogger.js
// 🛡️ Error Logging & Monitoring System
// Tracks Drive quota errors, connection failures, and notifies admin

const ERROR_LOG_KEY = 'gnc_error_log';
const MAX_LOG_ENTRIES = 100;

/**
 * Error severity levels
 */
export const SEVERITY = {
  INFO: 'info',
  WARN: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
};

/**
 * Log an error to localStorage
 */
export function logError(source, message, severity = SEVERITY.ERROR, meta = {}) {
  const entry = {
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    source,
    message,
    severity,
    meta,
    userAgent: navigator.userAgent?.slice(0, 100)
  };

  try {
    const logs = getErrorLogs();
    logs.unshift(entry);
    // Keep only last MAX_LOG_ENTRIES
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(logs.slice(0, MAX_LOG_ENTRIES)));
  } catch (e) {
    console.error('Failed to save error log:', e);
  }

  // Console output with colors
  const colors = {
    info: '#3b82f6',
    warning: '#f59e0b',
    error: '#ef4444',
    critical: '#dc2626'
  };
  console.log(
    `%c[${severity.toUpperCase()}] ${source}: ${message}`,
    `color: ${colors[severity] || '#64748b'}; font-weight: bold;`
  );

  return entry;
}

/**
 * Get all stored error logs
 */
export function getErrorLogs() {
  try {
    return JSON.parse(localStorage.getItem(ERROR_LOG_KEY) || '[]');
  } catch { return []; }
}

/**
 * Clear error logs
 */
export function clearErrorLogs() {
  localStorage.removeItem(ERROR_LOG_KEY);
}

/**
 * Monitor Google Drive API responses for quota errors
 */
export function checkDriveResponse(response, context = 'Drive API') {
  if (!response.ok) {
    if (response.status === 403) {
      logError(context, 'Google Drive API quota exceeded! Daily limit reached.', SEVERITY.CRITICAL, {
        status: response.status,
        statusText: response.statusText
      });
      return { error: true, type: 'quota', message: 'Drive API quota exceeded. Try again tomorrow.' };
    }
    if (response.status === 401) {
      logError(context, 'API Key invalid or expired.', SEVERITY.CRITICAL, { status: 401 });
      return { error: true, type: 'auth', message: 'API Key invalid. Check .env configuration.' };
    }
    if (response.status >= 500) {
      logError(context, 'Google Drive server error.', SEVERITY.ERROR, { status: response.status });
      return { error: true, type: 'server', message: 'Google servers temporarily unavailable.' };
    }
  }
  return { error: false };
}

/**
 * Monitor network connectivity
 */
export function setupConnectivityMonitor(onOffline, onOnline) {
  const handleOffline = () => {
    logError('Network', 'Internet connection lost!', SEVERITY.CRITICAL);
    onOffline?.();
  };
  const handleOnline = () => {
    logError('Network', 'Internet connection restored.', SEVERITY.INFO);
    onOnline?.();
  };

  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);

  return () => {
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('online', handleOnline);
  };
}

/**
 * Monitor Firebase connection errors
 */
export function logFirebaseError(operation, error) {
  const isQuota = error?.code === 'resource-exhausted';
  const isPermission = error?.code === 'permission-denied';
  const isUnavailable = error?.code === 'unavailable';

  if (isQuota) {
    logError('Firebase', `Quota exhausted during ${operation}`, SEVERITY.CRITICAL, { code: error.code });
  } else if (isPermission) {
    logError('Firebase', `Permission denied: ${operation}`, SEVERITY.CRITICAL, { code: error.code });
  } else if (isUnavailable) {
    logError('Firebase', `Service unavailable: ${operation}`, SEVERITY.ERROR, { code: error.code });
  } else {
    logError('Firebase', `Error in ${operation}: ${error.message}`, SEVERITY.ERROR, { code: error?.code });
  }
}

/**
 * Get error summary for admin dashboard
 */
export function getErrorSummary() {
  const logs = getErrorLogs();
  const last24h = logs.filter(l => Date.now() - new Date(l.timestamp).getTime() < 86400000);
  
  return {
    total: logs.length,
    last24h: last24h.length,
    critical: last24h.filter(l => l.severity === SEVERITY.CRITICAL).length,
    errors: last24h.filter(l => l.severity === SEVERITY.ERROR).length,
    warnings: last24h.filter(l => l.severity === SEVERITY.WARN).length,
    lastError: logs[0] || null
  };
}
