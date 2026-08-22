const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: true,
    credentials: true
}));

// Add static serving for frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

app.use(session({
    secret: 'dayflow_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // HTTP is fine for local testing
}));

// Setup Database
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Users Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT UNIQUE,
        fullName TEXT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT,
        company TEXT
    )`);

    // Employees detailed table
    db.run(`CREATE TABLE IF NOT EXISTS employees (
        id TEXT PRIMARY KEY,
        name TEXT,
        dept TEXT,
        role TEXT,
        email TEXT,
        phone TEXT,
        address TEXT,
        wage REAL,
        wageType TEXT,
        status TEXT,
        company TEXT,
        manager TEXT,
        location TEXT,
        dob TEXT,
        about TEXT,
        jobLove TEXT,
        interests TEXT
    )`);

    // Attendance Table
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT,
        date TEXT,
        checkIn TEXT,
        checkOut TEXT,
        status TEXT
    )`);

    // Leaves Table
    
    
    db.run(`CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT,
        subject TEXT,
        desc TEXT,
        date TEXT,
        status TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        empId TEXT,
        name TEXT,
        type TEXT,
        path TEXT,
        date TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS leaves (
        id TEXT PRIMARY KEY,
        empId TEXT,
        type TEXT,
        fromDate TEXT,
        toDate TEXT,
        remarks TEXT,
        status TEXT,
        comment TEXT
    )`);
    
    // Seed initial users if empty
    db.get("SELECT count(*) as count FROM users", (err, row) => {
        if (row && row.count === 0) {
            const stmt = db.prepare(`INSERT INTO users (empId, fullName, email, password, role, company) VALUES (?, ?, ?, ?, ?, ?)`);
            stmt.run('HR-1001', 'Priya Sharma', 'priya.sharma@example.com', 'password', 'hr', 'microsoft');
            stmt.run('DFL-1024', 'Baranitharan B', 'barani@example.com', 'password', 'employee', 'microsoft');
            stmt.finalize();
        }
    });

    // Seed employees if empty
    db.get("SELECT count(*) as count FROM employees", (err, row) => {
        if (row && row.count === 0) {
            const stmt = db.prepare(`INSERT INTO employees (id, name, dept, role, email, phone, address, wage, wageType, status, company) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
            stmt.run('HR-1001', 'Priya Sharma', 'Human Resources', 'HR Officer', 'priya.sharma@example.com', '+91 XXXXX XXXXX', 'Coimbatore', 60000, 'Monthly', 'Active', 'microsoft');
            stmt.run('DFL-1024', 'Baranitharan B', 'Electronics & Communication', 'Software / HRMS Intern', 'barani@example.com', '+91 98XXXXXX10', 'Chennai', 25000, 'Monthly', 'Active', 'microsoft');
            stmt.finalize();
        }
    });
});

// Auth Middleware
function requireAuth(req, res, next) {
    if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
    next();
}

// API Routes

app.post('/api/auth/signup', (req, res) => {
    const { empId, fullName, email, password, role, company } = req.body;
    db.run(`INSERT INTO users (empId, fullName, email, password, role, company) VALUES (?, ?, ?, ?, ?, ?)`,
        [empId, fullName, email, password, role, company], function(err) {
            if (err) return res.status(400).json({ error: 'User exists' });
            
            db.run(`INSERT INTO employees (id, name, role, email, company) VALUES (?, ?, ?, ?, ?)`,
                [empId, fullName, role, email, company]);
            
            res.json({ success: true });
    });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password, role } = req.body;
    db.get(`SELECT * FROM users WHERE email = ? AND password = ? AND role = ?`, [email, password, role], (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Invalid credentials or role' });
        req.session.user = user;
        res.json({ success: true, redirect: user.role === 'hr' ? '/hr_dashboard.html' : '/emp_dashboard.html' });
    });
});

app.post('/api/auth/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json(req.session.user);
});

// Employees endpoints
app.get('/api/employees', requireAuth, (req, res) => {
    db.all(`SELECT * FROM employees`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/employees/:id', requireAuth, (req, res) => {
    db.get(`SELECT * FROM employees WHERE id = ?`, [req.params.id], (err, row) => {
        if (err || !row) return res.status(404).json({ error: 'Not found' });
        res.json(row);
    });
});

app.post('/api/employees', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    const { name, dept, role, email, phone, wage } = req.body;
    const id = 'DFL-' + Math.floor(1000 + Math.random() * 9000);
    db.run(`INSERT INTO employees (id, name, dept, role, email, phone, wage, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [id, name, dept, role, email, phone, wage], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id });
        });
});

// Attendance endpoints
app.get('/api/attendance', requireAuth, (req, res) => {
    const query = req.session.user.role === 'hr' ? `SELECT * FROM attendance` : `SELECT * FROM attendance WHERE empId = ?`;
    const params = req.session.user.role === 'hr' ? [] : [req.session.user.empId];
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/attendance/check-in', requireAuth, (req, res) => {
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    db.get(`SELECT * FROM attendance WHERE empId = ? AND date = ?`, [req.session.user.empId, date], (err, row) => {
        if (row) return res.status(400).json({ error: 'Already checked in' });
        db.run(`INSERT INTO attendance (empId, date, checkIn, status) VALUES (?, ?, ?, 'Present')`,
            [req.session.user.empId, date, time], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, checkIn: time });
            });
    });
});

app.post('/api/attendance/check-out', requireAuth, (req, res) => {
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    db.run(`UPDATE attendance SET checkOut = ? WHERE empId = ? AND date = ? AND checkOut IS NULL`,
        [time, req.session.user.empId, date], function(err) {
            if (err || this.changes === 0) return res.status(400).json({ error: 'Cannot check out' });
            res.json({ success: true, checkOut: time });
        });
});

// Leaves endpoints
app.get('/api/leaves', requireAuth, (req, res) => {
    const query = req.session.user.role === 'hr' ? `SELECT * FROM leaves` : `SELECT * FROM leaves WHERE empId = ?`;
    const params = req.session.user.role === 'hr' ? [] : [req.session.user.empId];
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/leaves', requireAuth, (req, res) => {
    const { type, fromDate, toDate, remarks } = req.body;
    const id = 'LV-' + Math.floor(100 + Math.random() * 900);
    db.run(`INSERT INTO leaves (id, empId, type, fromDate, toDate, remarks, status) VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
        [id, req.session.user.empId, type, fromDate, toDate, remarks], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id });
        });
});

app.put('/api/leaves/:id', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    const { status, comment } = req.body;
    db.run(`UPDATE leaves SET status = ?, comment = ? WHERE id = ?`,
        [status, comment, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

// Profile endpoints
app.get('/api/profile', requireAuth, (req, res) => {
    db.get(`SELECT * FROM employees WHERE id = ?`, [req.session.user.empId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

app.put('/api/profile', requireAuth, (req, res) => {
    const { phone, address, dob } = req.body;
    db.run(`UPDATE employees SET phone = ?, address = ?, dob = ? WHERE id = ?`,
        [phone, address, dob, req.session.user.empId], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});


app.put('/api/employees/:id', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    const { name, dept, role, email, phone, address, dob, status, wage } = req.body;
    db.run(`UPDATE employees SET name = ?, dept = ?, role = ?, email = ?, phone = ?, address = ?, dob = ?, status = ?, wage = ? WHERE id = ?`,
        [name, dept, role, email, phone, address, dob, status, wage, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

app.delete('/api/employees/:id', requireAuth, (req, res) => {
    if (req.session.user.role !== 'hr') return res.status(403).json({ error: 'Forbidden' });
    db.run(`DELETE FROM employees WHERE id = ?`, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Endpoint for all calendar events (Leaves + Attendance + Holidays)
app.get('/api/calendar', requireAuth, (req, res) => {
    // Collect attendance and leaves for the current user
    const empId = req.session.user.empId;
    let events = {};
    
    db.all(`SELECT * FROM attendance WHERE empId = ?`, [empId], (err, attRows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        attRows.forEach(row => {
            if (row.date) {
                events[row.date] = events[row.date] || [];
                events[row.date].push([`${row.status} (${row.checkIn})`, row.status === 'Present' ? 'event-green' : 'event-yellow']);
            }
        });
        
        db.all(`SELECT * FROM leaves WHERE empId = ?`, [empId], (err, leaveRows) => {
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


const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const fsModule = require('fs');

app.post('/api/profile/photo', requireAuth, upload.single('photo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const empId = req.session.user.empId;
    const photoPath = '/uploads/' + req.file.filename;
    
    // Add photo column if missing
    db.run(`ALTER TABLE employees ADD COLUMN photo TEXT`, (err) => {
        db.run(`UPDATE employees SET photo = ? WHERE id = ?`, [photoPath, empId], (err) => {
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
    
    db.run(`INSERT INTO documents (empId, name, type, path, date) VALUES (?, ?, ?, ?, ?)`,
        [empId, name, type, filePath, date], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID, name, type, date });
    });
});

app.get('/api/documents', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.all(`SELECT id, name, type, date FROM documents WHERE empId = ? ORDER BY id DESC`, [empId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/documents/:id', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.run(`DELETE FROM documents WHERE id = ? AND empId = ?`, [req.params.id, empId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/documents/download/:id', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.get(`SELECT path, name FROM documents WHERE id = ? AND empId = ?`, [req.params.id, empId], (err, row) => {
        if (err || !row) return res.status(404).send('Not found');
        res.download(path.join(__dirname, row.path), row.name);
    });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const PDFDocument = require('pdfkit');
app.get('/api/payslip/download', requireAuth, (req, res) => {
    const empId = req.session.user.empId;
    db.get(`SELECT * FROM employees WHERE id = ?`, [empId], (err, emp) => {
        if (err || !emp) return res.status(500).send('Error');
        
        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="Payslip_${empId}.pdf"`);
        doc.pipe(res);
        
        doc.fontSize(25).text('Dayflow HRMS', { align: 'center' });
        doc.moveDown();
        doc.fontSize(20).text('Salary Payslip', { align: 'center' });
        doc.moveDown();
        doc.fontSize(14).text(`Employee Name: ${emp.name}`);
        doc.text(`Employee ID: ${emp.id}`);
        doc.text(`Department: ${emp.dept}`);
        doc.text(`Designation: ${emp.role}`);
        doc.moveDown();
        doc.text(`Wage: ${emp.wage} / ${emp.wageType}`);
        
        doc.end();
    });
});


app.post('/api/tickets', requireAuth, (req, res) => {
    const { subject, desc } = req.body;
    const date = new Date().toLocaleString();
    db.run(`INSERT INTO tickets (empId, subject, desc, date, status) VALUES (?, ?, ?, ?, 'Open')`,
        [req.session.user.empId, subject, desc, date], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID, date });
    });
});

app.get('/api/tickets', requireAuth, (req, res) => {
    db.all(`SELECT * FROM tickets WHERE empId = ? ORDER BY id DESC`, [req.session.user.empId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Redirect root to login
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
