const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html').forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // Fix navigation string for Breakdown button
    html = html.replace(
        /onclick="selectEmployee\('\\$\\{e\.id\\}'\);setEmpDetailTab\('salary'\);window\.location\.href='hr_employees\.html'"/g, 
        'onclick="window.location.href=\\'hr_employees.html?id=${e.id}&tab=salary\\'"'
    );
    
    // In hr_employees.html, add URL parsing logic on load
    if (file === 'hr_employees.html') {
        const initScript = \`
<script>
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const tab = params.get('tab');
    if (id && typeof selectEmployee === 'function') {
        selectEmployee(id);
    }
    if (tab && typeof setEmpDetailTab === 'function') {
        setEmpDetailTab(tab);
    }
});
</script>
\`;
        if (!html.includes('const params = new URLSearchParams')) {
            html = html.replace('</body>', initScript + '\\n</body>');
        }
    }
    
    fs.writeFileSync(p, html);
});
console.log('Patched URL routing for Breakdown button');
