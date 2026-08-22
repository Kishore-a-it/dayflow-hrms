const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

const patchContent = `
    if (typeof applyEmployeeLeave === 'function') {
        window.applyEmployeeLeave = async function(e) {
            e.preventDefault();
            const fromDate = document.getElementById('employeeLeaveFrom').value;
            const toDate = document.getElementById('employeeLeaveTo').value;
            const type = document.getElementById('employeeLeaveType').value;
            const remarks = document.getElementById('employeeLeaveRemarks').value;
            
            try {
                const res = await fetch('/api/leaves', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type, fromDate, toDate, remarks })
                });
                if (res.ok) {
                    const leavesRes = await fetch('/api/leaves');
                    const leaves = await leavesRes.json();
                    localStorage.setItem('adminLeaves', JSON.stringify(leaves));
                    e.target.reset();
                    if (typeof renderEmployeeLeaves === 'function') renderEmployeeLeaves();
                    if (typeof toast === 'function') toast('Leave request submitted');
                }
            } catch(err) {
                console.error(err);
            }
        };
    }
    
    if (typeof decideLeave === 'function') {
        window.decideLeave = async function(id, decision) {
            const commentBox = document.getElementById('comment-' + id);
            const comment = commentBox ? commentBox.value : '';
            
            try {
                const res = await fetch('/api/leaves/' + id, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: decision, comment })
                });
                if (res.ok) {
                    const leavesRes = await fetch('/api/leaves');
                    const leaves = await leavesRes.json();
                    localStorage.setItem('adminLeaves', JSON.stringify(leaves));
                    if (typeof renderLeave === 'function') renderLeave();
                    if (typeof toast === 'function') toast('Time off request ' + decision.toLowerCase());
                }
            } catch(err) {
                console.error(err);
            }
        };
    }
`;

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html').forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // insert into the <script> block at the end (before </script>\n</body>)
    if (html.includes('</script>\n</body>')) {
        html = html.replace('</script>\n</body>', patchContent + '\n</script>\n</body>');
        fs.writeFileSync(p, html);
    }
});
console.log('Patched leaves logic');
