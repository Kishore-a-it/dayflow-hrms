const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html')).forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // Replace API endpoint
    html = html.replace(/fetch\('\/api\//g, "fetch('http://localhost:3000/api/");
    
    // Add credentials config
    // 1. Where fetch has options
    html = html.replace(/fetch\('http:\/\/localhost:3000\/api\/([^']+)',\s*\{/g, "fetch('http://localhost:3000/api/$1', { credentials: 'include',");
    
    // 2. Where fetch has no options (e.g. fetch('/api/employees'))
    html = html.replace(/fetch\('http:\/\/localhost:3000\/api\/([^']+)'\)/g, "fetch('http://localhost:3000/api/$1', { credentials: 'include' })");
    
    fs.writeFileSync(p, html);
});
console.log('Patched frontend fetch URLs and credentials');
