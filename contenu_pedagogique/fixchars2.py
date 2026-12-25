# -*- coding: utf-8 -*-
import io, re
sys_path = 'COURS_AI_Complet.tex'
with open(sys_path, 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

# LaTeX replacements (text mode)
TEXT_REPS = [
    ('├', r'|-- '),
    ('└', r'|-- '),
    ('│', r'|  '),
    ('─', r'-'),
    ('—', '--'),
    ('→', r'$\to$'),
    ('é', r"{\'e}"),
    ('²', r'$^2$'),
    ('°', r'$^\circ$'),
]
# Code-safe replacements (inside listings)
CODE_REPS = [
    ('├', '|'),
    ('└', ''),
    ('│', '|'),
    ('─', '-'),
    ('—', '--'),
    ('→', '->'),
    ('é', 'e'),
    ('²', '^2'),
    ('°', 'deg'),
]

out = []
inlst = False
inverb = False
for line in lines:
    if '\\begin{lstlisting}' in line:
        inlst = True
    if '\\end{lstlisting}' in line:
        inlst = False
    if '\\begin{verbatim}' in line:
        inverb = True
    if '\\end{verbatim}' in line:
        inverb = False
    in_code = inlst or inverb
    reps = CODE_REPS if in_code else TEXT_REPS
    for old, new in reps:
        line = line.replace(old, new)
    out.append(line)

with open(sys_path, 'w', encoding='utf-8') as f:
    f.writelines(out)
print("Done. Replacements applied.")
