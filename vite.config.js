import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import viteCompression from "vite-plugin-compression";

// GNC College — Optimized Vite Config v8 (Ultra Pro Max / Compression)
// ✅ v7: Added pdfjs-dist worker support 
// ✅ v8: Added Brotli & Gzip compression for 90+ PageSpeed
export default defineConfig({
  base: "/gncollege-website/",
  plugins: [
    react(),
    viteCompression({ algorithm: 'gzip', ext: '.gz' }),
    viteCompression({ algorithm: 'brotliCompress', ext: '.br' })
  ],

  build: {
    outDir: "dist",
    sourcemap: false,
    minify: "terser",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Firebase
          "firebase-app"  : ["firebase/app"],
          "firebase-auth" : ["firebase/auth"],
          "firebase-db"   : ["firebase/firestore"],
          "firebase-store": ["firebase/storage"],
          // Editor (lazy — only admin needs it)
          "jodit": ["jodit-react"],
        },
        // Asset naming for long-term caching
        assetFileNames : "assets/[name]-[hash][extname]",
        chunkFileNames : "assets/[name]-[hash].js",
        entryFileNames : "assets/[name]-[hash].js",
      },
    },
  },

  // ✅ CRITICAL: Tell Vite how to handle Web Worker files
  worker: {
    format: "es",
  },

  // Dev server
  server: {
    port: 3000,
    open: false,
  },

  // CSS
  css: {
    devSourcemap: false,
  },

  // ✅ CRITICAL: Include pdfjs worker so ?url import resolves correctly
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "pdfjs-dist/build/pdf.worker.min.mjs",
    ],
    exclude: ["jodit-react"],
  },
});