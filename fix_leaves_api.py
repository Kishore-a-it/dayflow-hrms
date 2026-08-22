import os

server_path = os.path.join(os.path.dirname(__file__), 'server.js')
with open(server_path, 'r', encoding='utf-8') as f:
    js = f.read()

target = """app.get('/api/leaves', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.all(`SELECT * FROM leaves WHERE empId = ?`, [empId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});"""

replacement = """app.get('/api/leaves', requireAuth, (req, res) => {
    if (req.session.user.role === 'hr') {
        db.all(`SELECT * FROM leaves ORDER BY id DESC`, [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    } else {
        const empId = req.session.user.empId;
        db.all(`SELECT * FROM leaves WHERE empId = ? ORDER BY id DESC`, [empId], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    }
});"""

if target in js:
    js = js.replace(target, replacement)
    with open(server_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print("Patched GET /api/leaves")
else:
    print("Could not find target block")
