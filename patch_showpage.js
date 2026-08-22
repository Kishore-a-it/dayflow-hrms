const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html').forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // Replace leftover showPage inside javascript strings
    html = html.replace(/showPage\('employees'\)/g, "window.location.href='hr_employees.html'");
    // Some employee pages might have showPage calls in JS strings? Let's fix them all safely
    html = html.replace(/showPage\('([^']+)'\)/g, (match, p1) => {
        if (p1 === 'logout') return "logout()";
        const prefix = file.startsWith('hr_') ? 'hr_' : 'emp_';
        return `window.location.href='${prefix}${p1}.html'`;
    });
    
    fs.writeFileSync(p, html);
});
console.log('Patched leftover showPage strings in JS');
