const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

const newAuthCheckScript = `
    // Authentication check
    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const res = await fetch('/api/auth/me');
            if (!res.ok) {
                window.location.href = 'login.html';
                return;
            }
            const user = await res.json();
            
            // Check role
            const pathname = window.location.pathname;
            const filename = pathname.substring(pathname.lastIndexOf('/') + 1);
            if (user.role === 'employee' && filename.startsWith('hr_')) {
                window.location.href = 'emp_dashboard.html';
                return;
            }
            if (user.role === 'hr' && filename.startsWith('emp_')) {
                window.location.href = 'hr_dashboard.html';
                return;
            }

            // Try to populate generic profile info if elements exist
            const profileName = document.getElementById('profileName');
            if (profileName) profileName.textContent = user.fullName;
            
            const welcomeHeader = document.querySelector('.welcome h2');
            if (welcomeHeader) welcomeHeader.textContent = \`Good Morning, \${user.fullName.split(' ')[0]}!\`;
            
            const profileAvatarName = document.querySelector('.profile strong');
            if (profileAvatarName) profileAvatarName.textContent = user.fullName;
            
            const avatarChars = document.querySelectorAll('.avatar');
            avatarChars.forEach(el => {
                if (el.textContent.length === 1 && user.fullName) {
                    el.textContent = user.fullName.charAt(0).toUpperCase();
                }
            });
            
            // Store globally for other scripts
            window.currentUser = user;
        } catch (e) {
            console.error(e);
        }
    });

    // Replace logout function globally
    window.logout = async function() {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = 'login.html';
    };
`;

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html').forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // Replace the old auth check script with the new one
    html = html.replace(/\/\/ Authentication check[\s\S]*?window\.location\.href = 'login\.html';\n    };/m, newAuthCheckScript.trim());
    
    fs.writeFileSync(p, html);
});
console.log('Role authorization injected');
