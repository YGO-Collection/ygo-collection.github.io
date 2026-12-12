#!/usr/bin/env python3
"""Baut data/cards.json und data/prints.json aus YGOPRODeck und der Cardmarket-Preisliste.
Laeuft taeglich als GitHub Action. Aufruf: python3 scripts/build_data.py [ausgabeordner]"""
import json, sys, re, html, collections, urllib.request, urllib.parse, urllib.error, os, time
OUT = sys.argv[1] if len(sys.argv) > 1 else 'data'
UA = {'User-Agent': 'ygo-collection-tracker/1.0', 'Accept': 'application/json'}
def get(url):
    cache = os.environ.get('YGO_CACHE')  # nur lokal zum Testen
    if cache:
        f = os.path.join(cache, re.sub(r'[^A-Za-z0-9.]+', '_', url))
        if os.path.exists(f): return json.load(open(f))
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
                d = json.load(r)
                if cache: json.dump(d, open(f, 'w'))
                return d
        except Exception as e:
            print('Fehler', url, e, file=sys.stderr); time.sleep(10)
    sys.exit('Download fehlgeschlagen: ' + url)
YGO = 'https://db.ygoprodeck.com/api/v7/cardinfo.php'
CM = 'https://downloads.s3.cardmarket.com/productCatalog/'
en = get(YGO)['data']; time.sleep(1)
# Fehlende Drucke ergaenzen (scripts/extra_prints.json), bevor Sets und Cardmarket-Zuordnung berechnet werden
try:
    XP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'extra_prints.json')))
    byname = {c['name']: c for c in en}
    for sn, lst in XP.items():
        if sn.startswith('_'): continue
        for code, name, rar in lst:
            c = byname.get(name)
            if not c: print('extra_prints: unbekannte Karte', name, file=sys.stderr); continue
            cs = c.setdefault('card_sets', []) or []
            c['card_sets'] = cs
            if not any(x['set_code'] == code and x['set_rarity'] == rar and html.unescape(x['set_name']) == sn for x in cs):
                cs.append({'set_name': sn, 'set_code': code, 'set_rarity': rar, 'set_rarity_code': '', 'set_price': '0'})
except FileNotFoundError: pass
LOC = {}  # weitere Sprachen fuer Kartennamen und -texte (YGOPRODeck liefert de, fr, it, pt)
for lg in ('de', 'fr', 'it', 'pt'):
    try: LOC[lg] = get(YGO + '?language=' + lg)['data']
    except SystemExit:
        if lg == 'de': raise
        LOC[lg] = []
    time.sleep(1)
de = {c['id']: c['name'] for c in LOC['de']}
pgj = get(CM + 'priceGuide/price_guide_3.json')
pg = {p['idProduct']: p for p in pgj['priceGuides']}
ps = get(CM + 'productList/products_singles_3.json')['products']
pn = get(CM + 'productList/products_nonsingles_3.json')['products']
sdate = {html.unescape(x['set_name']): x.get('tcg_date') or '' for x in get('https://db.ygoprodeck.com/api/v7/cardsets.php')}
if len(en) < 10000 or len(pg) < 50000: sys.exit('Daten unvollstaendig, nichts geschrieben')

# ---- cards.json: [id, en, de, guenstigster Cardmarket-Preis, Rahmen]
fr = {'normal':'n','effect':'e','ritual':'r','fusion':'f','synchro':'s','xyz':'x','link':'l','spell':'S','trap':'T','token':'t','skill':'k'}
cards, alt = [], {}
for c in en:
    p = (c.get('card_prices') or [{}])[0].get('cardmarket_price') or '0'
    f = c.get('frameType', '')
    code = fr.get(f.replace('_pendulum', ''), 'e') + ('p' if 'pendulum' in f else '')
    n = de.get(c['id'], ''); n = '' if n == c['name'] else n
    ban = {'Forbidden': 0, 'Limited': 1, 'Semi-Limited': 2}.get((c.get('banlist_info') or {}).get('ban_tcg'))
    cards.append([c['id'], c['name'], n, round(float(p), 2), code] + ([ban] if ban is not None else []))
    for im in c.get('card_images', []):
        if im['id'] != c['id']: alt[im['id']] = c['id']

# ---- texts.json: englischer Kartentext fuer die Hover-Vorschau [Typ, Text, ATK, DEF, Stufe/Link, Typ/Rasse, Attribut, Pendel-Scale]
texts = {}
for c in en:
    t = c.get('humanReadableCardType') or c.get('type', '')
    lv = c.get('level') if c.get('level') is not None else c.get('linkval')
    texts[c['id']] = [t, c.get('desc', ''), c.get('atk'), c.get('def'), lv, c.get('race', ''), c.get('attribute', ''), c.get('scale')]
# ---- prints.json: pro Karte [Set-Code, Raritaet, Set-Index, Cardmarket idProduct, Preistrend, exakt?]
def nm(s): s = html.unescape(s).replace('""', '"'); return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()
cm = collections.defaultdict(lambda: collections.defaultdict(list))
padd = {}
emin = {}  # fruehestes Aufnahmedatum je Cardmarket-Expansion
for p in ps:
    cm[p['idExpansion']][nm(p['name'])].append(p['idProduct'])
    d = (p.get('dateAdded') or '')[:10]
    padd[p['idProduct']] = d
    if d and d < emin.get(p['idExpansion'], '9999'): emin[p['idExpansion']] = d
def yr(d): return int(d[:4]) + int(d[5:7]) / 12 if len(d) >= 7 else None
ys = collections.defaultdict(set)
for c in en:
    for s in c.get('card_sets') or []: ys[html.unescape(s['set_name'])].add(nm(c['name']))
inv = collections.defaultdict(set)
for e, names in cm.items():
    for n in names: inv[n].add(e)
setmap = {}
for sname, names in ys.items():
    cnt = collections.Counter(e for n in names for e in inv.get(n, ()))
    # Mehrere Expansions koennen dieselben Karten enthalten (z. B. Legendary Collection 25th Anniversary 2023 und
    # Legendary Collection Kaiba 2018). Unter denen, die das Set abdecken, gewinnt die zeitlich passende.
    t = yr(sdate.get(sname, ''))
    def gap(e):
        d = emin.get(e, '')
        if not t or not d: return 0
        if d <= '2007-01-01': return max(0, t - 2008)  # Platzhalterdatum alter Cardmarket-Expansions
        g = t - yr(d)
        return 99 if g > 1 else abs(g)  # mehr als ein Jahr vor Erscheinen angelegt: anderes Set
    cand = [(e, v) for e, v in cnt.items() if gap(e) < 99]
    if not cand: continue
    e, ov = max(cand, key=lambda x: (x[1] / len(names) >= .8, -round(gap(x[0])), x[1] / (len(names) + len(cm[x[0]]) - x[1]), -x[0]))  # deterministisch
    if ov / len(names) >= .8: setmap[sname] = e
RANK = ['Common','Short Print','Super Short Print','Normal Parallel Rare','Rare','Super Parallel Rare','Super Rare','Ultra Parallel Rare','Ultra Rare','Gold Rare','Premium Gold Rare',"Ultra Rare (Pharaoh's Rare)",'Secret Rare','Prismatic Secret Rare','Ultimate Rare','Ghost Rare','Gold Secret Rare','Platinum Rare','Platinum Secret Rare',"Collector's Rare",'Starlight Rare','Quarter Century Secret Rare']
rk = lambda r: RANK.index(r) if r in RANK else (0 if r.isdigit() else 9)
def price(pid):
    g = pg.get(pid) or {}
    for k in ('trend', 'avg30', 'avg', 'low'):
        if g.get(k): return round(g[k], 2)
    return None
setnames, sidx, out = [], {}, {}
for c in en:
    by = collections.defaultdict(list)
    for s in c.get('card_sets') or []: by[html.unescape(s['set_name'])].append(s)
    rows = []
    for sn, lst in by.items():
        if sn not in sidx: sidx[sn] = len(setnames); setnames.append(sn)
        prods = cm[setmap[sn]].get(nm(c['name']), []) if sn in setmap else []
        lst = sorted(lst, key=lambda s: rk(s['set_rarity']))
        # Neuauflagen alter Sets im modernen Layout: Cardmarket legt sie Jahre spaeter in derselben Expansion an
        late = []
        rel = sdate.get(sn, '')
        if rel and rel < '2020' and len(prods) > 1 and not re.search(r'participation|promotional|league|movie|tin\b|sneak|promo|prize|special edition', sn, re.I):
            cut = str(int(rel[:4]) + 3) + rel[4:]
            late = [p for p in prods if padd.get(p, '') > cut]
            if late and len(late) < len(prods): prods = [p for p in prods if p not in late]
            else: late = []
        if len(prods) == 1: assign = [(prods[0], 1 if len(lst) == 1 else 0)] * len(lst)
        elif prods:
            pp = sorted(prods, key=lambda p: price(p) or 0)
            if len(lst) >= len(pp) or len(lst) > 1:
                assign = [(pp[min(len(pp)-1, round(i*(len(pp)-1)/max(1, len(lst)-1)))] if len(lst) > 1 else pp[0], 0) for i in range(len(lst))]
            else:
                # Cardmarket fuehrt mehr Raritaeten als YGOPRODeck: nach Rang der Raritaet in der Preisreihe einordnen
                top = len(RANK) - 1
                assign = [(pp[min(len(pp)-1, round(min(1, rk(x['set_rarity']) / top) * (len(pp)-1)))], 0) for x in lst]
        else: assign = [(0, 0)] * len(lst)
        seen = set()
        for s, (pid, ex) in zip(lst, assign):
            key = (s['set_code'], s['set_rarity'])
            if key in seen: continue
            seen.add(key)
            rows.append([s['set_code'], s['set_rarity'], sidx[sn], pid, price(pid) if pid else None, ex])
        for p in sorted(late):
            rows.append([lst[0]['set_code'], (lst[-1]['set_rarity'] if len({x['set_rarity'] for x in lst}) == 1 else 'Weitere Cardmarket-Version') + ' (Neuauflage)', sidx[sn], p, price(p), 1])
        # Cardmarket fuehrt Versionen, die YGOPRODeck nicht kennt (z. B. Sneak-Peek-Promos): als weitere Version anbieten
        used = {pid for pid, _ in assign}
        for p in sorted(prods):
            if p not in used: rows.append([lst[0]['set_code'], 'Weitere Cardmarket-Version', sidx[sn], p, price(p), 1])
    if rows: out[c['id']] = rows
# Extended-Art-/Overframe-Karten (Liste aus Yugipedia, scripts/overframe.json):
# bei genau 3 Cardmarket-Versionen nach Preis Ultra Rare < Ultra Rare (Overframe) < Starlight Rare (Overframe)
# (YGOPRODeck kennt die Overframe-UR nicht oder nennt sie Secret Rare), sonst UR/StR als Overframe markieren
try: OVF = set(json.load(open(os.path.join(os.path.dirname(__file__), 'overframe.json')))['codes'])
except Exception: OVF = set()
for rows in out.values():
    for code in {r[0] for r in rows} & OVF:
        rs = [r for r in rows if r[0] == code and r[3]]
        if any(r[1] == 'New' for r in rs):  # MAMO/MAMS: YGOPRODeck nennt die Extended-Art-UR "New"
            for r in rs:
                if r[1] == 'New': r[1] = 'Ultra Rare (Overframe)'
                elif r[1] == 'Starlight Rare': r[1] += ' (Overframe)'
        elif len(rs) == 3 and any(r[1] == 'Secret Rare' for r in rs):  # echte Secret Rare (laut Yugipedia-Galerie): nur StR ist Overframe
            for r in rs:
                if r[1] == 'Starlight Rare': r[1] += ' (Overframe)'
        elif len(rs) == 3 and all(r[4] is not None for r in rs):
            rs.sort(key=lambda r: r[4])
            for r, n in zip(rs, ('Ultra Rare', 'Ultra Rare (Overframe)', 'Starlight Rare (Overframe)')):
                if r[1] != n: r[1] = n; r[5] = 1
        else:
            for r in rows:
                if r[0] == code and r[1] in ('Ultra Rare', 'Starlight Rare'): r[1] += ' (Overframe)'
# Weitere Versionen in normalen Booster-Sets sind fast immer die Sneak-Peek-Promo (SP1):
# bis vor Chaos Origins Ultra Rare, ab Chaos Origins (2026-07-02) Secret Rare
xcnt = collections.Counter(r[2] for rows in out.values() for r in rows if r[1] == 'Weitere Cardmarket-Version')
NOSP = re.compile(r'pack|collection|promotion|deck|tin|bonanza|stampede|legend|championship|prize|rarity|anniversary|box|set|series|duelist|edition|mats|kit', re.I)
spd = sdate.get('Chaos Origins') or '2026-07-02'
for rows in out.values():
    for r in rows:
        if r[1] != 'Weitere Cardmarket-Version': continue
        sn = setnames[r[2]]; d = sdate.get(sn, '')
        if d >= '2023-01-01' and xcnt[r[2]] <= 6 and not NOSP.search(sn) and 'Sneak Peek' not in sn:
            r[1] = ('Secret Rare' if d >= spd else 'Ultra Rare') + ' (Sneak Peek)'
# Von Wladi bestaetigte Raritaeten einzelner Cardmarket-Produkte (Cardmarket nennt sie in der Gratisliste nicht)
try: RFIX = {int(k): v for k, v in json.load(open(os.path.join(os.path.dirname(__file__), 'rarfix.json'))).items()}
except Exception: RFIX = {}
for rows in out.values():
    for r in rows:
        if r[3] in RFIX: r[1] = RFIX[r[3]]; r[5] = 1
os.makedirs(OUT, exist_ok=True)
stand = pgj.get('createdAt', '')[:10]
json.dump({'v': stand, 'cards': cards, 'alt': alt}, open(os.path.join(OUT, 'cards.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'v': stand, 't': texts}, open(os.path.join(OUT, 'texts.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for lg, data in LOC.items():
    if not data: continue
    json.dump({'v': stand, 't': {c['id']: c.get('desc', '') for c in data if c.get('desc')}}, open(os.path.join(OUT, f'texts-{lg}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    if lg != 'de': json.dump({'v': stand, 'n': {c['id']: c['name'] for c in data}}, open(os.path.join(OUT, f'names-{lg}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# ---- Kartennamen/-texte Japanisch, Koreanisch, Spanisch (kostenlos aus der offenen YGOPro-Datenbank von MyCard, gleiche Passcodes)
def mycard_loc():
    import sqlite3, tempfile
    ids = {c[0] for c in cards}
    for lg, loc in (('ja', 'ja-JP'), ('ko', 'ko-KR'), ('es', 'es-ES')):
        url = f'https://raw.githubusercontent.com/mycard/ygopro-database/master/locales/{loc}/cards.cdb'
        f = os.path.join(os.environ.get('YGO_CACHE') or tempfile.gettempdir(), f'mycard-{loc}.cdb')
        try:
            if not os.path.exists(f) or not os.environ.get('YGO_CACHE'):
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r: open(f, 'wb').write(r.read())
            db = sqlite3.connect(f); N = {}; T = {}
            for i, n, d in db.execute('select id, name, desc from texts'):
                if i in ids and n:
                    N[i] = n
                    if d: T[i] = d.replace('\r\n', '\n').replace('\r', '\n')
            db.close()
            if len(N) < 5000: print('Zu wenige Namen', lg, len(N), file=sys.stderr); continue
            json.dump({'v': stand, 'n': N}, open(os.path.join(OUT, f'names-{lg}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
            json.dump({'v': stand, 't': T}, open(os.path.join(OUT, f'texts-{lg}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
            print(lg, len(N), 'Namen,', len(T), 'Texte')
        except Exception as e: print('MyCard', lg, e, file=sys.stderr)
mycard_loc()
json.dump({'v': stand, 'sets': setnames, 'sd': [sdate.get(n, '') or '' for n in setnames], 'p': out}, open(os.path.join(OUT, 'prints.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# ---- formats.json: Banlisten (TCG/OCG/GOAT), Format-Legalitaet (misc formats) und Genesys-Punkte, taeglich aktuell
def fmt_data():
    B = {'Forbidden': 0, 'Limited': 1, 'Semi-Limited': 2}
    out = {'v': stand, 'b': {'tcg': {}, 'ocg': {}, 'goat': {}}, 'gp': {}, 'gpo': {}, 'f': {}}
    for c in en:
        for k in ('tcg', 'ocg', 'goat'):
            b = B.get((c.get('banlist_info') or {}).get('ban_' + k))
            if b is not None: out['b'][k][c['id']] = b
    try: g = get(YGO + '?format=genesys&misc=yes')['data']
    except SystemExit: print('Genesys-Daten fehlen', file=sys.stderr); return out
    time.sleep(1)
    try: go = get(YGO + '?format=genesys%20ocg&misc=yes')['data']
    except SystemExit: go = []
    for c in g:
        pt = (c.get('misc_info') or [{}])[0].get('genesys_points')
        if pt: out['gp'][c['id']] = pt
    for c in go:
        pt = (c.get('misc_info') or [{}])[0].get('genesys_ocg_points')
        if pt: out['gpo'][c['id']] = pt
    ids = [c['id'] for c in g if 'token' not in (c.get('frameType') or '') and 'skill' not in (c.get('frameType') or '')]
    fm = {c['id']: set((c.get('misc_info') or [{}])[0].get('formats') or []) for c in g}
    for key, name in (('tcg', 'TCG'), ('ocg', 'OCG'), ('goat', 'GOAT'), ('edison', 'Edison')):
        inn = [i for i in ids if name in fm.get(i, ())]
        out['f'][key] = {'in': inn} if len(inn) * 2 < len(ids) else {'out': [i for i in ids if name not in fm.get(i, ())]}
    return out
FMT = fmt_data()
json.dump(FMT, open(os.path.join(OUT, 'formats.json'), 'w'), separators=(',', ':'))
print('Formate:', {k: len(v) for k, v in FMT['b'].items()}, 'Genesys-Punkte:', len(FMT['gp']), '/', len(FMT['gpo']), {k: list(v)[0] + ':' + str(len(list(v.values())[0])) for k, v in FMT['f'].items()})
# ---- products.json: versiegelte Produkte [idProduct, Name, Kategorie, Preistrend]
CAT = {'Yugioh Booster':'Booster','Yugioh Display':'Display','Yugioh Structure Deck':'Structure Deck','Yugioh Special Edition':'Special Edition','Yugioh Promo Products':'Promo','Yugioh Starter Deck':'Starter Deck','Yugioh Collector Tins':'Tin','Yugioh Lot':'Lot','Yugioh Event Tickets':'Event-Ticket'}
# Set zum Produkt (ueber die Cardmarket-Expansion); bei Booster/Display/Lot ist der Inhalt zufaellig
exp2set = {}
for sn, e in setmap.items():
    if sn in sidx and (e not in exp2set or len(ys[sn]) > len(ys[exp2set[e]])): exp2set[e] = sn
FIX = {'Structure Deck', 'Starter Deck'}; SETLIST = FIX | {'Promo', 'Special Edition', 'Tin'}
prods = []
for p in pn:
    cat = CAT.get(p.get('categoryName'), (p.get('categoryName') or '').replace('Yugioh ', ''))
    sn = exp2set.get(p.get('idExpansion')) if cat in SETLIST else None
    row = [p['idProduct'], html.unescape(p['name']), cat, price(p['idProduct'])]
    if sn: row += [sidx[sn], 1 if cat in FIX else 0]
    prods.append(row)
json.dump({'v': stand, 'p': prods}, open(os.path.join(OUT, 'products.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
# ---- avg.json: Cardmarket-Durchschnitte (1/7/30 Tage) je genutztem Produkt, fuer einen geschaetzten Wertverlauf
need = {r[3] for rows in out.values() for r in rows if r[3]} | {p[0] for p in prods}
avg = {}
for pid in need:
    g = pg.get(pid) or {}
    v = [g.get('avg1'), g.get('avg7'), g.get('avg30')]
    if any(v): avg[pid] = [round(x, 2) if x else 0 for x in v]
json.dump({'v': stand, 'a': avg}, open(os.path.join(OUT, 'avg.json'), 'w'), separators=(',', ':'))
print(f'{len(cards)} Karten, {sum(map(len, out.values()))} Drucke, {len(prods)} Produkte, Stand {stand}')

# ---- Overframe-Artworks von Yugipedia (nur im GitHub-Build, YGO_OF=1): je Karte und Set ein Bild als Alt Art
def overframe_art():
    import urllib.parse
    UA = {'User-Agent': 'ygo-collection-build/1.0'}
    def api(p):
        u = 'https://yugipedia.com/api.php?' + urllib.parse.urlencode({**p, 'format': 'json'})
        for k in range(3):
            try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
            except urllib.error.HTTPError as e:
                print('Yugipedia-API', e.code, p.get('prop')); time.sleep(5 * (k + 1))
        raise RuntimeError('Yugipedia-API nicht erreichbar')
    want = {}  # Kartenname -> (id, {Set-Prefix})
    for c in en:
        pre = {s['set_code'].split('-')[0] for s in c.get('card_sets') or [] if s['set_code'] in OVF}
        if pre: want[c['name']] = (c['id'], pre)
    names, files = list(want), {}
    for i in range(0, len(names), 40):
        p = {'action': 'query', 'titles': '|'.join('Card Gallery:' + n for n in names[i:i + 40]), 'prop': 'images', 'imlimit': 'max', 'redirects': 1}
        imgs = collections.defaultdict(list)
        while True:
            r = api(p)
            back = {x['to']: x['from'] for x in r['query'].get('redirects', []) + r['query'].get('normalized', [])}
            for pg in r['query']['pages'].values():
                t = pg['title']; t = back.get(back.get(t, t), back.get(t, t))
                imgs[t.split(':', 1)[1]] += [x['title'] for x in pg.get('images', [])]
            if 'continue' not in r: break
            p.update(r['continue'])
        for n, ims in imgs.items():
            if n not in want: continue
            cid, pre = want[n]
            for pf in pre:
                cand = [x for x in ims if f'-{pf}-EN-' in x]
                best = [x for x in cand if '-EA' in x] or [x for x in cand if '-StR-' in x] or [x for x in cand if '-UR-' in x]
                if best: files[best[0]] = (cid, pf)
    fl, res = list(files), {}
    os.makedirs(os.path.join(OUT, 'of'), exist_ok=True)
    for i in range(0, len(fl), 40):
        r = api({'action': 'query', 'titles': '|'.join(fl[i:i + 40]), 'prop': 'imageinfo', 'iiprop': 'url'})
        back = {x['to']: x['from'] for x in r['query'].get('normalized', [])}
        for pg in r['query']['pages'].values():
            info = (pg.get('imageinfo') or [{}])[0]; url = info.get('thumburl') or info.get('url')
            key = back.get(pg['title'], pg['title'])
            if not url or key not in files: continue
            cid, pf = files[key]; ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or '.png'
            fn = f'{cid}-{pf}{ext}'
            try:
                data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
                try:  # auf 420 px Breite als JPEG verkleinern (Pillow nur im Build installiert)
                    from PIL import Image; import io
                    im = Image.open(io.BytesIO(data)).convert('RGB'); im.thumbnail((420, 620))
                    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=85); data = buf.getvalue(); fn = f'{cid}-{pf}.jpg'
                except Exception: pass
                open(os.path.join(OUT, 'of', fn), 'wb').write(data); tot = globals().get('_oft', 0) + len(data); globals()['_oft'] = tot
                res[f'ca-of-{cid}-{pf}'] = {'id': cid, 'img': 'data/of/' + fn, 't': 'Overframe (' + pf + ')'}
            except Exception as e: print('Overframe-Bild fehlgeschlagen', key, url, e)
    return res
ofa = {}
if os.environ.get('YGO_OF') == '1':
    try: ofa = overframe_art()
    except Exception as e: print('Overframe-Artworks nicht geladen:', e)
json.dump({'v': stand, 'a': ofa}, open(os.path.join(OUT, 'of.json'), 'w'), separators=(',', ':'))
print(len(ofa), 'Overframe-Artworks,', globals().get('_oft', 0) // 1024, 'KB')
