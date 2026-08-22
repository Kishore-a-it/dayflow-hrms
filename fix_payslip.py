import os

server_path = os.path.join(os.path.dirname(__file__), 'server.js')
with open(server_path, 'r', encoding='utf-8') as f:
    js = f.read()

target = """app.get('/api/payslip/download', requireAuth, (req, res) => {
    // A fake simple download for now, to ensure the flow works.
    const filePath = path.join(__dirname, 'payslip.txt');
    fsModule.writeFileSync(filePath, 'Payslip Data');
    res.download(filePath, 'Payslip.pdf'); // Pretend it's a PDF for the UI matching
});"""

replacement = """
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
});"""

if target in js:
    js = js.replace(target, replacement)
    with open(server_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print("Patched payslip endpoint to use real PDF")
else:
    print("Could not find payslip target block")
