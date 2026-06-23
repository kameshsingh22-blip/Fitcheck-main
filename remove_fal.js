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

      content = content.replace(/Fal AI/g, 'Hugging Face');
      content = content.replace(/Fal\.ai/g, 'Hugging Face');
      content = content.replace(/fal ai/gi, 'hugging face');

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Replaced Fal AI in ${fullPath}`);
      }
    }
  }
}

findAndReplace('c:/myproject/fitcheck/src');
console.log("Done");
