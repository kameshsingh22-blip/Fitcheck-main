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

      // In groq.ts and route.ts: Budget: $${budget}
      content = content.replace(/\$\$\{/g, '₹${');
      
      // In page.tsx: $0 and $19
      content = content.replace(/\$([0-9]+)/g, '₹$1');

      // In wardrobe/page.tsx: ${estimatedValue} USD and ${selectedItem...} USD
      // Note: in JSX it's written as `${estimatedValue}` where $ is literal.
      content = content.replace(/\$\{/g, (match, offset, fullString) => {
        // If it's inside a template literal (``), ${ is interpolation, leave it.
        // We can check if it's in a template literal roughly by counting backticks, but safer is just replacing the exact strings.
        return match; 
      });

      // Let's just do exact string replacements for the wardrobe page to be safe:
      content = content.replace(/\$\{estimatedValue\} USD/g, '₹{estimatedValue} INR');
      content = content.replace(/\$\{selectedItem\.purchase_price \|\| '0'\} USD/g, '₹{selectedItem.purchase_price || \'0\'} INR');

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated currency in ${fullPath}`);
      }
    }
  }
}

findAndReplace('c:/myproject/fitcheck/src');
console.log("Done");
