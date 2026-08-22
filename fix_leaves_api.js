const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

serverJs = serverJs.replace(
    /app\.get\('\/api\/leaves', requireAuth, \(req, res\) => \{\s*const empId = req\.session\.user\.empId;\s*db\.all\(`SELECT \* FROM leaves WHERE empId = \?`, \[empId\], \(err, rows\) => \{/,
    `app.get('/api/leaves', requireAuth, (req, res) => {
    if (req.session.user.role === 'hr') {
        db.all(\`SELECT * FROM leaves ORDER BY id DESC\`, [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    } else {
        const empId = req.session.user.empId;
        db.all(\`SELECT * FROM leaves WHERE empId = ? ORDER BY id DESC\`, [empId], (err, rows) => {`
);

// We need to add the closing brace for the else block. Let's do it by replacing the first `});` after that.
// It's easier to just use string replace carefully.
