import os
import re

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        # Replace the problematic onclick
        html = re.sub(
            r'onclick="selectEmployee\(\'\\$\\{e\.id\\}\'\);setEmpDetailTab\(\'salary\'\);window\.location\.href=\'hr_employees\.html\'"',
            r'onclick="window.location.href=\'hr_employees.html?id=${e.id}&tab=salary\'"',
            html
        )
        
        # Add the init script to hr_employees.html
        if file == 'hr_employees.html':
            init_script = """
<script>
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const tab = params.get('tab');
    if (id && typeof selectEmployee === 'function') {
        selectEmployee(id);
    }
    if (tab && typeof setEmpDetailTab === 'function') {
        setEmpDetailTab(tab);
    }
});
</script>
"""
            if 'const params = new URLSearchParams' not in html:
                html = html.replace('</body>', init_script + '\n</body>')
        
        with open(p, 'w', encoding='utf-8') as f:
            f.write(html)

print("Patched URL routing for Breakdown button")
