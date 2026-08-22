import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

for file in os.listdir(frontend_dir):
    if file.endswith('.html'):
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        # We can just append this script right before </body> to override the functions
        override_script = """
<script>
    if (typeof dateKey === 'function') {
        window.dateKey = function(y, m, d) {
            const dt = new Date(y, m, d);
            const pad2 = n => String(n).padStart(2, '0');
            return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
        };
    }
    
    if (typeof changeMonth === 'function') {
        window.changeMonth = function(step) {
            const d = calendarDate.getDate();
            calendarDate.setDate(1); 
            calendarDate.setMonth(calendarDate.getMonth() + step);
            const maxDays = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0).getDate();
            calendarDate.setDate(Math.min(d, maxDays));
            renderCalendar();
        };
    }
</script>
"""
        if 'window.dateKey = function(y, m, d)' not in html:
            html = html.replace('</body>', override_script + '\n</body>')
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("Calendar bugs fixed")
