# Runda 2 makiet K3: hybryda A (kolejka po oknach) + C (karta-bilecik „Twoje zamówienie”). Decyzja autora 2026-11-25.
import os, html
OUT = os.path.dirname(os.path.abspath(__file__)); E = html.escape
O = [
  dict(num="DB-1124-3F9A21", win="12–14", b="Koralowy Wieczór", q=1, note="Za te wszystkie lata. Kocham.", to="Halina", street="ul. Puławska", st="prep", surprise=True),
  dict(num="DB-1124-77C0E4", win="12–14", b="Biała Karta", q=1, note="Dziękuję za pomoc przy przeprowadzce.", to="Tomek", street="ul. Grójecka", st="paid"),
  dict(num="DB-1124-802790", win="14–16", b="Słoneczna", q=1, note="Wszystkiego dobrego, niech ten dzień będzie lekki.", to="Mama", street="ul. Puławska", st="paid", mine=True),
  dict(num="DB-1124-A1B2C3", win="14–16", b="Polna Łąka", q=2, note="Wszystkiego najlepszego, Zosiu!", to="Zosia", street="ul. Racławicka", st="paid", warn="Domofon nie działa, proszę dzwonić."),
  dict(num="DB-1124-5D6E7F", win="10–12", b="Mała Wiosna", q=1, note="Na dobry początek w nowym mieszkaniu.", to="Ewa", street="ul. Mokotowska", st="way"),
  dict(num="DB-1124-0A0B0C", win="10–12", b="Ciepły Papier", q=1, note="Dziękuję, że jesteś.", to="Piotr", street="ul. Hoża", st="done"),
]
ST = {"paid":("Opłacone","paid","Zacznij układać"),"prep":("W przygotowaniu","prep","Wydaj kurierowi"),"way":("W drodze","way","Dostarczone"),"done":("Dostarczone","done",None)}
WH = {"12–14":"Teraz · wyjazd 12:00","14–16":"Następne · wyjazd 14:00","10–12":"Wcześniej dziś"}
mine = next(o for o in O if o.get("mine"))
def q(o): return f" × {o['q']}" if o["q"]>1 else ""
def mini(o):
    lab, cls, _ = ST[o["st"]]
    tags = ('<span class="tag surprise">Niespodzianka</span>' if o.get("surprise") else "") + '<span class="tag">Przykład</span>'
    warn = f'<p class="warn">Kurier: {E(o["warn"])}</p>' if o.get("warn") else ""
    return f'''<article class="ocard mini{" done-card" if o["st"]=="done" else ""}"><div class="row"><h3>{E(o["b"])}{q(o)}</h3><span class="st {cls}">{lab}</span></div>
<p class="note sm">„{E(o["note"])}”</p><p class="to">Dla: <b>{E(o["to"])}</b>, {E(o["street"])}</p>{warn}<div class="row"><span class="num">{o["num"]}</span><span class="tags">{tags}</span></div></article>'''
def ticket(o, extra=""):
    lab, cls, act = ST[o["st"]]
    return f'''<section class="ticket" id="twoje" aria-labelledby="th">
<div class="row"><p class="label">Twoje zamówienie · dziś {o["win"]}</p><span class="tag mine">Tylko to możesz przesuwać</span></div>
<h2 id="th">{E(o["b"])}{q(o)}</h2>
<p class="bil">„{E(o["note"])}”</p>
<p class="to">Dla: <b>{E(o["to"])}</b>, {E(o["street"])} · <span class="num">{o["num"]}</span></p>
<button class="btn wide" type="button">{act}</button>
<ol class="steps" aria-label="Etapy zamówienia"><li class="on">Opłacone</li><li>Układane</li><li>W drodze</li><li>Dostarczone</li></ol>{extra}</section>'''
def queue(skip_mine=True, inline_mine=False):
    out=[]
    for w in ["12–14","14–16","10–12"]:
        lst=[o for o in O if o["win"]==w]
        todo=sum(1 for o in lst if o["st"] in ("paid","prep"))
        cards=[]
        for o in lst:
            if o.get("mine"):
                if inline_mine: cards.append(ticket(o))
                elif skip_mine: cards.append(f'<a class="minelink" href="#twoje">Twoje zamówienie: <b>{E(o["b"])}</b> · Opłacone ↑</a>')
            else: cards.append(mini(o))
        out.append(f'<section class="win"><div class="wh"><h2>{w}</h2><span class="label">{WH[w]}</span><span class="cnt">{todo or "nic"} do zrobienia</span></div><div class="list">{"".join(cards)}</div></section>')
    return "".join(out)
BASE_CSS = """.page{padding-block:16px 110px}.dayhead h1{font-size:clamp(28px,5vw,40px);line-height:1.1}.daysum{display:flex;gap:16px;flex-wrap:wrap;font-size:15px;color:var(--mid);margin:4px 0 16px}.daysum b{color:var(--ink)}
.win{margin-bottom:22px}.wh{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid var(--rule);padding-bottom:8px;margin-bottom:12px}.wh h2{font-size:32px;line-height:38px}.wh .label{flex:1;min-width:0}.wh .cnt{font-size:14px;color:var(--mid);white-space:nowrap}
.list{display:grid;gap:10px}
.ocard.mini{padding:14px;gap:6px}.ocard.mini h3{font-size:20px;line-height:26px}.note.sm{font:italic 400 16px/22px var(--serif);color:var(--ink);border-left:2px solid var(--rule);padding-left:8px}.tags{display:flex;gap:6px}
.ticket{background:#fffaf0;border:2px solid var(--poppy);border-radius:2px;padding:20px 18px;display:grid;gap:12px;position:relative}
.ticket::before{content:"";position:absolute;top:-10px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--ivory);border:2px solid var(--poppy)}
.ticket h2{font-size:clamp(34px,7vw,48px);line-height:1.04}.ticket .bil{font:italic 400 22px/30px var(--serif);border-top:1px dashed var(--rule);border-bottom:1px dashed var(--rule);padding:10px 0}
.ticket .row{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}.ticket .btn{min-height:58px;font-size:18px}.ticket .to{font-size:15px}.ticket .num{font-size:12px;letter-spacing:.06em;color:var(--mid)}
.steps{list-style:none;display:flex;gap:6px;padding:0;margin:0;font-size:12px;line-height:16px;color:var(--mid)}.steps li{flex:1;min-width:0;border-top:3px solid var(--rule);padding-top:6px}.steps li.on{border-color:var(--poppy);color:var(--ink)}
.minelink{display:block;padding:12px 14px;border:1px dashed var(--poppy);border-radius:2px;color:var(--poppy);text-decoration:none;font-size:15px}
.howto{font-size:14px;line-height:20px;color:var(--mid);margin-top:8px}"""
def page(title, body, css):
    return f'''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>{E(title)}</title><link rel="stylesheet" href="../shared.css"><style>{BASE_CSS}{css}</style></head><body>
<div class="demo-bar">Demo: panel florysty fikcyjnej kwiaciarni. Przesuwasz tylko swoje zamówienie testowe</div>
<header class="ptop"><div class="wrap"><div class="who"><span class="logo">Dobrana</span><span class="role">Panel florysty</span></div><span class="live"><i></i>Na żywo</span></div></header>
{body}</body></html>'''
DAY = '<div class="dayhead"><h1>Dziś, wtorek 24.11</h1><p class="daysum"><span><b>4</b> do ułożenia</span><span><b>1</b> w drodze</span><span><b>1</b> dostarczone</span></p></div>'
# R2-1: karta przypięta na górze (telefon), na tablecie przyklejona po lewej; w kolejce odnośnik
css1 = """.grid{display:grid;gap:22px}@media (min-width:900px){.grid{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);align-items:start}.grid>.side{position:sticky;top:80px}}"""
b1 = f'<main class="wrap page">{DAY}<div class="grid"><div class="side">{ticket(mine, "<p class=howto>Przykładowe zamówienia obok przesuwają się same co kilka minut.</p>")}</div><div>{queue()}</div></div></main>'
open(f"{OUT}/r2-1/index.html","w").write(page("K3 R2-1: karta przypięta", b1, css1))
# R2-2: karta w swoim oknie (bez przypięcia); skrót w nagłówku
css2 = """.jump{position:sticky;top:61px;z-index:4;background:var(--ivory);padding:8px 0}.jump a{display:flex;justify-content:space-between;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--poppy);border-radius:2px;color:var(--poppy);text-decoration:none;font-size:15px}
@media (min-width:900px){.wins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-items:start}}"""
b2 = f'<main class="wrap page">{DAY}<div class="jump"><a href="#twoje"><span>Twoje zamówienie: <b>Słoneczna</b>, okno 14–16</span><span aria-hidden="true">↓</span></a></div><div class="wins">{queue(skip_mine=False, inline_mine=True)}</div></main>'
open(f"{OUT}/r2-2/index.html","w").write(page("K3 R2-2: karta w swoim oknie", b2, css2))
# R2-3: kolejka + przyklejony dolny pasek z jedną akcją; karta jako arkusz (pokazany rozwinięty w wersji -sheet)
css3 = """.bar{position:fixed;left:0;right:0;bottom:0;z-index:8;background:#fffaf0;border-top:2px solid var(--poppy);padding:10px var(--pad) calc(10px + env(safe-area-inset-bottom));display:flex;gap:12px;align-items:center}
.bar .what{flex:1;min-width:0;font-size:13px;line-height:18px;color:var(--mid);text-decoration:none;min-height:44px;display:flex;flex-direction:column;justify-content:center}.bar .what b{color:var(--ink);font:400 20px/24px var(--serif);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bar .btn{min-height:52px;padding:0 16px;flex:0 0 auto}
.sheet{position:fixed;inset:auto 0 0 0;z-index:9;max-height:88vh;overflow:auto;padding:0 var(--pad) 16px;background:rgba(23,33,28,.0)}.sheet .ticket{box-shadow:0 -10px 40px rgba(0,0,0,.18)}.scrim{position:fixed;inset:0;background:rgba(23,33,28,.35);z-index:8}
@media (min-width:900px){.wins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;align-items:start}.bar{left:auto;right:24px;bottom:24px;width:420px;border:2px solid var(--poppy);border-radius:2px}}"""
bar = '<div class="bar" role="region" aria-label="Twoje zamówienie"><a class="what" href="arkusz.html">Twoje · 14–16<b>Słoneczna ↑</b></a><button class="btn" type="button">Zacznij układać</button></div>'
b3 = f'<main class="wrap page">{DAY}<div class="wins">{queue(skip_mine=True)}</div></main>{bar}'
open(f"{OUT}/r2-3/index.html","w").write(page("K3 R2-3: pasek na dole", b3, css3))
open(f"{OUT}/r2-3/arkusz.html","w").write(page("K3 R2-3: pasek na dole (arkusz)", b3.replace(bar,"") + f'<div class="scrim"></div><div class="sheet">{ticket(mine)}</div>', css3))
print("ok")

# Przełącznik widoku „Kolejka / Tablica” (decyzja autora 2026-11-25): te same karty i ten sam pasek.
TOG = lambda on: f'<nav class="views" aria-label="Widok"><a href="index.html"{" aria-current=page" if on=="q" else ""}>Kolejka</a><a href="tablica.html"{" aria-current=page" if on=="t" else ""}>Tablica</a></nav>'
css_t = css3 + """.views{display:inline-flex;border:1px solid var(--rule);border-radius:2px;margin:0 0 14px}.views a{min-height:44px;display:inline-flex;align-items:center;padding:0 18px;color:var(--ink);text-decoration:none;font-size:15px}.views a[aria-current]{background:var(--green);color:var(--ivory)}
.cols{display:grid;gap:18px}.col h2{font-size:24px;line-height:30px;margin-bottom:8px}.col h2 span{font:500 15px/1 var(--sans);color:var(--mid)}
@media (min-width:900px){.cols{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;align-items:start}.col{background:rgba(235,228,214,.45);padding:10px;min-height:60vh}.ocard.mini h3{font-size:18px}.ocard.mini .row{flex-wrap:wrap}}"""
def board():
    out=[]
    for k,n in [("paid","Do ułożenia"),("prep","Układane"),("way","W drodze"),("done","Dostarczone")]:
        lst=[o for o in O if o["st"]==k]
        cards="".join(f'<a class="minelink" href="arkusz.html">Twoje zamówienie: <b>{E(o["b"])}</b> · {o["win"]}</a>' if o.get("mine") else mini(o) for o in lst)
        out.append(f'<section class="col"><h2>{n} <span>{len(lst)}</span></h2><div class="list">{cards}</div></section>')
    return '<div class="cols">'+"".join(out)+'</div>'
open(f"{OUT}/r2-3/index.html","w").write(page("K3 R2-3: kolejka", f'<main class="wrap page">{DAY}{TOG("q")}<div class="wins">{queue(skip_mine=True)}</div></main>{bar}', css_t))
open(f"{OUT}/r2-3/tablica.html","w").write(page("K3 R2-3: tablica", f'<main class="wrap page">{DAY}{TOG("t")}{board()}</main>{bar}', css_t))
print("widoki ok")
