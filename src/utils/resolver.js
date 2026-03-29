// src/utils/resolver.js
// 🚀 UNIVERSAL ASSET RESOLVER (Vite + Google Drive + External)

/**
 * Resolves any image/file URL.
 * 1. Converts Google Drive sharing links to direct high-res images.
 * 2. Prepends Vite BASE_URL to local public folder paths (e.g. 'images/logo.png').
 * 3. Handles absolute URLs (http/https) correctly.
 */
export const resolveUrl = (url) => {
  if (!url) return '';

  // 1. Handle Absolute/External URLs
  if (url.startsWith('http')) {
    // 🛡️ Google Drive Smart Resolver (Converts 'view' or 'preview' to direct 'lh3' image)
    if (url.includes('drive.google.com')) {
      const id = url.match(/[-\w]{25,}/);
      if (id) {
        // High-res direct link (Better than uc?id=)
        return `https://lh3.googleusercontent.com/d/${id[0]}`;
      }
    }
    return url;
  }

  // 2. Handle Base64 or Data URLs
  if (url.startsWith('data:')) return url;

  // 3. Handle Public Folder Paths (Relative to root)
  // 🛡️ FIX: Remove "public/" or "/public/" prefix if user accidentally included it
  let clean = url.startsWith('/') ? url.slice(1) : url;
  if (clean.toLowerCase().startsWith('public/')) {
    clean = clean.slice(7);
  }

  // Base URL from Vite (e.g. '/gncollege-website/')
  let base = (import.meta.env.BASE_URL || '/');
  if (!base.endsWith('/')) base += '/';

  return `${base}${clean}`;
};
