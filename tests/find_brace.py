with open(r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js", "r", encoding="utf-8") as f:
    src = f.read()

i = 0
n = len(src)
line = 1
stack = []
backtick_mode = False

def scan_template(i, line):
    while i < n:
        if src[i] == "\\":
            if i+1 < n and src[i+1] == "\n": line += 1
            i += 2
            continue
        if src[i] == "$" and i+1 < n and src[i+1] == "{":
            stack.append(("${", line))
            return i + 2, line, True
        if src[i] == "\n":
            line += 1
        if src[i] == "`":
            return i + 1, line, False
        i += 1
    return i, line, False

while i < n:
    c = src[i]
    if c == "\n":
        line += 1
        i += 1
        continue
    if c == "/" and i + 1 < n:
        if src[i+1] == "/":
            j = src.find("\n", i)
            i = n if j == -1 else j
            continue
        if src[i+1] == "*":
            j = src.find("*/", i+2)
            if j != -1:
                line += src[i:j+2].count("\n")
                i = j + 2
            else:
                i = n
            continue
    if c in ('"', "'"):
        q = c
        i += 1
        while i < n:
            if src[i] == "\\":
                if i+1 < n and src[i+1] == "\n": line += 1
                i += 2
                continue
            if src[i] == "\n": line += 1
            if src[i] == q:
                i += 1
                break
            i += 1
        continue
    if c == "`":
        i, line, _ = scan_template(i + 1, line)
        continue
    if c == "{":
        stack.append(("{", line))
        i += 1
        continue
    if c == "}":
        if not stack:
            print(f"EXTRA }} at line {line}!")
            i += 1
            continue
        top, tl = stack.pop()
        if len(stack) == 0:
            print(f"Root block opened at line {tl} closed at line {line}!")
        if top == "${":
            i, line, _ = scan_template(i + 1, line)
            continue
        i += 1
        continue
    i += 1

print("Remaining unclosed:", stack[-10:])
