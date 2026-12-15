import json

full_transcript = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\brain\e157d41f-0803-41e7-a923-a6afe9e90cb3\.system_generated\logs\transcript_full.jsonl"
with open(full_transcript, "r", encoding="utf-8") as f:
    for idx, line in enumerate(f):
        if idx == 1921:
            data = json.loads(line)
            for tc in data.get("tool_calls", []):
                print("Tool call:", tc.get("name"))
                if tc.get("name") in ["edit_file", "write_file"]:
                    args = tc.get("args", {})
                    target = args.get("Target")
                    replacement = args.get("Replacement")
                    print("Path:", args.get("Path"))
                    if "selectAuthRole" in (replacement or ""):
                        print("Found auth functions replacement!")
                        with open(r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\tests\auth_funcs.js", "w", encoding="utf-8") as out:
                            out.write(replacement)
                        print("Saved auth functions to tests/auth_funcs.js")
