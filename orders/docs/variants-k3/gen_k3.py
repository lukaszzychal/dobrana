import os, html
OUT = os.path.dirname(os.path.abspath(__file__))
E = html.escape
# Zamówienia przykładowe + "Twoje" (tryb pokazowy). status: paid/prep/way/done
O = [
  dict(num="DB-1124-5D6E7F", win="10–12", day="dziś", b="Mała Wiosna", q=1, note="Na dobry początek w nowym mieszkaniu.", to="Ewa", street="ul. Mokotowska", st="way"),
  dict(num="DB-1124-0A0B0C", win="10–12", day="dziś", b="Ciepły Papier", q=1, note="Dziękuję, że jesteś.", to="Piotr", street="ul. Hoża", st="done"),
  dict(num="DB-1124-3F9A21", win="12–14", day="dziś", b="Koralowy Wieczór", q=1, note="Za te wszystkie lata. Kocham.", to="Halina", street="ul. Puławska", st="prep", surprise=True),
  dict(num="DB-1124-77C0E4", win="12–14", day="dziś", b="Biała Karta", q=1, note="Dziękuję za pomoc przy przeprowadzce.", to="Tomek", street="ul. Grójecka", st="paid"),
  dict(num="DB-1124-802790", win="14–16", day="dziś", b="Słoneczna", q=1, note="Wszystkiego dobrego, niech ten dzień będzie lekki.", to="Mama", street="ul. Puławska", st="paid", mine=True),
  dict(num="DB-1124-A1B2C3", win="14–16", day="dziś", b="Polna Łąka", q=2, note="Wszystkiego najlepszego, Zosiu!", to="Zosia", street="ul. Racławicka", st="paid", warn="Domofon nie działa, proszę dzwonić."),
  dict(num="DB-1125-1C2D3E", win="10–12", day="jutro", b="Gęsty Ogród", q=1, note="Gratulacje z okazji obrony!", to="Marta", street="ul. Wilcza", st="paid"),
]
ST = {"paid":("Opłacone","paid","Zacznij układać"),"prep":("W przygotowaniu","prep","Wydaj kurierowi"),"way":("W drodze","way","Dostarczone"),"done":("Dostarczone","done",None)}
def card(o, compact=False, big=False):
    lab, cls, act = ST[o["st"]]
    tags = []
    if o.get("mine"): tags.append('<span class="tag mine">Twoje zamówienie</span>')
    if o.get("surprise"): tags.append('<span class="tag surprise">Niespodzianka</span>')
    if not o.get("mine"): tags.append('<span class="tag">Przykład</span>')
    q = f" × {o['q']}" if o["q"] > 1 else ""
    warn = f'<p class="warn">Kurier: {E(o["warn"])}</p>' if o.get("warn") else ""
    if act and o.get("mine"):
        btn = f'<button class="btn" type="button">{act}</button>'
    elif act:
        btn = '<p class="auto">Przykład: przesunie się sam.</p>'
    else:
        btn = ""
    note = "" if compact else f'<p class="note">„{E(o["note"])}”</p>'
    cls_card = "ocard" + (" mine" if o.get("mine") else "") + (" done-card" if o["st"]=="done" else "") + (" big" if big else "")
    return f'''<article class="{cls_card}" aria-label="Zamówienie {o['num']}">
  <div class="row"><span class="num">{o['num']} · {o['day']} {o['win']}</span><span class="st {cls}">{lab}</span></div>
  <h3>{E(o['b'])}{q}</h3>
  {note}
  <p class="to">Dla: <b>{E(o['to'])}</b>, {E(o['street'])}</p>
  {warn}
  <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:6px">{''.join(tags)}</div>
  {btn}
</article>'''
def page(title, body, style="", toast=True):
    t = '<div class="toast" role="status"><span class="live"><i></i></span><span><b>Nowe zamówienie:</b> Słoneczna, dziś 14–16</span></div>' if toast else ""
    return f'''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>{E(title)}</title><link rel="stylesheet" href="../shared.css"><style>{style}</style></head><body>
<div class="demo-bar">Demo: panel florysty fikcyjnej kwiaciarni. Przesuwasz tylko swoje zamówienie testowe</div>
<header class="ptop"><div class="wrap"><div class="who"><span class="logo">Dobrana</span><span class="role">Panel florysty</span></div><span class="live"><i></i>Na żywo</span></div></header>
{body}
{t}
</body></html>'''
today = [o for o in O if o["day"]=="dziś"]
def by_win(lst):
    out = {}
    for o in lst: out.setdefault(o["win"], []).append(o)
    return out

# A: kolejka po oknach dostawy
secs = []
order_ = ["12–14","14–16","10–12"]
for w in order_:
    lst = by_win(today)[w]
    open_ = sum(1 for o in lst if o["st"] in ("paid","prep"))
    head = {"10–12":"Wcześniej dziś","12–14":"Teraz · wyjazd 12:00","14–16":"Następne · wyjazd 14:00"}[w]
    secs.append(f'<section class="win"><div class="wh"><h2>{w}</h2><span class="label">{head}</span><span class="cnt">{open_ or "nic"} do zrobienia</span></div><div class="list">{"".join(card(o) for o in lst)}</div></section>')
tom = [o for o in O if o["day"]=="jutro"]
secs.append(f'<section class="win"><div class="wh"><h2>Jutro</h2><span class="label">10–12</span><span class="cnt">{len(tom)} opłacone</span></div><div class="list">{"".join(card(o, compact=True) for o in tom)}</div></section>')
styleA = """.page{padding-block:16px 96px}.sum{display:flex;gap:16px;flex-wrap:wrap;font-size:15px;color:var(--mid);margin:4px 0 14px}.sum b{color:var(--ink)}
.win{margin-bottom:22px}.wh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--rule);padding-bottom:8px;margin-bottom:12px}.wh h2{font-size:34px;line-height:40px}.wh .cnt{margin-left:auto;font-size:14px;color:var(--mid);white-space:nowrap}.wh{flex-wrap:nowrap}.wh .label{flex:1;min-width:0}
.list{display:grid;gap:12px}
@media (min-width:900px){.wins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-items:start}}"""
bodyA = f'<main class="wrap page"><h1 style="font-size:clamp(30px,5vw,44px);line-height:1.1">Dziś, wtorek 24.11</h1><p class="sum"><span><b>4</b> do ułożenia</span><span><b>1</b> w drodze</span><span><b>1</b> dostarczone</span></p><div class="wins">{"".join(secs)}</div></main>'
open(f"{OUT}/a/index.html","w").write(page("K3 A: kolejka po oknach", bodyA, styleA))

# B: tablica statusów (kanban); telefon = zakładki
cols = [("paid","Do ułożenia"),("prep","Układane"),("way","W drodze"),("done","Dostarczone")]
tabs = "".join(f'<a class="tab{" on" if k=="paid" else ""}" href="#c-{k}">{n} <b>{sum(1 for o in O if o["st"]==k)}</b></a>' for k,n in cols)
colhtml = "".join(f'<section class="col{" on" if k=="paid" else ""}" id="c-{k}"><h2>{n} <span>{sum(1 for o in O if o["st"]==k)}</span></h2><div class="list">{"".join(card(o, compact=(k=="done")) for o in sorted([o for o in O if o["st"]==k], key=lambda o:(o["day"]!="dziś",o["win"])))}</div></section>' for k,n in cols)
styleB = """.page{padding-block:12px 96px}.tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:14px;position:sticky;top:61px;background:var(--ivory);z-index:4;padding-top:8px}
.tab{flex:0 0 auto;display:inline-flex;gap:6px;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--rule);border-radius:2px;color:var(--ink);text-decoration:none;font-size:15px}.tab b{font-weight:600}.tab.on{background:var(--green);color:var(--ivory);border-color:var(--green)}
.col{display:none}.col.on{display:block}.col h2{font-size:26px;line-height:32px;margin-bottom:10px}.col h2 span{font:500 15px/1 var(--sans);color:var(--mid)}.list{display:grid;gap:12px}
@media (min-width:1000px){.tabs{display:none}.board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;align-items:start}.col{display:block;background:rgba(235,228,214,.45);padding:12px;border-radius:2px;min-height:60vh}.ocard .note{font-size:16px;line-height:22px}}"""
bodyB = f'<main class="wrap page"><nav class="tabs" aria-label="Statusy">{tabs}</nav><div class="board">{colhtml}</div></main>'
open(f"{OUT}/b/index.html","w").write(page("K3 B: tablica statusów", bodyB, styleB))

# C: teraz układasz (fokus) + następne
mine = next(o for o in O if o.get("mine"))
nxt = [o for o in O if o["st"] in ("paid","prep") and not o.get("mine")]
rows = "".join(f'<li><span class="w">{o["day"]} {o["win"]}</span><span class="b">{E(o["b"])}{" × "+str(o["q"]) if o["q"]>1 else ""}</span><span class="st {ST[o["st"]][1]}">{ST[o["st"]][0]}</span><span class="tag">Przykład</span></li>' for o in sorted(nxt,key=lambda o:(o["day"]!="dziś",o["win"])))
lab, cls, act = ST[mine["st"]]
focus = f'''<section class="focus" aria-labelledby="fh"><p class="label">Do ułożenia · {mine['day']} {mine['win']} · wyjazd 14:00</p>
<h1 id="fh">{E(mine['b'])}</h1>
<p class="bil">„{E(mine['note'])}”</p>
<dl><div><dt>Dla</dt><dd>{E(mine['to'])}, {E(mine['street'])}</dd></div><div><dt>Zamówienie</dt><dd>{mine['num']} <span class="tag mine">Twoje</span></dd></div><div><dt>Status</dt><dd><span class="st {cls}">{lab}</span></dd></div></dl>
<button class="btn wide" type="button">{act}</button>
<ol class="steps" aria-label="Etapy"><li class="on">Opłacone</li><li>W przygotowaniu</li><li>W drodze</li><li>Dostarczone</li></ol></section>'''
styleC = """.page{padding-block:18px 96px}.grid{display:grid;gap:26px}
.focus{background:#fffaf0;border:1px solid var(--rule);border-radius:2px;padding:22px 20px;display:grid;gap:14px;position:relative}
.focus::before{content:"";position:absolute;top:-9px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--ivory);border:1px solid var(--rule)}
.focus h1{font-size:clamp(38px,7vw,56px);line-height:1.02}.focus .bil{font:italic 400 26px/34px var(--serif);border-top:1px dashed var(--rule);border-bottom:1px dashed var(--rule);padding:14px 0}
.focus dl{display:grid;gap:8px;margin:0}.focus dl div{display:flex;gap:12px;align-items:baseline}.focus dt{width:104px;flex:0 0 auto;font:500 12px/16px var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--mid)}.focus dd{margin:0;font-size:16px}
.focus .btn{min-height:60px;font-size:18px}
.steps{list-style:none;display:flex;gap:6px;padding:0;margin:0;font-size:12px;color:var(--mid)}.steps li{flex:1;min-width:0;hyphens:auto;border-top:3px solid var(--rule);padding-top:6px}.steps li.on{border-color:var(--poppy);color:var(--ink)}
.next h2{font-size:26px;line-height:32px;margin-bottom:8px}.next ul{list-style:none;margin:0;padding:0}.next li{display:grid;grid-template-columns:96px minmax(0,1fr) auto;grid-template-areas:"w b b" "w st tag";gap:4px 12px;padding:12px 0;border-bottom:1px solid var(--rule);font-size:15px;align-items:baseline}.next .w{grid-area:w}.next .b{grid-area:b}.next .st{grid-area:st}.next .tag{grid-area:tag}
.next .w{font-weight:600}.next .b{font-family:var(--serif);font-size:19px}
.next .more{font-size:14px;color:var(--mid);margin-top:10px}
@media (min-width:900px){.grid{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start}.focus{padding:32px}}"""
bodyC = f'<main class="wrap page"><div class="grid">{focus}<section class="next" aria-labelledby="nh"><h2 id="nh">Następne</h2><ul>{rows}</ul><p class="more">W drodze 1 · Dostarczone 1. Przykładowe zamówienia zmieniają się same.</p></section></div></main>'
open(f"{OUT}/c/index.html","w").write(page("K3 C: jedno zamówienie naraz", bodyC, styleC))

# Strona statusu klienta (K2) z aktualizacją na żywo — wspólna dla wariantów
styleS = """.page{padding-block:24px 96px;max-width:720px}.card{background:var(--card);padding:24px 22px;border-radius:2px;box-shadow:0 1px 0 rgba(0,0,0,.08);display:grid;gap:18px}
.card h1{font-size:clamp(30px,5vw,40px);line-height:1.1}.tl{list-style:none;margin:0;padding:0 0 0 4px;display:grid;gap:0}
.tl li{position:relative;padding:0 0 22px 30px;border-left:2px solid var(--rule)}.tl li:last-child{border-color:transparent}
.tl li::before{content:"";position:absolute;left:-9px;top:4px;width:16px;height:16px;border-radius:50%;background:var(--card);border:2px solid var(--mid)}
.tl li.ok::before{background:var(--green);border-color:var(--green)}.tl li.now::before{background:var(--poppy);border-color:var(--poppy);box-shadow:0 0 0 5px rgba(168,47,28,.15)}
.tl .t{display:block;font-size:14px;color:var(--mid)}.tl li.now b{font-weight:600}
.fresh{background:#eef4ef;border-left:3px solid var(--green);padding:10px 12px;font-size:15px}
.panel-link{font-size:15px}.panel-link a{color:inherit;text-underline-offset:3px}"""
bodyS = '''<main class="wrap page"><div class="card" aria-live="polite"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><p class="label">Zamówienie DB-1124-802790</p><span class="live"><i></i>Na żywo</span></div>
<h1>Florysta układa Twój bukiet.</h1>
<p class="fresh"><b>Przed chwilą:</b> zamówienie przeszło do etapu „W przygotowaniu”. Ta strona odświeża się sama.</p>
<ol class="tl"><li class="ok"><b>Opłacone</b><span class="t">14:02</span></li><li class="now"><b>W przygotowaniu</b><span class="t">14:09 · florysta zaczął układać</span></li><li><b>W drodze</b><span class="t">dziś 14–16</span></li><li><b>Dostarczone</b></li></ol>
<p class="panel-link">Demo: <a href="../c/index.html">zobacz to zamówienie w panelu florysty</a> i przesuń je dalej sam.</p></div></main>'''
open(f"{OUT}/status/index.html","w").write(page("K3: status klienta na żywo", bodyS, styleS, toast=False).replace("Demo: panel florysty fikcyjnej kwiaciarni. Przesuwasz tylko swoje zamówienie testowe","Demo: fikcyjna kwiaciarnia, płatność testowa, nic nie zostanie pobrane ani dostarczone").replace('<span class="role">Panel florysty</span>','').replace('<span class="live"><i></i>Na żywo</span></div></header>','<a class="back" href="#" style="font-size:15px;color:var(--mid)">Wróć do bukietów</a></div></header>'))
print("ok")
