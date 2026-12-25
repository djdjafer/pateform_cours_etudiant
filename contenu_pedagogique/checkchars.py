with open('COURS_AI_Complet.tex','r',encoding='utf-8') as f:
    content=f.read()
chars={ch for ch in content if ord(ch)>127}
print("Non-ASCII remaining:", sorted(ord(c) for c in chars) if chars else "NONE - all clean")
