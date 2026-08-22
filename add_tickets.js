const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

const tableCode = `
    db.run(\`CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT,
        subject TEXT,
        desc TEXT,
        date TEXT,
        status TEXT
    )\`);
`;
serverJs = serverJs.replace("db.run(`CREATE TABLE IF NOT EXISTS documents", tableCode + "\n    db.run(`CREATE TABLE IF NOT EXISTS documents");

const endpointsCode = `
app.post('/api/tickets', requireAuth, (req, res) => {
    const { subject, desc } = req.body;
    const date = new Date().toLocaleString();
    db.run(\`INSERT INTO tickets (empId, subject, desc, date, status) VALUES (?, ?, ?, ?, 'Open')\`,
        [req.session.user.empId, subject, desc, date], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID, date });
    });
});

app.get('/api/tickets', requireAuth, (req, res) => {
    db.all(\`SELECT * FROM tickets WHERE empId = ? ORDER BY id DESC\`, [req.session.user.empId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
`;

if (!serverJs.includes('/api/tickets')) {
    serverJs = serverJs.replace("// Redirect root to login", endpointsCode + "\n// Redirect root to login");
    fs.writeFileSync(serverPath, serverJs);
    console.log("Tickets endpoints added.");
}
