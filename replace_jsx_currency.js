import fs from 'fs';

function replaceInFile(filepath, replacements) {
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;
  for (const [search, replace] of replacements) {
    // using split join for global literal replace
    content = content.split(search).join(replace);
  }
  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Updated ${filepath}`);
  }
}

// wardrobe
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/wardrobe/page.tsx', [
  ['${item.purchase_price}', '₹{item.purchase_price}'],
  ['Purchase Price ($)', 'Purchase Price (₹)'],
]);

// stylist
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/stylist/page.tsx', [
  ['${profile.budget_min} — ${profile.budget_max}', '₹{profile.budget_min} — ₹{profile.budget_max}'],
]);

// profile
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/profile/page.tsx', [
  ['Min Outfit Budget ($)', 'Min Outfit Budget (₹)'],
  ['Max Outfit Budget ($)', 'Max Outfit Budget (₹)'],
]);

// outfits
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/outfits/page.tsx', [
  ['${item.price}', '₹{item.price}'],
  ['${outfit.budget_used}', '₹{outfit.budget_used}'],
]);

// onboarding
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/onboarding/page.tsx', [
  ['Approximate Item Budget ($)', 'Approximate Item Budget (₹)'],
  ['${onboardingData.budgetMin} — ${onboardingData.budgetMax}', '₹{onboardingData.budgetMin} — ₹{onboardingData.budgetMax}'],
]);

// gallery
replaceInFile('c:/myproject/fitcheck/src/app/(dashboard)/gallery/page.tsx', [
  ['${item.price}', '₹{item.price}'],
  ['${post.outfits.budget_used}', '₹{post.outfits.budget_used}'],
]);

console.log("Done literal replacements");
