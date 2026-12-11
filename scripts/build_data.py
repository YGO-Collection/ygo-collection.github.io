#!/usr/bin/env python3
"""Baut data/cards.json und data/prints.json aus YGOPRODeck und der Cardmarket-Preisliste.
Laeuft taeglich als GitHub Action. Aufruf: python3 scripts/build_data.py [ausgabeordner]"""
import json, sys, re, html, collections, urllib.request, os, time
OUT = sys.argv[1] if len(sys.argv) > 1 else 'data'
UA = {'User-Agent': 'ygo-collection-tracker/1.0', 'Accept': 'application/json'}
def get(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
                return json.load(r)
        except Exception as e:
            print('Fehler', url, e, file=sys.stderr); time.sleep(10)
    sys.exit('Download fehlgeschlagen: ' + url)
YGO = 'https://db.ygoprodeck.com/api/v7/cardinfo.php'
CM = 'https://downloads.s3.cardmarket.com/productCatalog/'
en = get(YGO)['data']; time.sleep(1)
de = {c['id']: c['name'] for c in get(YGO + '?language=de')['data']}
pgj = get(CM + 'priceGuide/price_guide_3.json')
pg = {p['idProduct']: p for p in pgj['priceGuides']}
ps = get(CM + 'productList/products_singles_3.json')['products']
pn = get(CM + 'productList/products_nonsingles_3.json')['products']
if len(en) < 10000 or len(pg) < 50000: sys.exit('Daten unvollstaendig, nichts geschrieben')

# ---- cards.json: [id, en, de, guenstigster Cardmarket-Preis, Rahmen]
fr = {'normal':'n','effect':'e','ritual':'r','fusion':'f','synchro':'s','xyz':'x','link':'l','spell':'S','trap':'T','token':'t','skill':'k'}
cards, alt = [], {}
for c in en:
    p = (c.get('card_prices') or [{}])[0].get('cardmarket_price') or '0'
    f = c.get('frameType', '')
    code = fr.get(f.replace('_pendulum', ''), 'e') + ('p' if 'pendulum' in f else '')
    n = de.get(c['id'], ''); n = '' if n == c['name'] else n
    cards.append([c['id'], c['name'], n, round(float(p), 2), code])
    for im in c.get('card_images', []):
        if im['id'] != c['id']: alt[im['id']] = c['id']

# ---- prints.json: pro Karte [Set-Code, Raritaet, Set-Index, Cardmarket idProduct, Preistrend, exakt?]
def nm(s): s = html.unescape(s).replace('""', '"'); return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()
cm = collections.defaultdict(lambda: collections.defaultdict(list))
for p in ps: cm[p['idExpansion']][nm(p['name'])].append(p['idProduct'])
ys = collections.defaultdict(set)
for c in en:
    for s in c.get('card_sets') or []: ys[html.unescape(s['set_name'])].add(nm(c['name']))
inv = collections.defaultdict(set)
for e, names in cm.items():
    for n in names: inv[n].add(e)
setmap = {}
for sname, names in ys.items():
    cnt = collections.Counter(e for n in names for e in inv.get(n, ()))
    if not cnt: continue
    e, ov = max(cnt.items(), key=lambda x: (x[1] / (len(names) + len(cm[x[0]]) - x[1]), -x[0]))  # deterministisch bei Gleichstand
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
    if rows: out[c['id']] = rows
os.makedirs(OUT, exist_ok=True)
stand = pgj.get('createdAt', '')[:10]
json.dump({'v': stand, 'cards': cards, 'alt': alt}, open(os.path.join(OUT, 'cards.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'v': stand, 'sets': setnames, 'p': out}, open(os.path.join(OUT, 'prints.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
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
print(f'{len(cards)} Karten, {sum(map(len, out.values()))} Drucke, {len(prods)} Produkte, Stand {stand}')
