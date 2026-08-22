import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

inject_hr_leave = """
<script>
if (typeof renderLeave === 'undefined' || window.location.pathname.includes('hr_leave.html')) {
    window.renderLeave = async function() {
        const el = document.getElementById('leaveList');
        if (!el) return;
        try {
            const res = await fetch('http://localhost:3000/api/leaves', { credentials: 'include' });
            if (res.ok) {
                const leaves = await res.json();
                el.innerHTML = leaves.length ? leaves.map(r => 
                    `<div class="page-list-item">
                        <div class="page-row">
                            <div>
                                <strong>Employee ${r.empId}</strong> <span style="color:#64748b;font-size:13px">(${r.type})</span>
                                <p style="color:#64748b;font-size:12px;margin-top:4px">${r.fromDate} to ${r.toDate}</p>
                                <p style="color:#64748b;font-size:12px;margin-top:4px">Reason: ${r.reason}</p>
                            </div>
                            <div>
                                ${r.status==='Pending'?`<button class="primary" style="margin-right:8px" onclick="approveLeave('${r.id}')">Approve</button><button class="danger" onclick="rejectLeave('${r.id}')">Reject</button>`:`<span class="status-pill">${r.status}</span>`}
                            </div>
                        </div>
                    </div>`
                ).join('') : '<div class="empty">No leave requests.</div>';
            }
        } catch(err) { console.error(err); }
    };
    
    window.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('leaveList')) renderLeave();
    });
}
</script>
"""

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        if 'window.renderLeave = async function()' not in html:
            html = html.replace('</body>', inject_hr_leave + '\n</body>')
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("Injected HR leave functionality")
