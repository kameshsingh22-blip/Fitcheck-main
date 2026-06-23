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

      // Remove <Sparkles ... />
      content = content.replace(/\s*<Sparkles[^>]*\/>/g, '');
      
      // Remove Sparkles from imports
      content = content.replace(/,\s*Sparkles\b/g, '');
      content = content.replace(/\bSparkles\s*,/g, '');
      content = content.replace(/\{\s*Sparkles\s*\}/g, '{}');
      
      // Clean up empty imports like import {} from 'lucide-react'
      content = content.replace(/import\s*\{\s*\}\s*from\s*['"]lucide-react['"];?\n?/g, '');

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

findAndReplace('c:/myproject/fitcheck/src');
console.log("Done");
