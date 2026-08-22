import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')
target = """onclick="selectEmployee('${e.id}');setEmpDetailTab('salary');window.location.href='hr_employees.html'\""""
replacement = """onclick="window.location.href='hr_employees.html?id=${e.id}&tab=salary'\""""

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        if target in html:
            html = html.replace(target, replacement)
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("Replaced perfectly")
