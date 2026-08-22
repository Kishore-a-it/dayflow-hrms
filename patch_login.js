const fs = require('fs');
const path = require('path');

const loginPath = path.join(__dirname, '../frontend/login.html');
let loginHtml = fs.readFileSync(loginPath, 'utf-8');

// Replace handleSignIn
const newHandleSignIn = `
  async function handleSignIn(e){
    e.preventDefault();
    clearBanner('authBanner');
    ['si-email','si-password'].forEach(id=>fieldError(id,''));

    const email = $('si-email').value.trim().toLowerCase();
    const password = $('si-password').value;
    const role = currentRole; // 'employee' or 'hr'

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role })
        });
        const data = await response.json();
        
        if (data.success) {
            window.location.href = data.redirect;
        } else {
            showBanner('authBanner', 'error', data.error || 'Login failed');
        }
    } catch (err) {
        showBanner('authBanner', 'error', 'Network error. Please try again later.');
    }
  }
`;

// Replace handleSignUp
const newHandleSignUp = `
  async function handleSignUp(e){
    e.preventDefault();
    clearBanner('authBanner');
    ['su-empid','su-fullname','su-email','su-password2'].forEach(id=>fieldError(id,''));

    const empId = $('su-empid').value.trim();
    const fullName = $('su-fullname').value.trim();
    const email = $('su-email').value.trim().toLowerCase();
    const password = $('su-password').value;
    const pw2 = $('su-password2').value;
    const role = signupRole;
    const company = selectedCompany ? selectedCompany.id : 'default';

    let ok = true;
    if(!empId){ fieldError('su-empid','Employee ID is required.'); ok=false; }
    if(!fullName){ fieldError('su-fullname','Full name is required.'); ok=false; }
    if(!/^\\S+@\\S+\\.\\S+$/.test(email)){ fieldError('su-email','Enter a valid email address.'); ok=false; }
    if(!pwPasses(password)){ showBanner('authBanner','error','Password does not meet the security requirements below.'); ok=false; }
    if(password !== pw2){ fieldError('su-password2','Passwords do not match.'); ok=false; }
    if(!ok) return;

    try {
        const response = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ empId, fullName, email, password, role, company })
        });
        const data = await response.json();
        
        if (data.success) {
            switchAuthTab('signin');
            showBanner('authBanner', 'success', 'Account created! Please sign in.');
        } else {
            showBanner('authBanner', 'error', data.error || 'Signup failed');
        }
    } catch (err) {
        showBanner('authBanner', 'error', 'Network error. Please try again later.');
    }
  }
`;

loginHtml = loginHtml.replace(/function handleSignIn\(e\)\{[\s\S]*?showView\('view-dashboard'\);\s*\}/, newHandleSignIn.trim());
loginHtml = loginHtml.replace(/function handleSignUp\(e\)\{[\s\S]*?showView\('view-verify'\);\s*\}/, newHandleSignUp.trim());

fs.writeFileSync(loginPath, loginHtml);
console.log('Patched login.html');
