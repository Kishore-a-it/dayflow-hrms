import os

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')

for file in os.listdir(frontend_dir):
    if file.endswith('.html') and file != 'login.html':
        p = os.path.join(frontend_dir, file)
        with open(p, 'r', encoding='utf-8') as f:
            html = f.read()
        
        # Override renderCalendar completely to avoid all buggy date math
        override_script = """
<script>
    if (typeof renderCalendar === 'function') {
        window.renderCalendar = function() {
            const grid = document.getElementById('calendarGrid'); 
            if (!grid) return;
            const y = calendarDate.getFullYear(), m = calendarDate.getMonth();
            document.getElementById('calTitle').textContent = calendarDate.toLocaleString('en-US', {month: 'long', year: 'numeric'});
            const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            grid.innerHTML = names.map(n => `<div class="cal-weekday">${n}</div>`).join('');
            
            const first = new Date(y, m, 1).getDay();
            const days = new Date(y, m + 1, 0).getDate();
            const prevDays = new Date(y, m, 0).getDate();
            const total = Math.ceil((first + days) / 7) * 7;
            const today = new Date();
            
            for (let i = 0; i < total; i++) {
                let dt;
                let muted = false;
                if (i < first) {
                    dt = new Date(y, m, i - first + 1);
                    muted = true;
                } else if (i >= first + days) {
                    dt = new Date(y, m, i - first + 1);
                    muted = true;
                } else {
                    dt = new Date(y, m, i - first + 1);
                }
                
                const pad2 = n => String(n).padStart(2, '0');
                const key = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
                const isToday = dt.getFullYear() === today.getFullYear() && 
                                dt.getMonth() === today.getMonth() && 
                                dt.getDate() === today.getDate();
                                
                const events = (typeof calendarEvents !== 'undefined' ? calendarEvents[key] : null) || [];
                
                grid.innerHTML += `<div class="cal-day ${muted ? 'muted ' : ''}${isToday ? 'today' : ''}" onclick="calendarDay('${key}')">
                    <div class="cal-number">${dt.getDate()}</div>
                    ${events.map(e => `<div class="cal-event ${e[1]}">${e[0]}</div>`).join('')}
                </div>`;
            }
        };
    }
</script>
"""
        if 'window.renderCalendar = function()' not in html:
            html = html.replace('</body>', override_script + '\n</body>')
            with open(p, 'w', encoding='utf-8') as f:
                f.write(html)

print("renderCalendar completely fixed")
