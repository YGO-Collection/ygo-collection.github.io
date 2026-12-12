#!/usr/bin/env python3
"""Findet deutsche UI-Texte in app.js, die in i18n-dict.js fehlen. Aufruf im Repo-Ordner: python3 scripts/i18n_check.py
Hinweis: Treffer koennen Bruchstuecke zusammengesetzter Texte sein, die ueber *-Muster abgedeckt sind."""
import re,json,sys
src=open('app.js').read()
D=[l.split('|')[0] for l in open('i18n-dict.js').read().split('\n') if l.count('|')>=7]
keys=set(D)
pats=[re.compile('^'+''.join('(?:#|.+?)' if t=='#' else '.+?' if t=='*' else re.escape(t) for t in re.split(r'([#*])',k))+'$') for k in D if '*' in k or '#' in k]
GW=re.compile(r'[äöüßÄÖÜ]|\b(und|oder|der|die|das|nicht|ein|eine|mit|für|von|auf|ist|du|dein|deine|Karte|Karten|Liste|Listen|anzeigen|wählen|hinzufügen|löschen|Speichern|Abbrechen|Preis|Wert|noch|keine|kein|alle|bitte|wird|werden|Zeile)\b')
# take strings: '...', "...", `...` segments; split on tags and ${...}
cands=set()
for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`",src):
    t=m.group(1) or m.group(2) or m.group(3) or ''
    t=re.sub(r'\$\{[^{}]*(\{[^{}]*\}[^{}]*)*\}','\x00',t)
    for seg in re.split(r'<[^>]*>|\x00|&nbsp;',t):
        seg=seg.replace('&amp;','&').replace('&lt;','<').replace('&gt;','>').strip()
        if len(seg)<3 or not re.search(r'[a-zäöü]{2}',seg) or not GW.search(seg): continue
        if re.search(r'[=;{}()]\s*$|^[.#\[]|=>|\bfunction\b|\.test\(|querySelector',seg): continue
        cands.add(re.sub(r'\d+(?:[.,]\d+)?','#',seg))
miss=[c for c in sorted(cands) if c not in keys and not any(p.match(c) for p in pats)]
print(len(cands),len(miss))
for c in miss: print(repr(c[:160]))
