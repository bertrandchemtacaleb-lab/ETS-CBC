import json

full_transcript = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\.system_generated\logs\transcript_full.jsonl"
app_clean_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app_clean.js"

with open(app_clean_path, "r", encoding="utf-8") as f:
    code = f.read()

target_lines = [1921, 1927, 1941, 1948, 1956, 1963]

with open(full_transcript, "r", encoding="utf-8") as f:
    for idx, line in enumerate(f):
        if idx in target_lines:
            data = json.loads(line)
            step = data.get("step_index")
            print(f"--- Processing step {step} (line {idx}) ---")
            for tc in data.get("tool_calls", []):
                if tc.get("name") == "edit_file":
                    args = tc.get("args", {})
                    target = args.get("Target")
                    replacement = args.get("Replacement")
                    if target and replacement:
                        if target in code:
                            code = code.replace(target, replacement, 1)
                            print(f"  [OK] Replaced exact target ({len(target)} chars -> {len(replacement)} chars)")
                        elif target.strip() in code:
                            code = code.replace(target.strip(), replacement.strip(), 1)
                            print(f"  [OK-STRIP] Replaced stripped target")
                        else:
                            print(f"  [FAIL] Target not found! Preview: {repr(target[:70])}")

out_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(code)

print("Saved updated app.js. Total length:", len(code))
