import os

app_dir = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app"
dist_dir = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\dist"
brain_dir = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3"

with open(os.path.join(app_dir, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()

with open(os.path.join(app_dir, "css", "styles.css"), "r", encoding="utf-8") as f:
    css = f.read()

with open(os.path.join(app_dir, "js", "data.js"), "r", encoding="utf-8") as f:
    js_data = f.read()

with open(os.path.join(app_dir, "js", "engine.js"), "r", encoding="utf-8") as f:
    js_engine = f.read()

with open(os.path.join(app_dir, "js", "supabase-config.js"), "r", encoding="utf-8") as f:
    js_sb_cfg = f.read()

with open(os.path.join(app_dir, "js", "sync.js"), "r", encoding="utf-8") as f:
    js_sync = f.read()

with open(os.path.join(app_dir, "js", "app.js"), "r", encoding="utf-8") as f:
    js_app = f.read()

# Replace css link
html = html.replace('<link rel="stylesheet" href="css/styles.css">', f"<style>\n{css}\n</style>")

# Replace js scripts
js_combined = f"<script>\n{js_data}\n</script>\n<script>\n{js_engine}\n</script>\n<script>\n{js_sb_cfg}\n</script>\n<script>\n{js_sync}\n</script>\n<script>\n{js_app}\n</script>"
html = html.replace('<script src="js/data.js"></script>', '')
html = html.replace('<script src="js/engine.js"></script>', '')
html = html.replace('<script src="js/supabase-config.js"></script>', '')
html = html.replace('<script src="js/sync.js"></script>', '')
html = html.replace('<script src="js/app.js"></script>', js_combined)

os.makedirs(dist_dir, exist_ok=True)
with open(os.path.join(dist_dir, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)

with open(os.path.join(brain_dir, "app_ets_cbc.html"), "w", encoding="utf-8") as f:
    f.write(html)

print("Standalone bundled successfully. Size:", len(html))
