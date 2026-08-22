import os
import re

frontend_dir = os.path.join(os.path.dirname(__file__), '../frontend')
profile_path = os.path.join(frontend_dir, 'emp_profile.html')

with open(profile_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Make Full Name and Phone editable
html = html.replace('<div class="page-field"><label>Full Name</label><strong>Baranitharan B</strong></div>', 
                    '<div class="page-field"><label>Full Name (Editable)</label><strong id="profileEditName" contenteditable="true" style="border-bottom:1px dashed #cbd5e1; outline:none; padding-bottom:2px">Baranitharan B</strong></div>')

html = html.replace('<div class="page-field"><label>Phone</label><strong>+91 XXXXX XXXXX</strong></div>', 
                    '<div class="page-field"><label>Phone (Editable)</label><strong id="profileEditPhone" contenteditable="true" style="border-bottom:1px dashed #cbd5e1; outline:none; padding-bottom:2px">+91 XXXXX XXXXX</strong></div>')

# Intercept the Save Profile button
html = html.replace('''<button class="primary" onclick="toast('Profile saved successfully')">Save Profile</button>''', 
                    '''<button class="primary" onclick="saveProfileInfo(event)">Save Profile</button>''')

with open(profile_path, 'w', encoding='utf-8') as f:
    f.write(html)

print("Injected contenteditable into emp_profile.html")
