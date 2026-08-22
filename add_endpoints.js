const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

const newEndpoints = `
app.put('/api/employees/:id', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    const { name, dept, role, email, phone, address, dob, status, wage } = req.body;
    db.run(\`UPDATE employees SET name = ?, dept = ?, role = ?, email = ?, phone = ?, address = ?, dob = ?, status = ?, wage = ? WHERE id = ?\`,
        [name, dept, role, email, phone, address, dob, status, wage, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

app.delete('/api/employees/:id', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    db.run(\`DELETE FROM employees WHERE id = ?\`, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Endpoint for all calendar events (Leaves + Attendance + Holidays)
app.get('/api/calendar', requireAuth, (req, res) => {
    // Collect attendance and leaves for the current user
    const empId = req.session.user.empId;
    let events = {};
    
    db.all(\`SELECT * FROM attendance WHERE empId = ?\`, [empId], (err, attRows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        attRows.forEach(row => {
            if (row.date) {
                events[row.date] = events[row.date] || [];
                events[row.date].push([\`\${row.status} (\${row.checkIn})\`, row.status === 'Present' ? 'event-green' : 'event-yellow']);
            }
        });
        
        db.all(\`SELECT * FROM leaves WHERE empId = ?\`, [empId], (err, leaveRows) => {
            if (err) return res.status(500).json({ error: err.message });
            
            leaveRows.forEach(row => {
                if (row.fromDate && row.toDate && row.status === 'Approved') {
                    // Fill all days between fromDate and toDate
                    let d = new Date(row.fromDate);
                    let end = new Date(row.toDate);
                    while (d <= end) {
                        const dateStr = d.toISOString().split('T')[0];
                        events[dateStr] = events[dateStr] || [];
                        events[dateStr].push([row.type, 'event-red']);
                        d.setDate(d.getDate() + 1);
                    }
                }
            });
            
            res.json(events);
        });
    });
});
`;

if (!serverJs.includes('app.put(\'/api/employees/:id\'')) {
    serverJs = serverJs.replace('// Redirect root to login', newEndpoints + '\n// Redirect root to login');
    fs.writeFileSync(serverPath, serverJs);
    console.log('Added PUT/DELETE /api/employees/:id and GET /api/calendar');
} else {
    console.log('Endpoints already exist');
}
