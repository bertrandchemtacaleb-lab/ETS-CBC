import json

full_transcript = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\.system_generated\logs\transcript_full.jsonl"

steps_with_edits = []

with open(full_transcript, "r", encoding="utf-8") as f:
    for idx, line in enumerate(f):
        if '"edit_file"' in line and 'app.js' in line:
            try:
                data = json.loads(line)
                step = data.get("step_index")
                steps_with_edits.append((idx, step))
            except:
                pass

print("Lines with edit_file on app.js:", steps_with_edits)
