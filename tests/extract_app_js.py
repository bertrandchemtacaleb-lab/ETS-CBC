with open(r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\dist\index.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
matches = list(re.finditer(r"<script.*?>", text, re.IGNORECASE))
print(f"Total script tags: {len(matches)}")
for i, m in enumerate(matches):
    start = m.end()
    end = text.find("</script>", start)
    content = text[start:end]
    print(f"Script {i}: start {start}, end {end}, length {len(content)}")
    if "const CBCApp = (function" in content:
        print(f"Found CBCApp in script {i}!")
        with open(r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js.recovered", "w", encoding="utf-8") as out:
            out.write(content.strip())
        print("Recovered app.js to app/js/app.js.recovered")
