import json

full_transcript = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\.system_generated\logs\transcript_full.jsonl"
app_clean_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app_clean.js"

with open(app_clean_path, "r", encoding="utf-8") as f:
    code = f.read()

target_lines = [1941, 1948, 1956, 1963]

with open(full_transcript, "r", encoding="utf-8") as f:
    for idx, line in enumerate(f):
        if idx in target_lines:
            data = json.loads(line)
            step = data.get("step_index")
            print(f"Processing step {step} (line {idx})")
            for tc in data.get("tool_calls", []):
                if tc.get("name") == "edit_file":
                    args = tc.get("args", {})
                    target = args.get("Target")
                    replacement = args.get("Replacement")
                    if target and replacement:
                        if target in code:
                            code = code.replace(target, replacement, 1)
                            print("  Successfully replaced target!")
                        else:
                            print("  Target not found directly, trying stripped whitespace...")
                            # try finding target stripped
                            t_clean = target.strip()
                            if t_clean in code:
                                code = code.replace(t_clean, replacement.strip(), 1)
                                print("  Replaced cleanly with strip!")
                            else:
                                print(f"  Target preview: {target[:60]}...")

out_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(code)

print("Finished applying all edits to app.js!")
