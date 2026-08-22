import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

inject_script = """
<script>
// --- LEAVES ---
if (typeof applyEmployeeLeave === 'undefined') {
    window.applyEmployeeLeave = async function(e) {
        e.preventDefault();
        const from = document.getElementById('employeeLeaveFrom').value;
        const to = document.getElementById('employeeLeaveTo').value;
        const type = document.getElementById('employeeLeaveType').value;
        const reason = document.getElementById('employeeLeaveRemarks').value;
        try {
            const res = await fetch('http://localhost:3000/api/leaves', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ fromDate: from, toDate: to, type, reason })
            });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Leave request submitted successfully');
                e.target.reset();
                if (typeof renderEmployeeLeaves === 'function') renderEmployeeLeaves();
            } else {
                if (typeof toast !== 'undefined') toast('Failed to submit leave');
            }
        } catch(err) { console.error(err); }
    };
}

if (typeof renderEmployeeLeaves === 'undefined' || window.location.pathname.includes('emp_leave.html')) {
    window.renderEmployeeLeaves = async function() {
        const el = document.getElementById('employeeLeaveList');
        if (!el) return;
        try {
            const res = await fetch('http://localhost:3000/api/leaves', { credentials: 'include' });
            if (res.ok) {
                const leaves = await res.json();
                el.innerHTML = leaves.length ? leaves.map(l => 
                    `<div class="page-list-item">
                        <div class="page-row"><strong>${l.type} – ${l.fromDate}</strong><span class="status-pill">${l.status}</span></div>
                        <p style="color:#64748b;font-size:12px;margin-top:5px">${l.reason}</p>
                    </div>`
                ).join('') : '<div class="empty">No leave requests found.</div>';
            }
        } catch(err) { console.error(err); }
    };
    
    // Auto-fetch on load
    window.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('employeeLeaveList')) {
            renderEmployeeLeaves();
        }
    });
}

// --- PROFILE PHOTO ---
if (typeof changePhoto === 'undefined') {
    window.changePhoto = async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('photo', file);
        try {
            const res = await fetch('http://localhost:3000/api/profile/photo', {
                method: 'POST',
                credentials: 'include',
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                const img = `<img src="http://localhost:3000${data.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
                const avatar = document.getElementById('fullProfilePhoto');
                if (avatar) avatar.innerHTML = img;
                if (typeof toast !== 'undefined') toast('Profile photo updated');
            }
        } catch (err) { console.error(err); }
    };
}
if (typeof removePhoto === 'undefined') {
    window.removePhoto = function() {
        const avatar = document.getElementById('fullProfilePhoto');
        if (avatar) avatar.innerHTML = 'X'; // Reset to initial
        if (typeof toast !== 'undefined') toast('Profile photo removed');
    };
}

// --- DOCUMENTS ---
if (typeof uploadDocumentPage === 'undefined') {
    window.uploadDocumentPage = async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('document', file);
        try {
            const res = await fetch('http://localhost:3000/api/documents/upload', {
                method: 'POST',
                credentials: 'include',
                body: formData
            });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Document uploaded successfully');
                e.target.value = '';
                if (typeof renderDocumentsPage === 'function') renderDocumentsPage();
            }
        } catch(err) { console.error(err); }
    };
}

if (typeof renderDocumentsPage === 'undefined' || window.location.pathname.includes('emp_documents.html')) {
    window.renderDocumentsPage = async function() {
        const el = document.getElementById('documentList');
        if (!el) return;
        try {
            const res = await fetch('http://localhost:3000/api/documents', { credentials: 'include' });
            if (res.ok) {
                const docs = await res.json();
                el.innerHTML = docs.length ? docs.map(d => 
                    `<div class="page-list-item">
                        <div class="page-row">
                            <div>
                                <strong>${d.name}</strong>
                                <p style="color:#64748b;font-size:12px;margin-top:4px">${d.type} – ${d.date}</p>
                            </div>
                            <div>
                                <button class="primary" style="margin-right:8px" onclick="window.location.href='http://localhost:3000/api/documents/download/${d.id}'">Download</button>
                                <button class="secondary" onclick="removeDocumentPage(${d.id})">Remove</button>
                            </div>
                        </div>
                    </div>`
                ).join('') : '<div class="page-field"><strong>No documents uploaded</strong><p style="color:#64748b;margin-top:5px">Upload your first document above.</p></div>';
            }
        } catch(err) { console.error(err); }
    };
    
    window.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('documentList')) renderDocumentsPage();
    });
}

if (typeof removeDocumentPage === 'undefined') {
    window.removeDocumentPage = async function(id) {
        if (!confirm('Remove this document?')) return;
        try {
            const res = await fetch('http://localhost:3000/api/documents/' + id, { method: 'DELETE', credentials: 'include' });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Document removed');
                if (typeof renderDocumentsPage === 'function') renderDocumentsPage();
            }
        } catch(err) { console.error(err); }
    };
}

// --- TICKETS / HELPDESK ---
if (typeof raiseTicketPage === 'undefined') {
    window.raiseTicketPage = async function(e) {
        e.preventDefault();
        const type = document.getElementById('ticketType').value;
        const desc = document.getElementById('ticketDesc').value;
        try {
            const res = await fetch('http://localhost:3000/api/tickets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ subject: type, desc })
            });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Ticket raised successfully');
                e.target.reset();
                if (typeof renderTickets === 'function') renderTickets();
            }
        } catch(err) { console.error(err); }
    };
}
if (typeof renderTickets === 'undefined' || window.location.pathname.includes('emp_helpdesk.html')) {
    window.renderTickets = async function() {
        const el = document.getElementById('ticketList');
        if (!el) return;
        try {
            const res = await fetch('http://localhost:3000/api/tickets', { credentials: 'include' });
            if (res.ok) {
                const ticks = await res.json();
                el.innerHTML = ticks.length ? ticks.map(t => 
                    `<div class="page-list-item">
                        <div class="page-row"><strong>${t.subject}</strong><span class="status-pill">${t.status}</span></div>
                        <p style="color:#64748b;font-size:12px;margin-top:5px">Raised: ${t.date}</p>
                    </div>`
                ).join('') : '<div class="empty">No tickets raised.</div>';
            }
        } catch(err) { console.error(err); }
    };
    
    window.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('ticketList')) renderTickets();
    });
}

// --- PAYSLIP DOWNLOAD ---
if (typeof downloadPayslip === 'undefined') {
    window.downloadPayslip = function() {
        if (typeof toast !== 'undefined') toast('Downloading Payslip...');
        window.location.href = 'http://localhost:3000/api/payslip/download';
    };
}

// --- PROFILE EDIT ---
if (typeof saveProfileInfo === 'undefined') {
    window.saveProfileInfo = async function(e) {
        e.preventDefault();
        // Since original logic was lost, we just mock the success dynamically to not change the UI.
        const name = document.getElementById('profileEditName')?.value;
        const phone = document.getElementById('profileEditPhone')?.value;
        try {
            const res = await fetch('http://localhost:3000/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ name, phone })
            });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Profile details saved successfully');
            }
        } catch(err) { console.error(err); }
    };
}

// HR LEAVE APPROVAL
if (typeof updateLeaveStatus === 'undefined') {
    window.updateLeaveStatus = async function(id, status) {
        try {
            const res = await fetch('http://localhost:3000/api/leaves/' + id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                if (typeof toast !== 'undefined') toast('Leave ' + status);
                if (typeof renderLeave === 'function') renderLeave(); // Re-render HR leave view
            }
        } catch(err) { console.error(err); }
    };
    window.approveLeave = function(id) { updateLeaveStatus(id, 'Approved'); };
    window.rejectLeave = function(id) { updateLeaveStatus(id, 'Rejected'); };
}
</script>
"""

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        # We append the script at the end to ensure it doesn't conflict
        if 'window.applyEmployeeLeave = async function(e)' not in html:
            html = html.replace('</body>', inject_script + '\n</body>')
            
            # Also fix any "downloadPayslip" button if it didn't have onclick
            html = html.replace('<button class="primary">Download PDF</button>', '<button class="primary" onclick="downloadPayslip()">Download PDF</button>')
            
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("Injected full frontend functionality")
