import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

inject_script = """
<script>
if (typeof downloadSavedReport === 'undefined') {
    window.downloadSavedReport = function(i) {
        if (typeof toast !== 'undefined') toast('Downloading Report...');
        // In a real app we'd generate PDF here, but we can't in purely frontend easily without libraries.
        // We will just do a fake download of a text blob for this UI functionality demonstration.
        const r = (typeof getSavedReports !== 'undefined') ? getSavedReports()[i] : null;
        if (!r) return;
        
        const blob = new Blob([r.title + "\\n\\n" + r.summary.replace(/<[^>]+>/g, '')], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = r.title.replace(/\\s+/g, '_') + '.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
}
</script>
"""

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        if 'window.downloadSavedReport = function(i)' not in html:
            html = html.replace('</body>', inject_script + '\n</body>')
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("Injected downloadSavedReport")
