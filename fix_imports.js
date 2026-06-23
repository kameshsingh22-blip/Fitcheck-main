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

      // Deduplicate Shirt imports inside lucide-react import
      content = content.replace(/import\s+\{([^}]+)\}\s+from\s+['"]lucide-react['"]/g, (match, imports) => {
        const parts = imports.split(',').map(s => s.trim()).filter(s => s.length > 0);
        const unique = [...new Set(parts)];
        return `import { ${unique.join(', ')} } from "lucide-react"`;
      });

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Fixed duplicates in ${fullPath}`);
      }
    }
  }
}

findAndReplace('c:/myproject/fitcheck/src');
console.log("Done");
