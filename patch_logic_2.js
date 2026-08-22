const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');

const newOverrides = `
<script>
    // Overrides for Employee List (Edit/Delete)
    if (typeof saveEmployee === 'function') {
        window.saveEmployee = async function(e, id) {
            e.preventDefault();
            const name = document.getElementById('editName').value;
            const dept = document.getElementById('editDept').value;
            const role = document.getElementById('editRole').value;
            const email = document.getElementById('editEmail').value;
            const phone = document.getElementById('editPhone').value;
            const address = document.getElementById('editAddress').value;
            const dob = document.getElementById('editDob').value;
            const status = document.getElementById('editStatus').value;
            
            try {
                const res = await fetch('http://localhost:3000/api/employees/' + id, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ name, dept, role, email, phone, address, dob, status })
                });
                if (res.ok) {
                    const empsRes = await fetch('http://localhost:3000/api/employees', { credentials: 'include' });
                    const emps = await empsRes.json();
                    localStorage.setItem('adminEmployees', JSON.stringify(emps));
                    if (typeof renderAll === 'function') renderAll();
                    if (typeof renderEmployeeDetail === 'function') renderEmployeeDetail();
                    if (typeof toast === 'function') toast('Changes saved');
                }
            } catch(err) {
                console.error(err);
            }
        };
    }
    
    if (typeof removeEmployee === 'function') {
        window.removeEmployee = async function(id) {
            if (!confirm('Remove this employee?')) return;
            try {
                const res = await fetch('http://localhost:3000/api/employees/' + id, {
                    method: 'DELETE',
                    credentials: 'include'
                });
                if (res.ok) {
                    const empsRes = await fetch('http://localhost:3000/api/employees', { credentials: 'include' });
                    const emps = await empsRes.json();
                    localStorage.setItem('adminEmployees', JSON.stringify(emps));
                    if (typeof selectedEmployeeId !== 'undefined') {
                        selectedEmployeeId = emps.length ? emps[0].id : null;
                    }
                    if (typeof renderAll === 'function') renderAll();
                    if (typeof renderEmployeeDetail === 'function') renderEmployeeDetail();
                    if (typeof renderEmployeeList === 'function') renderEmployeeList();
                    if (typeof toast === 'function') toast('Employee removed');
                }
            } catch(err) {
                console.error(err);
            }
        };
    }

    // Overrides for Calendar
    if (typeof renderCalendar === 'function') {
        // Fetch events securely on load
        window.addEventListener('DOMContentLoaded', async () => {
            try {
                const res = await fetch('http://localhost:3000/api/calendar', { credentials: 'include' });
                if (res.ok) {
                    const events = await res.json();
                    // Some calendars use global \`calendarEvents\`
                    if (typeof calendarEvents !== 'undefined') {
                        // Clear mock and push
                        Object.keys(calendarEvents).forEach(k => delete calendarEvents[k]);
                        Object.assign(calendarEvents, events);
                        renderCalendar();
                    }
                }
            } catch(e) {}
        });
        
        // Also ensure calendar controls actually re-render
        if (typeof changeMonth === 'function') {
            const originalChangeMonth = changeMonth;
            window.changeMonth = function(step) {
                calendarDate.setMonth(calendarDate.getMonth() + step);
                renderCalendar();
            };
        }
    }
</script>
`;

fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html').forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    if (html.includes('</body>')) {
        html = html.replace('</body>', newOverrides + '\n</body>');
        fs.writeFileSync(p, html);
    }
});
console.log('Patched edit, delete and calendar logic');
