import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGE_DIR = path.join(__dirname, '../images');
const SRC_DIR = path.join(__dirname, '../src');

function walk(dir, fileCallback) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath, fileCallback);
    } else {
      fileCallback(fullPath);
    }
  }
}

async function run() {
  const imagesToOptimize = [];
  
  walk(IMAGE_DIR, (fullPath) => {
    const ext = path.extname(fullPath).toLowerCase();
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      const stats = fs.statSync(fullPath);
      const sizeMB = stats.size / (1024 * 1024);
      if (sizeMB > 0.5) { // Any image > 500KB
        imagesToOptimize.push({ fullPath, ext, sizeMB, name: path.basename(fullPath, ext) });
      }
    }
  });

  console.log(`Found ${imagesToOptimize.length} images to optimize (> 500KB).`);

  for (const img of imagesToOptimize) {
    const newFileName = `${img.name}.webp`;
    const newFilePath = path.join(path.dirname(img.fullPath), newFileName);
    console.log(`Optimizing: ${path.basename(img.fullPath)} (${img.sizeMB.toFixed(2)} MB) -> ${newFileName}`);
    
    try {
      await sharp(img.fullPath)
        .resize({ width: 1920, withoutEnlargement: true }) // Never upscale, max width 1920
        .webp({ quality: 80 })
        .toFile(newFilePath);
      
      const newSize = fs.statSync(newFilePath).size / (1024 * 1024);
      console.log(` ✅ Done. New size: ${newSize.toFixed(2)} MB`);
      
      // Delete original
      fs.unlinkSync(img.fullPath);

      // Now update codebase references
      walk(SRC_DIR, (srcFile) => {
        if (['.js', '.jsx', '.json', '.css'].includes(path.extname(srcFile))) {
          let content = fs.readFileSync(srcFile, 'utf8');
          const oldRef = img.name + img.ext;
          const oldRef2 = img.name + img.ext.toUpperCase();
          if (content.includes(oldRef) || content.includes(oldRef2)) {
            // Use regex for case insensitive match
            const regex = new RegExp(`(?<=/|'|"|\`)${img.name}\\.(jpg|jpeg|png)`, 'gi');
            content = content.replace(regex, `${img.name}.webp`);
            fs.writeFileSync(srcFile, content, 'utf8');
            console.log(`   ✏️ Updated reference in ${path.relative(SRC_DIR, srcFile)}`);
          }
        }
      });
    } catch (err) {
      console.error(` ❌ Error optimizing ${img.fullPath}:`, err);
    }
  }
  
  console.log('Done!');
}

run();
