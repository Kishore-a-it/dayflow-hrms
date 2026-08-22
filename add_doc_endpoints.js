const fs = require('fs');
const path = require('path');

const serverPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverPath, 'utf8');

const tableCode = `
    db.run(\`CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT,
        name TEXT,
        type TEXT,
        path TEXT,
        date TEXT
    )\`);
`;
serverJs = serverJs.replace("db.run(`CREATE TABLE IF NOT EXISTS leaves", tableCode + "\n    db.run(`CREATE TABLE IF NOT EXISTS leaves");

const endpointsCode = `
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const fsModule = require('fs');

app.post('/api/profile/photo', requireAuth, upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const empId = req.session.user.empId;
    const photoPath = '/uploads/' + req.file.filename;
    
    // Add photo column if missing
    db.run(\`ALTER TABLE employees ADD COLUMN photo TEXT\`, (err) => {
        db.run(\`UPDATE employees SET photo = ? WHERE id = ?\`, [photoPath, empId], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, photo: photoPath });
        });
    });
});

app.post('/api/documents/upload', requireAuth, upload.single('document'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const empId = req.session.user.empId;
    const name = req.file.originalname;
    const type = req.file.originalname.split('.').pop().toUpperCase();
    const filePath = '/uploads/' + req.file.filename;
    const date = new Date().toLocaleString();
    
    db.run(\`INSERT INTO documents (empId, name, type, path, date) VALUES (?, ?, ?, ?, ?)\`,
        [empId, name, type, filePath, date], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID, name, type, date });
    });
});

app.get('/api/documents', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.all(\`SELECT id, name, type, date FROM documents WHERE empId = ? ORDER BY id DESC\`, [empId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/documents/:id', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.run(\`DELETE FROM documents WHERE id = ? AND empId = ?\`, [req.params.id, empId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/documents/download/:id', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.get(\`SELECT path, name FROM documents WHERE id = ? AND empId = ?\`, [req.params.id, empId], (err, row) => {
        if (err || !row) return res.status(404).send('Not found');
        res.download(path.join(__dirname, row.path), row.name);
    });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/payslip/download', requireAuth, (req, res) => {
    // A fake simple download for now, to ensure the flow works.
    const filePath = path.join(__dirname, 'payslip.txt');
    fsModule.writeFileSync(filePath, 'Payslip Data');
    res.download(filePath, 'Payslip.pdf'); // Pretend it's a PDF for the UI matching
});
`;

serverJs = serverJs.replace("// Redirect root to login", endpointsCode + "\n// Redirect root to login");

fs.writeFileSync(serverPath, serverJs);
console.log("Documents endpoints added.");
