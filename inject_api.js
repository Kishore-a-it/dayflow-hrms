const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, '../frontend');
const files = fs.readdirSync(frontendDir).filter(f => f.endsWith('.html') && f !== 'login.html');

const fetchOverrides = `
<script>
    // Intercept data loading with API calls
    window.addEventListener('DOMContentLoaded', async () => {
        try {
            const empRes = await fetch('/api/employees');
            if (empRes.ok) {
                const emps = await empRes.json();
                if (emps.length > 0) {
                    localStorage.setItem('adminEmployees', JSON.stringify(emps));
                }
            }

            const attRes = await fetch('/api/attendance');
            if (attRes.ok) {
                const atts = await attRes.json();
                localStorage.setItem('attendanceData', JSON.stringify(atts));
            }

            const leaveRes = await fetch('/api/leaves');
            if (leaveRes.ok) {
                const leaves = await leaveRes.json();
                localStorage.setItem('adminLeaves', JSON.stringify(leaves));
            }
            
            // Re-render things that depend on this
            if (typeof renderEmployeeList === 'function') renderEmployeeList();
            if (typeof renderSelfCheck === 'function') renderSelfCheck();
            if (typeof renderLeave === 'function') renderLeave();
        } catch(e) {}
    });

    // Override addEmployee
    if (typeof addEmployee === 'function') {
        const originalAddEmployee = addEmployee;
        window.addEmployee = async function(e) {
            e.preventDefault();
            const name = document.getElementById('newEmpName').value;
            const dept = document.getElementById('newEmpDept').value;
            const role = document.getElementById('newEmpRole').value;
            const email = document.getElementById('newEmpEmail').value;
            const phone = document.getElementById('newEmpPhone').value;
            const wage = document.getElementById('newEmpWage').value;
            
            try {
                const res = await fetch('/api/employees', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, dept, role, email, phone, wage })
                });
                if (res.ok) {
                    const empsRes = await fetch('/api/employees');
                    const emps = await empsRes.json();
                    localStorage.setItem('adminEmployees', JSON.stringify(emps));
                    e.target.reset();
                    e.target.style.display='none';
                    if (typeof renderAll === 'function') renderAll();
                    if (typeof toast === 'function') toast('Employee added to database');
                }
            } catch(err) {
                console.error(err);
            }
        };
    }
    
    // Override check in/out for employee
    if (typeof checkInPage === 'function') {
        window.checkInPage = async function() {
            try {
                const res = await fetch('/api/attendance/check-in', { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    if (typeof toast === 'function') toast('Checked in at ' + data.checkIn);
                    document.getElementById('attStatus').innerHTML = '<span class="att-status-dot dot-present"></span>Present';
                    document.getElementById('attTime').textContent = data.checkIn;
                } else {
                    if (typeof toast === 'function') toast(data.error);
                }
            } catch(e) {}
        }
    }
    
    if (typeof checkOutEmployee === 'function') {
        window.checkOutEmployee = async function() {
            try {
                const res = await fetch('/api/attendance/check-out', { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    if (typeof toast === 'function') toast('Checked out at ' + data.checkOut);
                } else {
                    if (typeof toast === 'function') toast(data.error);
                }
            } catch(e) {}
        }
    }
    
</script>
`;

files.forEach(file => {
    const p = path.join(frontendDir, file);
    let html = fs.readFileSync(p, 'utf-8');
    
    // Insert before closing body
    if (html.includes('</body>')) {
        html = html.replace('</body>', fetchOverrides + '\n</body>');
    } else {
        html += fetchOverrides;
    }
    
    fs.writeFileSync(p, html);
    console.log('Patched fetch overrides in', file);
});
