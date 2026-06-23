import fs from 'fs';
import path from 'path';

function findAndReplace(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findAndReplace(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const original = content;

      // Replace <Sparkles with <Shirt
      content = content.replace(/<Sparkles/g, '<Shirt');
      
      // Update imports: Replace Sparkles with Shirt
      // This is a bit tricky if Shirt is already imported, but let's assume it might not be.
      // Easiest is to replace "Sparkles" with "Shirt" inside the lucide-react import.
      content = content.replace(/import\s+\{([^}]*)\bSparkles\b([^}]*)\}\s+from\s+['"]lucide-react['"]/g, 'import { $1Shirt$2 } from "lucide-react"');

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

findAndReplace('c:/myproject/fitcheck/src');
console.log("Done");
