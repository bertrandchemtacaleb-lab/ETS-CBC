import json

transcript_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\.system_generated\logs\transcript.jsonl"
with open(transcript_path, "r", encoding="utf-8") as f:
    for line_idx, line in enumerate(f):
        if line_idx >= 1940 and line_idx <= 1970:
            try:
                data = json.loads(line)
                step = data.get("step_index")
                calls = data.get("tool_calls", [])
                print(f"Line {line_idx}, Step {step}, tool_calls: {len(calls)}")
                for c in calls:
                    print("  Tool:", c.get("name"))
                    if c.get("name") in ["write_file", "edit_file"]:
                        p = c.get("args", {}).get("Path")
                        print("    Path:", p)
            except Exception as e:
                pass
