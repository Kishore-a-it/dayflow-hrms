const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');
const files = fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html');

const authCheckScript = `
<script>
    // Authentication check
    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const res = await fetch('/api/auth/me');
            if (!res.ok) {
                window.location.href = 'login.html';
                return;
            }
            const user = await res.json();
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
</script>
`;

files.forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // insert right before closing </body>
    if (html.includes('</body>')) {
        html = html.replace('</body>', authCheckScript + '\n</body>');
    } else {
        html += authCheckScript;
    }
    
    fs.writeFileSync(p, html);
    console.log('Patched auth in', file);
});
