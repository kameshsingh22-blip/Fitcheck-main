const fs = require('fs');
const path = require('path');

const filesToFix = [
  'src/app/(dashboard)/layout.tsx',
  'src/app/(dashboard)/outfits/page.tsx',
  'src/app/(dashboard)/wardrobe/page.tsx',
  'src/app/(dashboard)/tryon/page.tsx',
  'src/app/(dashboard)/stylist/page.tsx',
  'src/app/page.tsx'
];

filesToFix.forEach(relPath => {
  const fullPath = path.join(__dirname, relPath);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf-8');
    
    // Replace "Shirt, \n Shirt," or "Shirt,\n  Shirt,"
    content = content.replace(/Shirt,\s*Shirt,/g, 'Shirt,');
    content = content.replace(/Shirt, \s*Shirt,/g, 'Shirt,');
    
    // If it's inline like { Shirt, Shirt }
    content = content.replace(/Shirt,\s*Shirt/g, 'Shirt');

    fs.writeFileSync(fullPath, content);
    console.log(`Fixed ${relPath}`);
  }
});
