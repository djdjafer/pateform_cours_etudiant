# -*- coding: utf-8 -*-
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

with open('COURS_AI_Complet.tex', 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

chars = {}
for ch in content:
    if ord(ch) > 127:
        chars[ch] = chars.get(ch, 0) + 1

out = io.StringIO()
out.write("Non-ASCII characters found:\n")
for ch, count in sorted(chars.items(), key=lambda x: -ord(x[0])):
    out.write(f"  U+{ord(ch):04X} {ch!r} count={count}\n")
print(out.getvalue())
