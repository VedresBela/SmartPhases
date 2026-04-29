const fs = require('fs');
const glob = require('glob');

const files = glob.sync('src/**/*.tsx');
let count = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  const org = content;
  
  // Replace big primary buttons
  content = content.replace(/className="[^"]*bg-primary text-primary-foreground[^"]*rounded-[^"]*transition-all[^"]*"/g, (match) => {
    // Keep flex flex-col items-center justify-center related stuff if present
    const flexMatch = match.match(/flex[-a-zA-Z0-9\s]*/g);
    const spacing = match.match(/p[xy]-[0-9]+/g);
    const layout = match.match(/w-full|flex-1/g);
    const textStyle = match.match(/text-[a-z]+|font-[a-z]+/g);
    
    let base = 'className="glass-btn-primary';
    if (flexMatch) base += ' ' + flexMatch.join(' ');
    if (spacing) base += ' ' + spacing.join(' ');
    if (layout) base += ' ' + layout.join(' ');
    if (textStyle) base += ' ' + textStyle.join(' ');
    
    // clean up redundant tags
    base += '"';
    return base;
  });

  if (org !== content) {
    fs.writeFileSync(file, content);
    count++;
    console.log(`Updated ${file}`);
  }
});
console.log(`Updated ${count} files.`);
